# Verifying infrastructure operations

Run the offline adapter checks with Node 22.18 or later.

```sh
node --test scripts/infra-operations.test.mjs
```

With the application dependencies installed, run the router contracts with
`pnpm test`. The scaling tests mock both the database and cluster and cover partial failures after a verified change. Run `pnpm check` and `pnpm build` to validate the application.

## Runtime behaviour

- Docker and Kubernetes changes, scaling rules, execution and endpoint probes require an administrator. The Docker adapter expects an explicitly configured HTTP(S) `DOCKER_HOST`. A socket path by itself is unsupported. Use a protected endpoint. Do not expose the daemon publicly.
- A Docker operation needs an empty HTTP 204 and a matching inspection. Restart also checks the previous start time. If the second read fails, inspect the container before attempting another write.
- Kubernetes uses `KUBERNETES_API_SERVER` and `KUBERNETES_TOKEN`. Scaling verifies the desired replica count. Restart verifies the rollout annotation. Deletion confirms acceptance for the original pod UID. None of these guarantees readiness or final removal. Check rollout or deletion independently.
- UI inventory is read-only on the Kubernetes page. YAML generation remains local. The generic kubectl and approval executors are unavailable. A pending action cannot become completed merely because an approval was requested.
- The settings page probes the configured server endpoints. Its configuration forms are previews. Sample cards on the overview are labelled. The inventory API has no utilization stream. The WebSocket collector skips missing samples instead of inventing or persisting values.
- Self-Healing rules are in-memory drafts. Only administrators can edit them. No executor is connected. Trigger, approval and rollback return `NOT_IMPLEMENTED` to admins, with no timer, artificial history or simulated success. Success rate and average confidence remain unavailable without data.
- For scaling, `success: false` together with `desiredReplicasVerified: true` means Kubernetes already confirmed the requested count and an accounting update failed. Inspect the resource, history, and cooldown before another change.

## Release check

Build a fresh server and frontend from source. The historical tracked dist directory predates this fix. Exercise both approved operations and denied requests against disposable resources in staging only. Existing history is unchanged.
