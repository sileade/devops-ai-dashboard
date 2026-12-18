import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { TrpcContext } from "./_core/context";
import { autoscalingRouter } from "./routers/autoscaling";
import { scheduledScalingRouter } from "./routers/scheduledScaling";

const db = vi.hoisted(() => ({
  getAutoscalingRuleById: vi.fn(),
  getScheduledScalingById: vi.fn(),
  isRuleInCooldown: vi.fn(),
  recordAutoscalingAction: vi.fn(),
  updateAutoscalingActionStatus: vi.fn(),
  updateRuleLastScaled: vi.fn(),
  recordScheduledScalingExecution: vi.fn(),
  updateScheduleExecutionStats: vi.fn(),
}));
const cluster = vi.hoisted(() => ({
  scaleDeployment: vi.fn(),
  listDeployments: vi.fn(),
}));
vi.mock("./db", () => db);
vi.mock("./infrastructure/kubernetes", () => cluster);

const ctx = { user: { id: 1, role: "admin" } } as TrpcContext;
const autoscaling = autoscalingRouter.createCaller(ctx);
const scheduled = scheduledScalingRouter.createCaller(ctx);
const request = {
  ruleId: 1, currentReplicas: 1, targetReplicas: 3, direction: "up" as const, triggerValue: 90,
};
const rule = {
  id: 1, resourceType: "deployment", resourcePattern: "app", isEnabled: true,
  minReplicas: 1, maxReplicas: 5, requiresApproval: false,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network disabled")));
  db.getAutoscalingRuleById.mockResolvedValue(rule);
  db.isRuleInCooldown.mockResolvedValue(false);
  db.recordAutoscalingAction.mockResolvedValue(7);
  db.updateAutoscalingActionStatus.mockResolvedValue(true);
  db.updateRuleLastScaled.mockResolvedValue(true);
  db.getScheduledScalingById.mockResolvedValue({
    id: 1, targetType: "deployment", targetName: "app", targetReplicas: 3,
  });
  db.recordScheduledScalingExecution.mockResolvedValue(8);
  db.updateScheduleExecutionStats.mockResolvedValue(true);
  cluster.scaleDeployment.mockResolvedValue(true);
  cluster.listDeployments.mockResolvedValueOnce([{ name: "app", replicas: 1, available: 1 }])
    .mockResolvedValue([{ name: "app", replicas: 3, available: 1 }]);
});

afterEach(() => {
  const network = globalThis.fetch;
  vi.unstubAllGlobals();
  expect(network).not.toHaveBeenCalled();
});

describe("Autoscaling results", () => {
  it("applies a verified change once and records completion and cooldown", async () => {
    await expect(autoscaling.executeScaling(request)).resolves.toMatchObject({
      success: true, desiredReplicasVerified: true, actionId: 7,
    });
    expect(cluster.scaleDeployment).toHaveBeenCalledTimes(1);
    expect(db.updateAutoscalingActionStatus).toHaveBeenCalledWith(7, "completed");
    expect(db.updateRuleLastScaled).toHaveBeenCalledWith(1);
  });

  it("refuses to write when the cooldown cannot be checked", async () => {
    db.isRuleInCooldown.mockRejectedValue(new Error("Cannot verify cooldown"));
    await expect(autoscaling.executeScaling(request)).rejects.toThrow("Cannot verify cooldown");
    expect(cluster.scaleDeployment).not.toHaveBeenCalled();
    expect(db.recordAutoscalingAction).not.toHaveBeenCalled();
  });

  it("does not execute pending actions or turn approval into success", async () => {
    db.getAutoscalingRuleById.mockResolvedValue({ ...rule, requiresApproval: true });
    await expect(autoscaling.executeScaling(request)).resolves.toMatchObject({
      success: false, requiresApproval: true,
    });
    await expect(autoscaling.handleApproval({ actionId: 7, approved: true }))
      .rejects.toThrow("Approval execution is unavailable");
    expect(cluster.scaleDeployment).not.toHaveBeenCalled();
    expect(db.updateAutoscalingActionStatus).not.toHaveBeenCalled();
  });

  it("does not report success for a negative adapter result", async () => {
    cluster.scaleDeployment.mockResolvedValue(false);
    await expect(autoscaling.executeScaling(request)).resolves.toMatchObject({ success: false });
    expect(db.updateAutoscalingActionStatus).toHaveBeenCalledWith(7, "failed", expect.any(String));
    expect(db.updateRuleLastScaled).not.toHaveBeenCalled();
  });

  it.each(["updateAutoscalingActionStatus", "updateRuleLastScaled"] as const)(
    "reports partial completion after %s fails without replaying the cluster write", async (method) => {
      db[method].mockResolvedValue(false);
      await expect(autoscaling.executeScaling(request)).resolves.toMatchObject({
        success: false, desiredReplicasVerified: true, error: expect.stringContaining("before retrying"),
      });
      expect(cluster.scaleDeployment).toHaveBeenCalledTimes(1);
      expect(db.updateAutoscalingActionStatus).toHaveBeenCalledTimes(1);
      expect(db.updateRuleLastScaled).toHaveBeenCalledTimes(1);
    }
  );
});

describe("Scheduled scaling results", () => {
  it("distinguishes desired count and current availability", async () => {
    await expect(scheduled.executeNow({ id: 1 })).resolves.toMatchObject({
      success: true, newReplicas: 3, availableReplicas: 1,
    });
  });
  it("keeps a failed operation out of successful history", async () => {
    cluster.scaleDeployment.mockRejectedValue(new Error("HTTP 403"));
    await expect(scheduled.executeNow({ id: 1 })).resolves.toMatchObject({
      success: false, desiredReplicasVerified: false, error: "HTTP 403",
    });
    expect(db.recordScheduledScalingExecution).toHaveBeenCalledWith(expect.objectContaining({
      status: "failed", actualReplicas: undefined,
    }));
    expect(db.updateScheduleExecutionStats).toHaveBeenCalledWith(1, false);
  });
  it("distinguishes verified changes from failed statistics updates", async () => {
    db.updateScheduleExecutionStats.mockResolvedValue(false);
    await expect(scheduled.executeNow({ id: 1 })).resolves.toMatchObject({
      success: false, desiredReplicasVerified: true, error: expect.stringContaining("statistics"),
    });
    expect(cluster.scaleDeployment).toHaveBeenCalledTimes(1);
  });
});
