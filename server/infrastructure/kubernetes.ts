/**
 * Kubernetes API Integration Module
 * 
 * This module provides functions to interact with Kubernetes clusters
 * via the Kubernetes API.
 */

// Kubernetes connection configuration
export interface KubernetesConfig {
  apiServer?: string;      // API server URL
  token?: string;          // Bearer token for authentication
  kubeconfig?: string;     // Path to kubeconfig file
  namespace?: string;      // Default namespace
  insecureSkipTlsVerify?: boolean;
}

// Resource types
export interface Pod {
  name: string;
  namespace: string;
  status: "Running" | "Pending" | "Succeeded" | "Failed" | "Unknown";
  ready: string;
  restarts: number;
  age: string;
  node: string;
  ip?: string;
  containers?: ContainerInfo[];
}

export interface ContainerInfo {
  name: string;
  image: string;
  ready: boolean;
  restartCount: number;
  state: string;
}

export interface Deployment {
  name: string;
  namespace: string;
  ready: string;
  upToDate: number;
  available: number;
  age: string;
  replicas: number;
  strategy: string;
}

export interface Service {
  name: string;
  namespace: string;
  type: "ClusterIP" | "NodePort" | "LoadBalancer" | "ExternalName";
  clusterIP: string;
  externalIP: string;
  ports: string;
  age: string;
}

export interface ConfigMap {
  name: string;
  namespace: string;
  data: number;
  age: string;
}

export interface Namespace {
  name: string;
  status: string;
  age: string;
}

export interface Node {
  name: string;
  status: string;
  roles: string;
  age: string;
  version: string;
  internalIP: string;
  cpu: string;
  memory: string;
}

export interface ClusterMetrics {
  nodes: number;
  pods: number;
  deployments: number;
  services: number;
  cpuUsage: number | null;
  memoryUsage: number | null;
}

function resource(value: string) {
  if (value.length > 253 || !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(value)) {
    throw new Error("Invalid Kubernetes resource name");
  }
  return value;
}

async function request(endpoint: string, method: "GET" | "DELETE" | "PATCH" = "GET", body?: unknown) {
  const server = (process.env.KUBERNETES_API_SERVER || "https://kubernetes.default.svc").replace(/\/+$/, "");
  const headers: Record<string, string> = {};
  if (process.env.KUBERNETES_TOKEN) headers.Authorization = `Bearer ${process.env.KUBERNETES_TOKEN}`;
  if (body !== undefined) {
    headers["Content-Type"] = method === "PATCH" ? "application/merge-patch+json" : "application/json";
  }
  const response = await fetch(server + endpoint, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  }).catch(() => {
    throw new Error("Kubernetes API unavailable. Check resource state before retrying");
  });
  if (!response.ok) throw new Error(`Kubernetes API error (HTTP ${response.status})`);
  return response;
}

async function k8sRequest<T>(endpoint: string, method: "GET" | "DELETE" | "PATCH" = "GET", body?: unknown): Promise<T> {
  const response = await request(endpoint, method, body);
  const value = await response.json().catch(() => {
    throw new Error("Invalid Kubernetes API response");
  });
  if (!value || value.status === "Failure") throw new Error("Kubernetes rejected the request");
  return value;
}

export async function checkKubernetesConnection() {
  const version = await k8sRequest<{ gitVersion?: string }>("/version");
  return !!version.gitVersion;
}

/**
 * List all namespaces
 */
export async function listNamespaces(): Promise<Namespace[]> {
  const response = await k8sRequest<any>("/api/v1/namespaces");
  return response.items.map((ns: any) => ({
    name: ns.metadata.name,
    status: ns.status.phase,
    age: calculateAge(ns.metadata.creationTimestamp),
  }));
}

/**
 * List pods in a namespace
 */
export async function listPods(namespace = "default"): Promise<Pod[]> {
  const endpoint = namespace === "all" 
    ? "/api/v1/pods" 
    : `/api/v1/namespaces/${resource(namespace)}/pods`;
  const response = await k8sRequest<any>(endpoint);
  return response.items.map((pod: any) => mapPod(pod));
}

/**
 * Get pod details
 */
export async function getPod(name: string, namespace = "default"): Promise<Pod | null> {
  const response = await k8sRequest<any>(`/api/v1/namespaces/${resource(namespace)}/pods/${resource(name)}`);
  return mapPod(response);
}

