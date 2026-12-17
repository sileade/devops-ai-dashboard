// Run with Node 22.18+ using node --test scripts/infra-operations.test.mjs
import { test, afterEach, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as docker from "../server/infrastructure/docker.ts";
import * as kube from "../server/infrastructure/kubernetes.ts";

const original = globalThis.fetch;
const requests = [];
const queue = [];
const start = { State: { Running: true, Status: "running", StartedAt: "first" } };
const stop = { State: { Running: false, Status: "exited" } };
const pod = { kind: "Pod", metadata: { uid: "original" } };
const scale = { spec: { replicas: 2 }, status: { replicas: 1 } };
const empty = () => new Response(null, { status: 204 });

beforeEach(() => {
  requests.length = queue.length = 0;
  process.env.DOCKER_HOST = "https://docker.invalid";
  process.env.KUBERNETES_API_SERVER = "https://cluster.invalid";
  delete process.env.KUBERNETES_TOKEN;
  globalThis.fetch = async (url, init) => {
    requests.push({ url, ...init });
    if (!queue.length) throw new Error("Unexpected request");
    const next = queue.shift();
    if (next instanceof Error) throw next;
    if (typeof next === "function") return next(init);
    if (next instanceof Response) return next;
    return Response.json(next);
  };
});
afterEach(() => {
  globalThis.fetch = original;
  assert.equal(queue.length, 0, "missing expected request");
});

for (const [label, operation, prepare] of [
  ["start", () => docker.startContainer("app"), []],
  ["stop", () => docker.stopContainer("app"), []],
  ["restart", () => docker.restartContainer("app"), [start]],
  ["delete pod", () => kube.deletePod("app"), [pod]],
  ["scale", () => kube.scaleDeployment("app", "dev", 2), []],
  ["restart deployment", () => kube.restartDeployment("app"), []],
]) {
  for (const [cause, failure, expected] of [
    ["denied", () => new Response("sensitive body", { status: 403 }), /HTTP 403/],
    ["unavailable", () => new Error("private endpoint"), /API unavailable/],
    ["upstream failure", () => new Response("server error", { status: 503 }), /HTTP 503/],
  ]) {
    test(label + " rejects " + cause + " without retrying", async () => {
      queue.push(...prepare, failure());
      await assert.rejects(operation, error => expected.test(error.message) && !/private|sensitive/.test(error.message));
      assert.equal(requests.length, prepare.length + 1);
      assert.equal(requests.at(-1).redirect, "error");
      assert.ok(requests.at(-1).signal);
    });
  }
}
test("Docker accepts an empty 204 only with verified post-state", async () => {
  queue.push(empty(), start, empty(), stop);
  assert.equal(await docker.startContainer("app"), true);
  assert.equal(await docker.stopContainer("app"), true);
  assert.deepEqual(requests.map(r => r.method), ["POST", "GET", "POST", "GET"]);
});
test("Docker detects conflicting readback", async () => {
  queue.push(empty(), stop, empty(), start);
  await assert.rejects(docker.startContainer("app"), /unconfirmed/);
  await assert.rejects(docker.stopContainer("app"), /unconfirmed/);
});
test("Docker restart requires a new start time", async () => {
  queue.push(start, empty(), start, start, empty(), { State: { ...start.State, StartedAt: "second" } });
  await assert.rejects(docker.restartContainer("app"), /unconfirmed/);
  assert.equal(await docker.restartContainer("app"), true);
});
test("Docker rejects an arbitrary 200 and never falls back to localhost", async () => {
  queue.push(new Response("OK"));
  await assert.rejects(docker.startContainer("app"), /HTTP 200/);
  delete process.env.DOCKER_HOST;
  await assert.rejects(docker.startContainer("app"), /Configure/);
  assert.equal(requests.length, 1);
});
test("Docker does not repeat a command after readback failure", async () => {
  queue.push(empty(), new Error("down"));
  await assert.rejects(docker.startContainer("app"), /unavailable/);
  assert.deepEqual(requests.map(r => r.method), ["POST", "GET"]);
});
test("Kubernetes persists desired count while availability can lag", async () => {
  queue.push(scale, scale);
  assert.equal(await kube.scaleDeployment("app", "dev", 2), true);
  assert.equal(requests[0].headers["Content-Type"], "application/merge-patch+json");
  assert.equal(requests[0].url, "https://cluster.invalid/apis/apps/v1/namespaces/dev/deployments/app/scale");
  assert.deepEqual(JSON.parse(requests[0].body), { spec: { replicas: 2 } });
  assert.deepEqual(requests.map(r => r.method), ["PATCH", "GET"]);
});
test("Kubernetes verifies zero replicas", async () => {
  const zero = { spec: { replicas: 0 } };
  queue.push(zero, zero);
  assert.equal(await kube.scaleDeployment("app", "test", 0), true);
});
test("Kubernetes rejects stale state and application errors inside HTTP 200", async () => {
  queue.push(scale, { spec: { replicas: 1 } }, { kind: "Status", status: "Failure" }, new Response("<html>"));
  for (let i = 0; i < 3; i++) await assert.rejects(kube.scaleDeployment("app", "dev", 2));
});
test("Kubernetes verifies the requested rollout annotation", async () => {
  let persisted;
  queue.push(init => {
    persisted = JSON.parse(init.body);
    return Response.json(persisted);
  }, () => Response.json(persisted));
  assert.equal(await kube.restartDeployment("app"), true);
  queue.push({}, {});
  await assert.rejects(kube.restartDeployment("app"), /unconfirmed/);
});
test("Pod deletion is bound to the original UID and verifies acceptance", async () => {
  queue.push(pod, { ...pod, metadata: { uid: "original", deletionTimestamp: "now" } });
  assert.equal(await kube.deletePod("app"), true);
  assert.deepEqual(JSON.parse(requests[1].body), { preconditions: { uid: "original" } });
  queue.push(pod, { kind: "Status", status: "Success", details: { uid: "replacement" } });
  await assert.rejects(kube.deletePod("app"), /unconfirmed/);
});
test("Reject invalid targets, unsupported commands and fractional replicas locally", async () => {
  await assert.rejects(docker.startContainer("../app"));
  await assert.rejects(kube.deletePod("../app"));
  await assert.rejects(kube.scaleDeployment("app", "dev", 1.5));
  await assert.rejects(kube.scaleDeployment("app", "dev", -1));
  await assert.rejects(kube.executeKubectl("get pods"));
  assert.equal(requests.length, 0);
});
test("Failed queries do not synthesize resources or logs", async () => {
  for (const operation of [docker.listContainers, docker.listImages, docker.listNetworks, docker.listVolumes,
    () => docker.getContainerLogs("app"), () => docker.getContainerStats("app"), kube.listPods,
    kube.listNodes, kube.listDeployments, kube.listServices, () => kube.getPodLogs("app")]) {
    queue.push(new Response("down", { status: 503 }));
    await assert.rejects(operation, /503/);
  }
});
test("Connection checks inspect daemon and cluster responses", async () => {
  queue.push(new Response("OK"), { gitVersion: "v1" }, new Response("unrelated"), {});
  assert.equal(await docker.checkDockerConnection(), true);
  assert.equal(await kube.checkKubernetesConnection(), true);
  assert.equal(await docker.checkDockerConnection(), false);
  assert.equal(await kube.checkKubernetesConnection(), false);
});
