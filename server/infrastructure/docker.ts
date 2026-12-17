/**
 * Docker API Integration Module
 * 
 * This module provides functions to interact with Docker daemon
 * via Docker Socket API or Docker Engine API over HTTP.
 */

// Docker connection configuration
export interface DockerConfig {
  socketPath?: string;  // Unix socket path (e.g., /var/run/docker.sock)
  host?: string;        // HTTP host (e.g., http://localhost:2375)
  tlsVerify?: boolean;
  certPath?: string;
}

// Container types
export interface Container {
  id: string;
  name: string;
  image: string;
  status: "running" | "stopped" | "paused" | "restarting" | "exited" | "dead";
  ports: string;
  cpu: string;
  memory: string;
  created: string;
  command?: string;
  labels?: Record<string, string>;
}

export interface ContainerStats {
  cpuPercent: number;
  memoryUsage: number;
  memoryLimit: number;
  memoryPercent: number;
  networkRx: number;
  networkTx: number;
  blockRead: number;
  blockWrite: number;
}

export interface DockerImage {
  id: string;
  repository: string;
  tag: string;
  size: string;
  created: string;
}

export interface DockerNetwork {
  id: string;
  name: string;
  driver: string;
  scope: string;
  containers: number;
  subnet?: string;
}

export interface DockerVolume {
  name: string;
  driver: string;
  mountpoint: string;
  size: string;
  created: string;
}

// This adapter uses the HTTP API only. Never send commands to an implicit localhost.
async function request(endpoint: string, method: "GET" | "POST" = "GET") {
  const host = process.env.DOCKER_HOST?.replace(/\/+$/, "");
  if (!host || !/^https?:\/\//i.test(host)) {
    throw new Error("Configure an HTTP(S) Docker API endpoint before using this adapter");
  }
  const response = await fetch(host + endpoint, {
    method,
    redirect: "error",
    signal: AbortSignal.timeout(method === "POST" ? 30000 : 10000),
  }).catch(() => {
    throw new Error("Docker API unavailable. Check container state before retrying");
  });
  const expected = method === "POST" ? 204 : 200;
  if (response.status !== expected) {
    throw new Error(`Unexpected Docker API response (HTTP ${response.status})`);
  }
  return response;
}

async function dockerRequest<T>(endpoint: string): Promise<T> {
  const response = await request(endpoint);
  return response.json().catch(() => {
    throw new Error("Invalid Docker API response");
  });
}

function containerPath(id: string) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(id)) throw new Error("Invalid container ID");
  return `/containers/${id}`;
}

export async function checkDockerConnection() {
  const response = await request("/_ping");
  return (await response.text()).trim() === "OK";
}

/**
 * List all containers
 */
export async function listContainers(all = true): Promise<Container[]> {
  const containers = await dockerRequest<any[]>(`/containers/json?all=${all}`);
  return containers.map((c) => ({
    id: c.Id?.substring(0, 12) || "",
    name: c.Names?.[0]?.replace(/^\//, "") || "",
    image: c.Image || "",
    status: mapContainerStatus(c.State),
    ports: formatPorts(c.Ports),
    cpu: "—",
    memory: "—",
    created: c.Created ? new Date(c.Created * 1000).toISOString() : "",
    command: c.Command,
    labels: c.Labels,
  }));
}

/**
 * Get container stats
 */
export async function getContainerStats(containerId: string): Promise<ContainerStats> {
  const stats = await dockerRequest<any>(`${containerPath(containerId)}/stats?stream=false`);
  return calculateStats(stats);
}

export async function getContainerLogs(containerId: string, tail = 100, since?: number): Promise<string[]> {
  const params = new URLSearchParams({ stdout: "true", stderr: "true", tail: String(tail) });
  if (since !== undefined) params.append("since", String(since));
  const response = await request(`${containerPath(containerId)}/logs?${params}`);
  return (await response.text()).split("\n").filter(Boolean);
}

type Inspection = {
  State?: { Running?: boolean; Status?: string; StartedAt?: string };
};

// Docker replies with an empty 204. Check state separately and never replay a write.
async function changeContainer(id: string, action: "start" | "stop" | "restart") {
  const path = containerPath(id);
  const inspect = () => dockerRequest<Inspection>(`${path}/json`);
  const previous = action === "restart" ? (await inspect()).State?.StartedAt : undefined;
  if (action === "restart" && !previous) throw new Error("Cannot verify current start time");

  await request(`${path}/${action}`, "POST");
  const state = (await inspect()).State;
  const confirmed = action === "stop"
    ? state?.Running === false && state.Status === "exited"
    : state?.Running === true && state.Status === "running";
  if (!confirmed || (action === "restart" && (!state?.StartedAt || state.StartedAt === previous))) {
    throw new Error(`Docker ${action} unconfirmed. Check container state before retrying`);
  }
  return true;
}

export const startContainer = (id: string) => changeContainer(id, "start");
export const stopContainer = (id: string) => changeContainer(id, "stop");
export const restartContainer = (id: string) => changeContainer(id, "restart");

/**
 * List Docker images
 */
export async function listImages(): Promise<DockerImage[]> {
  const images = await dockerRequest<any[]>("/images/json");
  return images.map((img) => ({
    id: img.Id?.substring(7, 19) || "",
    repository: img.RepoTags?.[0]?.split(":")[0] || "<none>",
    tag: img.RepoTags?.[0]?.split(":")[1] || "<none>",
    size: formatBytes(img.Size),
    created: new Date(img.Created * 1000).toISOString(),
  }));
}

/**
 * List Docker networks
 */
export async function listNetworks(): Promise<DockerNetwork[]> {
  const networks = await dockerRequest<any[]>("/networks");
  return networks.map((net) => ({
    id: net.Id?.substring(0, 12) || "",
    name: net.Name || "",
    driver: net.Driver || "",
    scope: net.Scope || "",
    containers: Object.keys(net.Containers || {}).length,
  }));
}

/**
 * List Docker volumes
 */
export async function listVolumes(): Promise<DockerVolume[]> {
  const response = await dockerRequest<{ Volumes: any[] }>("/volumes");
  return (response.Volumes || []).map((vol) => ({
    name: vol.Name || "",
    driver: vol.Driver || "",
    mountpoint: vol.Mountpoint || "",
    size: "N/A",
    created: vol.CreatedAt || "",
  }));
}

// Helper functions
function mapContainerStatus(state: string): Container["status"] {
  const statusMap: Record<string, Container["status"]> = {
    running: "running",
    exited: "exited",
    paused: "paused",
    restarting: "restarting",
    dead: "dead",
  };
  return statusMap[state?.toLowerCase()] || "stopped";
}

function formatPorts(ports: any[]): string {
  if (!ports || ports.length === 0) return "-";
  return ports
    .filter((p) => p.PublicPort)
    .map((p) => `${p.PublicPort}:${p.PrivatePort}`)
    .join(", ") || "-";
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function calculateStats(stats: any): ContainerStats {
  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
  const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
  const cpuPercent = (cpuDelta / systemDelta) * stats.cpu_stats.online_cpus * 100;

  return {
    cpuPercent: cpuPercent || 0,
    memoryUsage: stats.memory_stats.usage || 0,
    memoryLimit: stats.memory_stats.limit || 0,
    memoryPercent: (stats.memory_stats.usage / stats.memory_stats.limit) * 100 || 0,
    networkRx: stats.networks?.eth0?.rx_bytes || 0,
    networkTx: stats.networks?.eth0?.tx_bytes || 0,
    blockRead: 0,
    blockWrite: 0,
  };
}
