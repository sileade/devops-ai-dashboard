import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Create a mock context for testing
function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function adminContext(): TrpcContext {
  const ctx = createMockContext();
  ctx.user = { id: 1, role: "admin" } as NonNullable<TrpcContext["user"]>;
  return ctx;
}

// Fixtures belong to tests only. Never reach the developer's daemon or cluster.
beforeEach(() => {
  vi.stubEnv("DOCKER_HOST", "https://docker.invalid");
  vi.stubEnv("KUBERNETES_API_SERVER", "https://cluster.invalid");
  vi.stubEnv("KUBERNETES_TOKEN", "");
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url).pathname;
    if (init?.method !== "GET") return new Response(null, { status: 403 });
    if (path === "/_ping") return new Response("OK");
    if (path === "/version") return Response.json({ gitVersion: "v1" });
    if (path === "/containers/json") return Response.json([{ Id: "abc", Names: ["/test"], State: "running" }]);
    if (path === "/images/json") return Response.json([{ Created: 1 }]);
    if (path === "/networks") return Response.json([{ Name: "local" }]);
    if (path === "/volumes") return Response.json({ Volumes: [{ Name: "cache" }] });
    if (path.endsWith("/logs")) return new Response("test");
    if (path.endsWith("/stats")) {
      const cpu = { cpu_usage: { total_usage: 1 }, system_cpu_usage: 1 };
      return Response.json({ cpu_stats: cpu, precpu_stats: cpu, memory_stats: {} });
    }
    const item = {
      metadata: { name: "test", namespace: "default", creationTimestamp: "2025-01-01" },
      spec: { replicas: 1 }, status: { nodeInfo: {}, capacity: {}, phase: "Running" },
    };
    return Response.json({ items: [item] });
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Dashboard API", () => {
  it("returns dashboard overview data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.getOverview();

    expect(result).toHaveProperty("containers");
    expect(result).toHaveProperty("kubernetes");
    expect(result).toHaveProperty("deployments");
    expect(result).toHaveProperty("alerts");
    expect(result.containers).toHaveProperty("total");
    expect(result.containers).toHaveProperty("running");
    expect(result.containers).toHaveProperty("stopped");
  });

  it("returns recent activity", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.getRecentActivity();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("type");
    expect(result[0]).toHaveProperty("message");
    expect(result[0]).toHaveProperty("timestamp");
  });

  it("returns resource usage", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.getResourceUsage();

    expect(result).toHaveProperty("cpu");
    expect(result).toHaveProperty("memory");
    expect(result).toHaveProperty("storage");
    expect(result.cpu).toHaveProperty("used");
    expect(result.cpu).toHaveProperty("total");
  });
});

describe("Docker API", () => {
  it("lists containers", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.listContainers({ all: true });

    expect(Array.isArray(result)).toBe(true);
    // The test transport returns one container
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("status");
    expect(result[0]).toHaveProperty("image");
  });

  it("lists images", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.listImages();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("repository");
    expect(result[0]).toHaveProperty("tag");
    expect(result[0]).toHaveProperty("size");
  });

  it("lists networks", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.listNetworks();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("driver");
  });

  it("lists volumes", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.listVolumes();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("driver");
    expect(result[0]).toHaveProperty("mountpoint");
  });

  it("gets container logs", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.getContainerLogs({
      containerId: "test-container",
      tail: 50,
    });

    expect(Array.isArray(result)).toBe(true);
  });

  it("gets container stats", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.docker.getContainerStats({
      containerId: "test-container",
    });

    expect(result).toHaveProperty("cpuPercent");
    expect(result).toHaveProperty("memoryUsage");
    expect(result).toHaveProperty("memoryLimit");
    expect(result).toHaveProperty("memoryPercent");
  });

  it.each(["startContainer", "stopContainer", "restartContainer"] as const)(
    "prevents anonymous %s before touching infrastructure", async operation => {
      const caller = appRouter.createCaller(createMockContext());
      await expect(caller.docker[operation]({ containerId: "test" })).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(fetch).not.toHaveBeenCalled();
    }
  );

  it("propagates Docker API failure to the client", async () => {
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.docker.startContainer({ containerId: "test" })).rejects.toThrow("HTTP 403");
  });

  it("returns success after a 204 and a verified running state", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(Response.json({ State: { Running: true, Status: "running" } }));
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.docker.startContainer({ containerId: "test" })).resolves.toEqual({ success: true });
  });
});