export async function getPodLogs(name: string, namespace = "default", container?: string, tailLines = 100) {
  const params = new URLSearchParams({ tailLines: String(tailLines) });
  if (container) params.append("container", container);
  const response = await request(`/api/v1/namespaces/${resource(namespace)}/pods/${resource(name)}/log?${params}`);
  return (await response.text()).split("\n").filter(Boolean);
}

// Kubernetes may accept a deletion while it waits for finalizers. Do not claim removal.
export async function deletePod(name: string, namespace = "default"): Promise<boolean> {
  const path = `/api/v1/namespaces/${resource(namespace)}/pods/${resource(name)}`;
  const current = await k8sRequest<{ metadata?: { uid?: string } }>(path);
  const uid = current.metadata?.uid;
  if (!uid) throw new Error("Missing Kubernetes pod UID");
  const result = await k8sRequest<{
    kind?: string; status?: string; details?: { uid?: string }; metadata?: { uid?: string; deletionTimestamp?: string };
  }>(path, "DELETE", { preconditions: { uid } });
  if (result.kind === "Status" && result.status === "Success" && (!result.details?.uid || result.details.uid === uid)) return true;
  if (result.kind === "Pod" && result.metadata?.uid === uid && result.metadata.deletionTimestamp) return true;
  throw new Error("Pod deletion request unconfirmed");
}

/**
 * List deployments
 */
export async function listDeployments(namespace = "default"): Promise<Deployment[]> {
  const endpoint = namespace === "all"
    ? "/apis/apps/v1/deployments"
    : `/apis/apps/v1/namespaces/${resource(namespace)}/deployments`;
  const response = await k8sRequest<any>(endpoint);
  return response.items.map((dep: any) => ({
    name: dep.metadata.name,
    namespace: dep.metadata.namespace,
    ready: `${dep.status?.readyReplicas || 0}/${dep.spec.replicas}`,
    upToDate: dep.status?.updatedReplicas || 0,
    available: dep.status?.availableReplicas || 0,
    age: calculateAge(dep.metadata.creationTimestamp),
    replicas: dep.spec.replicas,
    strategy: dep.spec.strategy?.type || "RollingUpdate",
  }));
}

// Confirm the persisted desired state. Pod readiness is a separate, asynchronous signal.
export async function scaleDeployment(name: string, namespace: string, replicas: number): Promise<boolean> {
  if (!Number.isSafeInteger(replicas) || replicas < 0 || replicas > 2147483647) {
    throw new Error("Invalid Kubernetes replica count");
  }
  const path = `/apis/apps/v1/namespaces/${resource(namespace)}/deployments/${resource(name)}/scale`;
  type Scale = { spec?: { replicas?: number } };
  const patched = await k8sRequest<Scale>(path, "PATCH", { spec: { replicas } });
  if (patched.spec?.replicas !== replicas || (await k8sRequest<Scale>(path)).spec?.replicas !== replicas) {
    throw new Error("Requested replica count was not confirmed by Kubernetes");
  }
  return true;
}

export async function restartDeployment(name: string, namespace = "default"): Promise<boolean> {
  const path = `/apis/apps/v1/namespaces/${resource(namespace)}/deployments/${resource(name)}`;
  const key = "kubectl.kubernetes.io/restartedAt";
  const timestamp = new Date().toISOString();
  const patch = { spec: { template: { metadata: { annotations: { [key]: timestamp } } } } };
  const patched = await k8sRequest<typeof patch>(path, "PATCH", patch);
  const observed = await k8sRequest<typeof patch>(path);
  if ([patched, observed].some(d => d.spec?.template?.metadata?.annotations?.[key] !== timestamp)) {
    throw new Error("Deployment restart request unconfirmed");
  }
  return true;
}

/**
 * List services
 */
export async function listServices(namespace = "default"): Promise<Service[]> {
  const endpoint = namespace === "all"
    ? "/api/v1/services"
    : `/api/v1/namespaces/${resource(namespace)}/services`;
  const response = await k8sRequest<any>(endpoint);
  return response.items.map((svc: any) => ({
    name: svc.metadata.name,
    namespace: svc.metadata.namespace,
    type: svc.spec.type,
    clusterIP: svc.spec.clusterIP || "-",
    externalIP: svc.status?.loadBalancer?.ingress?.[0]?.ip || "-",
    ports: formatServicePorts(svc.spec.ports),
    age: calculateAge(svc.metadata.creationTimestamp),
  }));
}

