/** Draft recovery rules. No execution or rollback backend is registered. */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, adminProcedure } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";

// Types
interface HealingRule {
  id: number;
  name: string;
  description: string;
  conditionType: string;
  conditionConfig: Record<string, unknown>;
  actionType: string;
  actionConfig: Record<string, unknown>;
  targetType: "container" | "pod" | "deployment" | "service" | "node";
  targetSelector?: Record<string, string>;
  enabled: boolean;
  cooldownSeconds: number;
  maxRetries: number;
  requiresApproval: boolean;
  lastTriggeredAt?: Date;
  triggerCount: number;
  successCount: number;
}

interface HealingAction {
  id: number;
  ruleId: number;
  ruleName: string;
  targetResource: string;
  triggerReason: string;
  reason?: string;
  actionTaken: string;
  status: "pending" | "executing" | "success" | "failed" | "rolled_back";
  result?: string;
  errorMessage?: string;
  rollbackAction?: string;
  triggeredAt: Date;
  executedAt: Date;
  completedAt?: Date;
}

interface HealingPattern {
  id: number;
  name: string;
  patternName: string;
  description: string;
  symptomSignature: Record<string, unknown>;
  successfulActions: string[];
  failedActions: string[];
  confidenceScore: number;
  occurrenceCount: number;
  lastOccurrence: Date;
}

// In-memory storage
const healingRules: Map<number, HealingRule> = new Map();
const healingActions: Map<number, HealingAction> = new Map();
const healingPatterns: Map<number, HealingPattern> = new Map();
let ruleIdCounter = 1;

// Initialize default rules
const initializeDefaultRules = () => {
  const defaultRules: Omit<HealingRule, "id" | "triggerCount" | "successCount">[] = [
    {
      name: "Restart Crashed Containers",
      description: "Automatically restart containers that have crashed or exited unexpectedly",
      conditionType: "container_status",
      conditionConfig: { status: "exited", exitCode: { ne: 0 } },
      actionType: "restart",
      actionConfig: { maxRestarts: 3, backoffSeconds: 30 },
      targetType: "container",
      enabled: true,
      cooldownSeconds: 60,
      maxRetries: 3,
      requiresApproval: false,
    },
    {
      name: "Scale on High CPU",
      description: "Scale up deployment when CPU usage exceeds 80% for 5 minutes",
      conditionType: "metric_threshold",
      conditionConfig: { metric: "cpu_usage", threshold: 80, duration: "5m", operator: "gt" },
      actionType: "scale_up",
      actionConfig: { increment: 1, maxReplicas: 10 },
      targetType: "deployment",
      enabled: true,
      cooldownSeconds: 300,
      maxRetries: 1,
      requiresApproval: false,
    },
    {
      name: "Scale Down on Low CPU",
      description: "Scale down deployment when CPU usage is below 20% for 15 minutes",
      conditionType: "metric_threshold",
      conditionConfig: { metric: "cpu_usage", threshold: 20, duration: "15m", operator: "lt" },
      actionType: "scale_down",
      actionConfig: { decrement: 1, minReplicas: 1 },
      targetType: "deployment",
      enabled: true,
      cooldownSeconds: 600,
      maxRetries: 1,
      requiresApproval: false,
    },
    {
      name: "Restart OOMKilled Pods",
      description: "Restart pods killed due to out of memory and increase memory limit",
      conditionType: "pod_event",
      conditionConfig: { reason: "OOMKilled" },
      actionType: "restart_with_resources",
      actionConfig: { memoryIncrease: "20%", maxMemory: "4Gi" },
      targetType: "pod",
      enabled: true,
      cooldownSeconds: 120,
      maxRetries: 2,
      requiresApproval: true,
    },
    {
      name: "Rollback Failed Deployment",
      description: "Automatically rollback deployment if health checks fail after update",
      conditionType: "deployment_status",
      conditionConfig: { status: "failed", reason: "ProgressDeadlineExceeded" },
      actionType: "rollback",
      actionConfig: { toRevision: "previous" },
      targetType: "deployment",
      enabled: true,
      cooldownSeconds: 60,
      maxRetries: 1,
      requiresApproval: true,
    },
    {
      name: "Drain Unhealthy Node",
      description: "Drain workloads from node reporting NotReady status",
      conditionType: "node_status",
      conditionConfig: { status: "NotReady", duration: "5m" },
      actionType: "drain_node",
      actionConfig: { gracePeriod: 30, force: false },
      targetType: "node",
      enabled: false,
      cooldownSeconds: 600,
      maxRetries: 1,
      requiresApproval: true,
    },
    {
      name: "Clear Disk Space",
      description: "Clean up unused images and volumes when disk usage exceeds 85%",
      conditionType: "metric_threshold",
      conditionConfig: { metric: "disk_usage", threshold: 85, operator: "gt" },
      actionType: "cleanup",
      actionConfig: { pruneImages: true, pruneVolumes: false, olderThan: "7d" },
      targetType: "node",
      enabled: true,
      cooldownSeconds: 3600,
      maxRetries: 1,
      requiresApproval: false,
    },
  ];

  defaultRules.forEach(r => {
    const id = ruleIdCounter++;
    healingRules.set(id, { ...r, id, triggerCount: 0, successCount: 0 });
  });

};

