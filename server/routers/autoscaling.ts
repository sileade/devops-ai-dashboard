/**
 * Auto-Scaling Router
 * Handles CRUD operations for autoscaling rules and executes scaling actions
 */

import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getAutoscalingRules,
  getAutoscalingRuleById,
  createAutoscalingRule,
  updateAutoscalingRule,
  deleteAutoscalingRule,
  recordAutoscalingAction,
  updateAutoscalingActionStatus,
  getAutoscalingHistory,
  getPendingApprovalActions,
  saveAiScalingPrediction,
  getAiPredictions,
  isRuleInCooldown,
  updateRuleLastScaled,
  getMetricsHistory as getDbMetricsHistory,
} from "../db";
import {
  analyzeMetricsForScaling,
  generateScalingExplanation,
  predictFutureLoad,
  ScalingContext,
  MetricDataPoint,
} from "../infrastructure/ai-autoscaler";
import * as kubernetes from "../infrastructure/kubernetes";

export const autoscalingRouter = router({
  // Get all autoscaling rules
  getRules: publicProcedure
    .input(z.object({
      applicationId: z.number().optional(),
      resourceType: z.enum(["deployment", "container", "pod", "service"]).optional(),
      enabledOnly: z.boolean().optional(),
    }).optional())
    .query(async ({ input }) => {
      return await getAutoscalingRules(input);
    }),

  // Get single rule by ID
  getRule: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return await getAutoscalingRuleById(input.id);
    }),

  // Create new autoscaling rule
  createRule: adminProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      description: z.string().optional(),
      resourceType: z.enum(["deployment", "container", "pod", "service"]),
      resourcePattern: z.string().min(1).max(255),
      namespace: z.string().optional(),
      metricType: z.enum(["cpu", "memory", "requests", "custom"]),
      scaleUpThreshold: z.number().min(1).max(100),
      scaleDownThreshold: z.number().min(0).max(99),
      minReplicas: z.number().min(0).max(100).default(1),
      maxReplicas: z.number().min(1).max(1000).default(10),
      cooldownSeconds: z.number().min(60).max(3600).default(300),
      scaleUpStep: z.number().min(1).max(10).default(1),
      scaleDownStep: z.number().min(1).max(10).default(1),
      requiresApproval: z.boolean().default(false),
      aiAssisted: z.boolean().default(true),
      applicationId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const id = await createAutoscalingRule({
        ...input,
        isEnabled: true,
      });
      return { success: !!id, id };
    }),

  // Update autoscaling rule
  updateRule: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).max(255).optional(),
      description: z.string().optional(),
      scaleUpThreshold: z.number().min(1).max(100).optional(),
      scaleDownThreshold: z.number().min(0).max(99).optional(),
      minReplicas: z.number().min(0).max(100).optional(),
      maxReplicas: z.number().min(1).max(1000).optional(),
      cooldownSeconds: z.number().min(60).max(3600).optional(),
      scaleUpStep: z.number().min(1).max(10).optional(),
      scaleDownStep: z.number().min(1).max(10).optional(),
      isEnabled: z.boolean().optional(),
      requiresApproval: z.boolean().optional(),
      aiAssisted: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...updates } = input;
      const success = await updateAutoscalingRule(id, updates);
      return { success };
    }),

  // Delete autoscaling rule
  deleteRule: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const success = await deleteAutoscalingRule(input.id);
      return { success };
    }),

  // Toggle rule enabled/disabled
  toggleRule: adminProcedure
    .input(z.object({ id: z.number(), enabled: z.boolean() }))
    .mutation(async ({ input }) => {
      const success = await updateAutoscalingRule(input.id, { isEnabled: input.enabled });
      return { success };
    }),

  // Get scaling history
  getHistory: publicProcedure
    .input(z.object({
      ruleId: z.number().optional(),
      applicationId: z.number().optional(),
      status: z.enum(["pending", "executing", "completed", "failed", "cancelled"]).optional(),
      limit: z.number().min(1).max(500).default(100),
    }).optional())
    .query(async ({ input }) => {
      return await getAutoscalingHistory(input);
    }),

  // Get pending approval actions
  getPendingApprovals: publicProcedure
    .query(async () => {
      return await getPendingApprovalActions();
    }),

  // Approve or reject a pending scaling action
  handleApproval: adminProcedure
    .input(z.object({
      actionId: z.number(),
      approved: z.boolean(),
      userId: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      if (input.approved) {
        // Approval alone cannot certify a cluster change. Leave the action pending.
        throw new Error("Approval execution is unavailable. No change was submitted");
      }
      const pending = await getPendingApprovalActions();
      if (!pending.some(action => action.id === input.actionId && action.status === "pending")) {
        throw new Error("Pending action not found");
      }
      if (!await updateAutoscalingActionStatus(input.actionId, "cancelled", "Rejected by user")) {
        throw new Error("Failed to record rejection");
      }
      return { success: true };
    }),

  // Analyze metrics and get AI recommendation
  analyzeForScaling: publicProcedure
    .input(z.object({
      ruleId: z.number(),
      currentMetricValue: z.number(),
      currentReplicas: z.number(),
    }))
    .mutation(async ({ input }) => {
      const rule = await getAutoscalingRuleById(input.ruleId);
      if (!rule) {
        return { error: "Rule not found" };
      }

      // Check cooldown
      const inCooldown = await isRuleInCooldown(input.ruleId);
      if (inCooldown) {
        return {
          shouldScale: false,
          direction: "none",
          confidence: 100,
          reasoning: "Rule is in cooldown period",
          inCooldown: true,
        };
      }

      // Get metrics history for AI analysis
      const metricsHistoryData = await getDbMetricsHistory({
        resourceType: rule.resourceType === "deployment" ? "pod" : "container",
        limit: 100,
      });

      const metricsHistory: MetricDataPoint[] = metricsHistoryData.map(m => ({
        timestamp: m.timestamp.getTime(),
        value: rule.metricType === "cpu" ? m.cpuPercent : m.memoryPercent,
      }));

      const context: ScalingContext = {
        resourceName: rule.resourcePattern,
        resourceType: rule.resourceType,
        namespace: rule.namespace || undefined,
        currentReplicas: input.currentReplicas,
        minReplicas: rule.minReplicas,
        maxReplicas: rule.maxReplicas,
        scaleUpThreshold: rule.scaleUpThreshold,
        scaleDownThreshold: rule.scaleDownThreshold,
        currentMetricValue: input.currentMetricValue,
        metricType: rule.metricType,
        metricsHistory,
        lastScaledAt: rule.lastScaledAt || undefined,
        cooldownSeconds: rule.cooldownSeconds,
      };

      const analysis = await analyzeMetricsForScaling(context);

      // Save prediction if AI-assisted
      if (rule.aiAssisted && analysis.predictedLoad !== null) {
        await saveAiScalingPrediction({
          ruleId: rule.id,
          applicationId: rule.applicationId || undefined,
          predictedMetricValue: analysis.predictedLoad,
          predictedTime: new Date(Date.now() + 15 * 60 * 1000), // 15 min ahead
          recommendedReplicas: analysis.recommendedReplicas,
          confidence: analysis.confidence,
          reasoning: analysis.reasoning,
          dataPointsAnalyzed: metricsHistory.length,
          patternDetected: analysis.pattern || undefined,
        });
      }

      return analysis;
    }),

  // Execute scaling action
  executeScaling: adminProcedure
    .input(z.object({
      ruleId: z.number(),
      direction: z.enum(["up", "down"]),
      targetReplicas: z.number().int().min(0),
      currentReplicas: z.number(),
      triggerValue: z.number(),
      aiAnalysis: z.string().optional(),
      aiConfidence: z.number().optional(),
    }))
    .mutation(async ({ input }) => {
      const rule = await getAutoscalingRuleById(input.ruleId);
      if (!rule) {
        return { success: false, error: "Rule not found" };
      }

      if (!rule.isEnabled || rule.resourceType !== "deployment") {
        return { success: false, error: "Only enabled deployment rules can be executed" };
      }
      if (input.targetReplicas < rule.minReplicas || input.targetReplicas > rule.maxReplicas) {
        return { success: false, error: "Target outside configured replica range" };
      }
      if (await isRuleInCooldown(input.ruleId)) {
        return { success: false, error: "Rule is in cooldown" };
      }

      // Record the action
      const actionId = await recordAutoscalingAction({
        ruleId: rule.id,
        applicationId: rule.applicationId || undefined,
        action: rule.requiresApproval ? "pending_approval" : (input.direction === "up" ? "scale_up" : "scale_down"),
        previousReplicas: input.currentReplicas,
        newReplicas: input.targetReplicas,
        triggerMetric: rule.metricType,
        triggerValue: input.triggerValue,
        thresholdValue: input.direction === "up" ? rule.scaleUpThreshold : rule.scaleDownThreshold,
        aiAnalysis: input.aiAnalysis || undefined,
        aiConfidence: input.aiConfidence || undefined,
        executedBy: "ai",
        status: rule.requiresApproval ? "pending" : "executing",
      });

      if (!actionId) {
        return { success: false, error: "Failed to record action" };
      }

      // If requires approval, stop here
      if (rule.requiresApproval) {
        return {
          success: false,
          requiresApproval: true,
          actionId,
          message: "Scaling action pending approval",
        };
      }

      const startTime = Date.now();
      try {
        const verified = await kubernetes.scaleDeployment(
          rule.resourcePattern,
          rule.namespace || "default",
          input.targetReplicas
        );
        if (!verified) throw new Error("Desired replicas unconfirmed");
      } catch (error) {
        await updateAutoscalingActionStatus(
          actionId,
          "failed",
          error instanceof Error ? error.message : "Unknown error"
        );
        return {
          success: false,
          actionId,
          error: error instanceof Error ? error.message : "Scaling failed",
        };
      }

      // Never replay or reclassify a verified cluster write if local bookkeeping fails.
      const executionTimeMs = Date.now() - startTime;
      const [history, cooldown] = await Promise.allSettled([
        updateAutoscalingActionStatus(actionId, "completed"),
        updateRuleLastScaled(rule.id),
      ]);
      if ([history, cooldown].some(result => result.status !== "fulfilled" || !result.value)) {
        return {
          success: false,
          actionId,
          desiredReplicasVerified: true,
          error: "Desired replicas verified. History or cooldown save failed. Check state before retrying",
        };
      }
      return {
        success: true,
        actionId,
        executionTimeMs,
        desiredReplicasVerified: true,
        message: `Desired count for ${rule.resourcePattern} verified at ${input.targetReplicas}. Readiness is pending verification`,
      };
    }),

  // Get AI predictions for a rule
  getPredictions: publicProcedure
    .input(z.object({
      ruleId: z.number(),
      limit: z.number().min(1).max(50).default(10),
    }))
    .query(async ({ input }) => {
      return await getAiPredictions(input.ruleId, input.limit);
    }),

  // Predict future load
  predictLoad: publicProcedure
    .input(z.object({
      hoursAhead: z.number().min(1).max(24).default(1),
    }))
    .mutation(async ({ input }) => {
      // Get recent metrics
      const metricsHistoryData = await getDbMetricsHistory({
        limit: 288, // 24 hours at 5-min intervals
      });

      const metricsHistory: MetricDataPoint[] = metricsHistoryData.map(m => ({
        timestamp: m.timestamp.getTime(),
        value: m.cpuPercent,
      }));

      return await predictFutureLoad(metricsHistory, input.hoursAhead);
    }),

  // Get scaling summary/dashboard data
  getSummary: publicProcedure
    .query(async () => {
      const rules = await getAutoscalingRules();
      const history = await getAutoscalingHistory({ limit: 50 });
      const pendingApprovals = await getPendingApprovalActions();

      const enabledRules = rules.filter(r => r.isEnabled).length;
      const totalScalingActions = history.length;
      const successfulActions = history.filter(h => h.status === "completed").length;
      const failedActions = history.filter(h => h.status === "failed").length;

      // Calculate recent activity
      const last24h = history.filter(h => {
        const createdAt = h.createdAt.getTime();
        return Date.now() - createdAt < 24 * 60 * 60 * 1000;
      });

      const scaleUpCount = last24h.filter(h => h.action === "scale_up").length;
      const scaleDownCount = last24h.filter(h => h.action === "scale_down").length;

      return {
        totalRules: rules.length,
        enabledRules,
        pendingApprovals: pendingApprovals.length,
        last24h: {
          total: last24h.length,
          scaleUp: scaleUpCount,
          scaleDown: scaleDownCount,
          successful: last24h.filter(h => h.status === "completed").length,
          failed: last24h.filter(h => h.status === "failed").length,
        },
        allTime: {
          total: totalScalingActions,
          successful: successfulActions,
          failed: failedActions,
          successRate: totalScalingActions > 0 
            ? Math.round((successfulActions / totalScalingActions) * 100) 
            : null,
        },
      };
    }),
});