/**
 * List ConfigMaps
 */
export async function listConfigMaps(namespace = "default"): Promise<ConfigMap[]> {
  const endpoint = namespace === "all"
    ? "/api/v1/configmaps"
    : `/api/v1/namespaces/${resource(namespace)}/configmaps`;
  const response = await k8sRequest<any>(endpoint);
  return response.items.map((cm: any) => ({
    name: cm.metadata.name,
    namespace: cm.metadata.namespace,
    data: Object.keys(cm.data || {}).length,
    age: calculateAge(cm.metadata.creationTimestamp),
  }));
}

/**
 * List nodes
 */
export async function listNodes(): Promise<Node[]> {
  const response = await k8sRequest<any>("/api/v1/nodes");
  return response.items.map((node: any) => ({
    name: node.metadata.name,
    status: getNodeStatus(node),
    roles: getNodeRoles(node),
    age: calculateAge(node.metadata.creationTimestamp),
    version: node.status.nodeInfo.kubeletVersion,
    internalIP: node.status.addresses?.find((a: any) => a.type === "InternalIP")?.address || "-",
    cpu: node.status.capacity?.cpu || "-",
    memory: node.status.capacity?.memory || "-",
  }));
}

/**
 * Get cluster metrics
 */
export async function getClusterMetrics(): Promise<ClusterMetrics> {
  const [nodes, pods, deployments, services] = await Promise.all([
    listNodes(),
    listPods("all"),
    listDeployments("all"),
    listServices("all"),
  ]);

  return {
    nodes: nodes.length,
    pods: pods.length,
    deployments: deployments.length,
    services: services.length,
    // The resource inventory API provides no utilization samples.
    cpuUsage: null,
    memoryUsage: null,
  };
}

export async function executeKubectl(_command: string): Promise<{ output: string; error?: string }> {
  throw new Error("kubectl execution is not configured");
}

// Helper functions
function mapPod(pod: any): Pod {
  const containerStatuses = pod.status?.containerStatuses || [];
  const readyContainers = containerStatuses.filter((c: any) => c.ready).length;
  const totalContainers = containerStatuses.length || pod.spec?.containers?.length || 0;
  const restarts = containerStatuses.reduce((sum: number, c: any) => sum + (c.restartCount || 0), 0);

  return {
    name: pod.metadata.name,
    namespace: pod.metadata.namespace,
    status: pod.status?.phase || "Unknown",
    ready: `${readyContainers}/${totalContainers}`,
    restarts,
    age: calculateAge(pod.metadata.creationTimestamp),
    node: pod.spec?.nodeName || "-",
    ip: pod.status?.podIP,
    containers: containerStatuses.map((c: any) => ({
      name: c.name,
      image: c.image,
      ready: c.ready,
      restartCount: c.restartCount,
      state: Object.keys(c.state || {})[0] || "unknown",
    })),
  };
}

function calculateAge(timestamp: string): string {
  if (!timestamp) return "-";
  const created = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffDays > 0) return `${diffDays}d`;
  if (diffHours > 0) return `${diffHours}h`;
  return `${diffMinutes}m`;
}

function formatServicePorts(ports: any[]): string {
  if (!ports || ports.length === 0) return "-";
  return ports.map((p) => `${p.port}/${p.protocol}`).join(", ");
}

function getNodeStatus(node: any): string {
  const conditions = node.status?.conditions || [];
  const ready = conditions.find((c: any) => c.type === "Ready");
  return ready?.status === "True" ? "Ready" : "NotReady";
}

function getNodeRoles(node: any): string {
  const labels = node.metadata?.labels || {};
  const roles: string[] = [];
  if (labels["node-role.kubernetes.io/control-plane"]) roles.push("control-plane");
  if (labels["node-role.kubernetes.io/master"]) roles.push("master");
  if (labels["node-role.kubernetes.io/worker"]) roles.push("worker");
  return roles.length > 0 ? roles.join(",") : "worker";
}