initializeDefaultRules();

// AI Functions
async function analyzeSymptoms(symptoms: Record<string, unknown>): Promise<{
  diagnosis: string;
  recommendedActions: string[];
  confidence: number;
}> {
  try {
    const prompt = `Analyze these infrastructure symptoms and recommend healing actions:

Symptoms:
${JSON.stringify(symptoms, null, 2)}

Provide:
1. Diagnosis of the issue
2. Recommended healing actions in order of priority
3. Confidence level (0-100)`;

    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are an expert SRE specializing in self-healing infrastructure and automated remediation." },
        { role: "user", content: prompt }
      ]
    });

    const rawContent = response.choices[0]?.message?.content;
    const content = typeof rawContent === 'string' ? rawContent : (Array.isArray(rawContent) ? rawContent.map(c => 'text' in c ? c.text : '').join('') : "");
    
    // Parse response (simplified)
    return {
      diagnosis: content.split("\n")[0] || "Unable to diagnose",
      recommendedActions: ["restart", "scale_up", "check_logs"],
      confidence: 75,
    };
  } catch (error) {
    console.error("Symptom analysis error:", error);
    return {
      diagnosis: "AI analysis unavailable",
      recommendedActions: ["manual_investigation"],
      confidence: 0,
    };
  }
}

// Keep the existing RPC names for clients, but never schedule a simulated recovery.
function executionUnavailable(): never {
  throw new TRPCError({
    code: "NOT_IMPLEMENTED",
    message: "Self-healing is in preview. No recovery action was performed.",
  });
}