describe("Kubernetes API", () => {
  it("lists namespaces", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.listNamespaces();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("status");
  });

  it("lists pods", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.listPods({ namespace: "default" });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("namespace");
    expect(result[0]).toHaveProperty("status");
  });

  it("lists deployments", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.listDeployments({ namespace: "default" });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("namespace");
    expect(result[0]).toHaveProperty("replicas");
  });

  it("lists services", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.listServices({ namespace: "default" });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("namespace");
    expect(result[0]).toHaveProperty("type");
  });

  it("lists nodes", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.listNodes();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("status");
  });

  it("gets cluster metrics", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.kubernetes.getClusterMetrics();

    expect(result).toHaveProperty("nodes");
    expect(result).toHaveProperty("pods");
    expect(result).toHaveProperty("cpuUsage");
    expect(result).toHaveProperty("memoryUsage");
  });

  it("refuses unsupported execution and failed scale operations", async () => {
    const caller = appRouter.createCaller(adminContext());
    await expect(caller.kubernetes.executeKubectl({ command: "get pods" })).rejects.toThrow("not configured");
    await expect(caller.kubernetes.scaleDeployment({ name: "app", namespace: "default", replicas: 2 }))
      .rejects.toThrow("HTTP 403");
  });

  it("rejects anonymous scale requests before calling the cluster", async () => {
    const caller = appRouter.createCaller(createMockContext());
    await expect(caller.kubernetes.scaleDeployment({ name: "app", namespace: "default", replicas: 2 }))
      .rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("AI Assistant API", () => {
  it("returns AI status", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.getStatus();

    expect(result).toHaveProperty("available");
    expect(result).toHaveProperty("model");
    expect(result).toHaveProperty("provider");
  });

  it("suggests commands for docker", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.suggestCommands({
      intent: "list running containers",
      platform: "docker",
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("command");
    expect(result[0]).toHaveProperty("description");
  }, 10000); // Increase timeout for AI calls

  it("suggests commands for kubernetes", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.suggestCommands({
      intent: "check pod status",
      platform: "kubernetes",
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("command");
  }, 10000); // Increase timeout for AI calls
});

describe("Connections API", () => {
  it("returns docker config", async () => {
    const ctx = adminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.connections.getDockerConfig();

    expect(result).toHaveProperty("socketPath");
    expect(result).toHaveProperty("connected");
  });

  it("returns kubernetes config", async () => {
    const ctx = adminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.connections.getKubernetesConfig();

    expect(result).toHaveProperty("namespace");
    expect(result).toHaveProperty("connected");
  });

  it("returns AI config", async () => {
    const ctx = adminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.connections.getAIConfig();

    expect(result).toHaveProperty("model");
    expect(result).toHaveProperty("useLocalLLM");
  });

  it("tests connection", async () => {
    const ctx = adminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.connections.testConnection({
      type: "docker",
    });

    expect(result).toHaveProperty("success");
    expect(result).toHaveProperty("message");
    expect(result).toHaveProperty("latency");
  });
});

describe("Self-healing preview", () => {
  it("does not simulate a Docker restart or a Kubernetes scale action", async () => {
    const caller = appRouter.createCaller(adminContext()).selfHealing;
    const rules = await caller.listRules();
    for (const type of ["container", "deployment", "pod"]) {
      const rule = rules.find(r => r.targetType === type);
      expect(rule).toBeDefined();
      await expect(caller.triggerHealing({ ruleId: rule!.id, targetResource: "app" }))
        .rejects.toMatchObject({ code: "NOT_IMPLEMENTED" });
    }
    expect(await caller.getHistory()).toEqual([]);
    expect(await caller.getPatterns()).toEqual([]);
    expect(await caller.getStats()).toMatchObject({
      executionAvailable: false, totalActions: 0, successfulActions: 0,
      successRate: null, learnedPatterns: 0, avgConfidence: null,
    });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("reports unavailable approval and rollback without writing history", async () => {
    const caller = appRouter.createCaller(adminContext()).selfHealing;
    await expect(caller.approveAction({ actionId: 1 })).rejects.toMatchObject({ code: "NOT_IMPLEMENTED" });
    await expect(caller.rollbackAction({ actionId: 1 })).rejects.toMatchObject({ code: "NOT_IMPLEMENTED" });
    expect(await caller.getHistory()).toEqual([]);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("blocks anonymous rule changes, triggers and approvals", async () => {
    const caller = appRouter.createCaller(createMockContext()).selfHealing;
    await expect(caller.toggleRule({ id: 1, enabled: false })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.triggerHealing({ ruleId: 1, targetResource: "app" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.approveAction({ actionId: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.rollbackAction({ actionId: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});
