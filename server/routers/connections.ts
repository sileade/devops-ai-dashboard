import { z } from "zod";
import { checkDockerConnection } from "../infrastructure/docker";
import { checkKubernetesConnection } from "../infrastructure/kubernetes";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";

/**
 * Connections router
 * Handles infrastructure connection configuration and testing
 */
export const connectionsRouter = router({
  getDockerConfig: adminProcedure.query(async () => {
    return {
      socketPath: process.env.DOCKER_SOCKET_PATH || "/var/run/docker.sock",
      host: process.env.DOCKER_HOST || "",
      connected: await checkDockerConnection().catch(() => false),
    };
  }),

  getKubernetesConfig: adminProcedure.query(async () => {
    return {
      apiServer: process.env.KUBERNETES_API_SERVER || "",
      namespace: process.env.KUBERNETES_NAMESPACE || "default",
      connected: await checkKubernetesConnection().catch(() => false),
    };
  }),

  getAIConfig: publicProcedure.query(() => {
    return {
      agentUrl: process.env.DEVOPS_AI_AGENT_URL || "",
      ollamaUrl: process.env.OLLAMA_URL || "",
      model: process.env.AI_MODEL || "gpt-4",
      useLocalLLM: process.env.USE_LOCAL_LLM === "true",
    };
  }),

  testConnection: adminProcedure
    .input(z.object({
      type: z.enum(["docker", "kubernetes", "ai"]),
    }))
    .mutation(async ({ input }) => {
      const start = Date.now();
      const probe = { docker: checkDockerConnection, kubernetes: checkKubernetesConnection, ai: null }[input.type];
      const success = probe ? await probe().catch(() => false) : false;
      return {
        success,
        message: !probe ? "Connection probe unavailable" :
          success ? "API reachable" : "Could not verify API connection",
        latency: Date.now() - start,
      };
    }),
});