// Router
export const selfHealingRouter = router({
  // List all healing rules
  listRules: publicProcedure
    .input(z.object({
      enabled: z.boolean().optional(),
      targetType: z.enum(["container", "pod", "deployment", "service", "node", "all"]).optional(),
    }).optional())
    .query(({ input }) => {
      let result = Array.from(healingRules.values());
      
      if (input?.enabled !== undefined) {
        result = result.filter(r => r.enabled === input.enabled);
      }
      if (input?.targetType && input.targetType !== "all") {
        result = result.filter(r => r.targetType === input.targetType);
      }
      
      return result;
    }),

  // Get single rule
  getRule: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(({ input }) => {
      const rule = healingRules.get(input.id);
      if (!rule) throw new Error("Rule not found");
      return rule;
    }),

  // Create healing rule
  createRule: adminProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      conditionType: z.string(),
      conditionConfig: z.record(z.string(), z.unknown()),
      actionType: z.string(),
      actionConfig: z.record(z.string(), z.unknown()),
      targetType: z.enum(["container", "pod", "deployment", "service", "node"]),
      targetSelector: z.record(z.string(), z.string()).optional(),
      cooldownSeconds: z.number().min(0).optional().default(300),
      maxRetries: z.number().min(1).max(10).optional().default(3),
      requiresApproval: z.boolean().optional().default(false),
    }))
    .mutation(({ input }) => {
      const id = ruleIdCounter++;
      const rule: HealingRule = {
        id,
        name: input.name,
        description: input.description || "",
        conditionType: input.conditionType,
        conditionConfig: input.conditionConfig,
        actionType: input.actionType,
        actionConfig: input.actionConfig,
        targetType: input.targetType,
        targetSelector: input.targetSelector,
        enabled: true,
        cooldownSeconds: input.cooldownSeconds,
        maxRetries: input.maxRetries,
        requiresApproval: input.requiresApproval,
        triggerCount: 0,
        successCount: 0,
      };
      
      healingRules.set(id, rule);
      return rule;
    }),

  // Update healing rule
  updateRule: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      description: z.string().optional(),
      conditionConfig: z.record(z.string(), z.unknown()).optional(),
      actionConfig: z.record(z.string(), z.unknown()).optional(),
      cooldownSeconds: z.number().optional(),
      maxRetries: z.number().optional(),
      requiresApproval: z.boolean().optional(),
    }))
    .mutation(({ input }) => {
      const rule = healingRules.get(input.id);
      if (!rule) throw new Error("Rule not found");
      
      if (input.name) rule.name = input.name;
      if (input.description) rule.description = input.description;
      if (input.conditionConfig) rule.conditionConfig = input.conditionConfig;
      if (input.actionConfig) rule.actionConfig = input.actionConfig;
      if (input.cooldownSeconds !== undefined) rule.cooldownSeconds = input.cooldownSeconds;
      if (input.maxRetries !== undefined) rule.maxRetries = input.maxRetries;
      if (input.requiresApproval !== undefined) rule.requiresApproval = input.requiresApproval;
      
      return rule;
    }),

  // Toggle rule enabled state
  toggleRule: adminProcedure
    .input(z.object({
      id: z.number(),
      enabled: z.boolean(),
    }))
    .mutation(({ input }) => {
      const rule = healingRules.get(input.id);
      if (!rule) throw new Error("Rule not found");
      
      rule.enabled = input.enabled;
      return rule;
    }),

  // Delete rule
  deleteRule: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ input }) => {
      if (!healingRules.has(input.id)) throw new Error("Rule not found");
      healingRules.delete(input.id);
      return { success: true };
    }),

  // Get healing action history
  getHistory: publicProcedure
    .input(z.object({
      ruleId: z.number().optional(),
      status: z.enum(["pending", "executing", "success", "failed", "rolled_back", "all"]).optional(),
      limit: z.number().min(1).max(100).optional().default(50),
    }).optional())
    .query(({ input }) => {
      let result = Array.from(healingActions.values());
      
      if (input?.ruleId) {
        result = result.filter(a => a.ruleId === input.ruleId);
      }
      if (input?.status && input.status !== "all") {
        result = result.filter(a => a.status === input.status);
      }
      
      return result
        .sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime())
        .slice(0, input?.limit || 50);
    }),

  triggerHealing: adminProcedure
    .input(z.object({
      ruleId: z.number(),
      targetResource: z.string(),
      reason: z.string().optional(),
    }))
    .mutation(executionUnavailable),

  approveAction: adminProcedure
    .input(z.object({ actionId: z.number() }))
    .mutation(executionUnavailable),

  rollbackAction: adminProcedure
    .input(z.object({ actionId: z.number() }))
    .mutation(executionUnavailable),

  // Get learned patterns
  getPatterns: publicProcedure.query(() => {
    return Array.from(healingPatterns.values())
      .sort((a, b) => b.confidenceScore - a.confidenceScore);
  }),

  // Analyze symptoms and get recommendations
  analyzeSymptoms: publicProcedure
    .input(z.object({
      symptoms: z.record(z.string(), z.unknown()),
    }))
    .mutation(async ({ input }) => {
      return await analyzeSymptoms(input.symptoms);
    }),

  // Get dashboard stats
  getStats: publicProcedure.query(() => {
    const rules = Array.from(healingRules.values());
    const actions = Array.from(healingActions.values());
    const patterns = Array.from(healingPatterns.values());
    
    const totalActions = actions.length;
    const successfulActions = actions.filter(a => a.status === "success").length;
    const failedActions = actions.filter(a => a.status === "failed").length;
    
    return {
      executionAvailable: false,
      totalRules: rules.length,
      enabledRules: rules.filter(r => r.enabled).length,
      totalActions,
      successfulActions,
      failedActions,
      successRate: totalActions > 0 ? Math.round((successfulActions / totalActions) * 100) : null,
      pendingApprovals: actions.filter(a => a.status === "pending").length,
      learnedPatterns: patterns.length,
      avgConfidence: patterns.length > 0 
        ? Math.round(patterns.reduce((sum, p) => sum + p.confidenceScore, 0) / patterns.length)
        : null,
    };
  }),

  // Get rule effectiveness
  getRuleEffectiveness: publicProcedure.query(() => {
    return Array.from(healingRules.values())
      .filter(r => r.triggerCount > 0)
      .map(r => ({
        id: r.id,
        name: r.name,
        triggerCount: r.triggerCount,
        successCount: r.successCount,
        successRate: Math.round((r.successCount / r.triggerCount) * 100),
        lastTriggered: r.lastTriggeredAt,
      }))
      .sort((a, b) => b.triggerCount - a.triggerCount);
  }),
});
