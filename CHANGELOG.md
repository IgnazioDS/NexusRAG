# Changelog

All notable changes to this project will be documented in this file.

## Unreleased

## 2.9.5 - 2026-12-21

- Added a standalone, loopback-only local demo with pgvector/Redis, migrations, seeded documents, and an authenticated HTTP/SSE query helper that uses and revokes an expiring reader key without displaying it.
- Exercise the documented demo against the production image in CI, including anonymous-request rejection, completed query delivery, and source citations.
- Enforced tenant filtering inside the local pgvector query and added a real-database tenant-isolation regression.
- Repaired async database and agent-runtime installation, included the agent extra in production images, and made integration tests a required CI gate.
- Fixed browser API routing and SSE envelope/frame handling, with transport and error regressions; added dashboard tests, type/build checks, and production dependency auditing to CI.
- Replaced the oversized entry-point README with a focused quickstart and source/test links; preserved the detailed API/operations reference and added a tenant-boundary walkthrough.
- Added MIT license text matching package metadata, contribution guidance, and a redacted bug-report form; reduced Docker build context.

- Hardened Notification Receiver Contract to v1.0 with typed header parsing, canonical signature helpers, timestamp skew support, and reusable sqlite dedupe primitives.
- Upgraded reference `notify_receiver` service with strict verification paths, structured logs, and `/stats` + `/ops` operational aggregates.
- Added compatibility profile fixtures and deterministic tests for signature modes, strict header edge cases, concurrency-safe dedupe, and compose-path sender↔receiver delivery validation.
- Added receiver operator targets (`make receiver-up`, `make receiver-stats`) and refreshed receiver contract documentation.

## 2.9.4 - 2026-02-18

- Added receiver contract helpers for signature parsing/verification, payload hashing, and dedupe primitives.
- Added a compose-ready reference webhook receiver (`notify_receiver`) with signature enforcement, deterministic fail modes, dedupe persistence, and receipt inspection endpoints.
- Added deterministic sender↔receiver E2E notification tests covering happy path, retries, signature rejection, max-age expiration DLQ, and DLQ replay with new notification ids.
- Added `make notify-e2e` plus receiver contract runbook and README guidance for local validation workflows.

## 2.9.3 - 2026-02-18

- Added notification delivery contract hardening with deterministic webhook headers, optional HMAC signatures, and attempt-level `payload_sha256` persistence.
- Added destination secret/header support with encrypted secret storage, redacted admin responses, and destination lifecycle audit events.
- Tightened notification job state transitions (`queued/retrying -> delivering -> delivered|retrying|dlq`) with CAS claims, max-age expiry to DLQ, and explicit claim/delivery/retry/DLQ audit events.
- Added admin notification attempts endpoint, `retry-now` job control, and expanded ops visibility (`/v1/ops/operability`, `/v1/ops/notifications`) including 15m attempt/failure aggregates.
- Added deterministic tests for signature behavior, state-machine transitions, max-age DLQ handling, concurrency-safe claiming, and tenant-scoped admin access.

## 2.9.2 - 2026-02-18

- Added tenant-scoped notification routing policies (`notification_routes`) with deterministic matching across `event_type`, `severity`, `source`, and `category`.
- Added notification DLQ persistence (`notification_dead_letters`), terminal `dead_lettered` job handling, and admin replay APIs.
- Added `kill.notifications` rollout kill switch to pause notification enqueue/retry flows during delivery storms.
- Added admin DLQ inspection endpoints and route CRUD coverage with tenant-scoping tests.
- Updated operability docs with route matching, destination ordering, and DLQ replay workflows.

## 2.9.1 - 2026-02-18

- Enforced keyring required-only mode with explicit `KEYRING_MASTER_KEY_REQUIRED` behavior and deterministic `KEYRING_NOT_CONFIGURED` / `KEYRING_DISABLED` failures.
- Enforced inactive API key denial (`AUTH_INACTIVE_KEY`) in the auth path, added explicit revoked/expired codes, and enabled admin reactivation to reset activity anchors.
- Normalized compliance snapshot schema with canonical `captured_at`, `results_json`, and persisted `artifact_paths_json` bundle metadata.
- Added backward-compatible compliance snapshot response handling for legacy rows and artifact persistence on bundle generation.

## 2.9.0 - 2026-02-18

- Added admin API key lifecycle management endpoints (`/v1/admin/api-keys`) with expiration/reactivation/revocation controls and deterministic inactivity reporting.
- Added keyring contract endpoints (`/v1/admin/keyring`) with expanded purpose support and activation lifecycle metadata.
- Added compliance snapshot contract aliases (`POST /v1/admin/compliance/snapshots`, `GET /v1/admin/compliance/snapshots/{id}/download`) and persisted evidence bundles under `var/evidence`.
- Added bundle evidence coverage for latest perf report summary and 24h audit-derived ops metrics summary.
- Added governance retention-proof APIs (`POST /v1/admin/governance/retention/run?task=prune_all`, `GET /v1/admin/governance/retention/status`).
- Added security tooling aliases (`make lint`, `make typecheck`, `make secrets-scan`, `make sca`) and updated runbooks for key rotation/evidence/retention proof operations.

## 2.8.2 - 2026-02-18

- Added tenant-scoped notification destination routing APIs with global fallback support.
- Moved notification delivery to an ARQ-backed worker while preserving `notification_jobs`/`notification_attempts` as durable source of truth.
- Added publish reliability tooling (`scripts/git_network_diag.sh`) and GitHub push troubleshooting runbook.
- Hardened forced control writes with a short-lived writer lease plus region-role enforcement.

## 2.8.1 - 2026-02-18

- Added background operability evaluator worker with distributed locking and heartbeat reporting.
- Added durable notification jobs/attempts with retry backoff, dedupe windows, and admin queue endpoints.
- Added versioned forced-control flags with TTL and region-role enforcement safeguards.
- Added `/v1/ops/operability` summary endpoint and compose worker services for evaluator/delivery loops.

## 2.8.0 - 2026-02-18

- Added alert rules registry and deterministic alert evaluation APIs (`/v1/admin/alerts/*`).
- Added incident automation lifecycle APIs with timeline support (`/v1/admin/incidents/*`).
- Added operator action endpoints with idempotency and persisted action records (`/v1/admin/ops/actions/*`).
- Added deploy preflight and GA checklist automation (`make preflight`, `make ga-checklist`).

## 2.7.0 - 2026-02-18

- Added compliance control catalog snapshots and in-memory evidence bundle exports with redacted config payloads.
- Added API key lifecycle hardening (optional expiration, expiry enforcement, inactive reporting, rotation helper script).
- Added platform keyring lifecycle APIs (`/v1/admin/keys`) with encrypted-at-rest key material and auditable rotate/retire flow.
- Added unified retention proofing with `prune_retention_all`, persisted `retention_runs`, and `/v1/admin/retention/status`.
- Added deterministic security gate targets (`make security-audit`, `make security-lint`, `make security-secrets-scan`) and compliance snapshot CLI.

## 2.6.0 - 2026-02-17

- Added reproducible load/soak harness, deterministic perf scenarios, and CI perf gates.
- Added capacity model tooling and sizing guidance for standard/pro/enterprise tiers.
- Added noisy-neighbor fairness checks and perf report artifacts.
- Tuned runtime performance defaults, DB pooling controls, and detailed timing instrumentation.

## 2.5.0 - 2026-02-17

- Added SLA policy engine with tenant assignments and incident tracking.
- Added runtime SLA enforcement for `/v1/run` and ingestion paths (warn/degrade/shed).
- Added adaptive autoscaling profiles/actions and admin SLA APIs.

## 2.4.0 - 2026-02-17

- Added cost metering and pricing catalog.
- Added tenant budgets with warn/block/degrade guardrails.
- Added admin/self-serve spend analytics and chargeback reports.

## 2.3.0 - 2026-02-16

- Added quality datasets/runs/results and metrics trends.
- Added runtime quality guardrails and SSE quality events.
- Added release gate enforcement and override workflow.

## 2.2.0 - 2026-02-15

- Added ABAC policy engine and document-level ACLs.
- Added admin policy/permission APIs with simulation.
- Added tenant guard/RLS posture checks and tests.

## 2.1.0 - 2026-02-15

- Added enterprise identity models for IdPs, tenant users, SCIM provisioning, and SSO sessions.
- Added OIDC SSO flow with PKCE, state/nonce replay protection, and JIT provisioning support.
- Added SCIM 2.0 provisioning endpoints with token-based auth and audit events.
- Added identity admin APIs for provider, token, and tenant user management.
- Added entitlements, configuration, tests, and runbooks for enterprise identity.

## 2.0.0 - 2026-02-15

- Added SOC 2 control catalog with continuous evaluation engine.
- Added evidence bundle generation/signing/verification and compliance admin APIs.
- Added compliance ops posture endpoint, scheduling tasks, and retention pruning.
- Added SOC 2 runbooks and compliance tests.

## 1.9.0 - 2026-02-15

- Added tenant key registry and encrypted blob store for sensitive artifacts.
- Added envelope encryption with pluggable KMS providers and crypto error contracts.
- Added key rotation APIs with resumable re-encryption jobs and telemetry.
- Added crypto posture to governance status plus crypto runbooks and tests.

## 1.8.0 - 2026-02-14

- Added governance data model for retention policies, legal holds, DSAR requests, and policy rules.
- Added policy-as-code engine with deterministic rule evaluation and destructive action enforcement.
- Added retention pipeline execution/reporting with legal hold supersession and anonymize/hard-delete modes.
- Added DSAR APIs for export/delete/anonymize with artifact generation and auditable lifecycle states.
- Added governance ops status/evidence endpoints plus governance runbooks and tests.

## 1.7.0 - 2026-02-14

- Added region status and failover control plane tables/endpoints.
- Added readiness arbitration with blockers, split-brain detection, and recommendations.
- Added token-gated promotion/rollback flows with cooldown and concurrency guards.
- Added write-freeze enforcement for mutation and run paths during failover/degraded states.
- Added failover telemetry, audit events, and operator runbooks.

## 1.6.0 - 2026-02-10

- Added DR backup/restore tooling with signed manifests.
- Added DR readiness/backups/restore-drill ops endpoints.
- Added backup retention pruning and drill reporting.
- Added DR runbooks and tests.

## 1.5.0 - 2026-02-09

- Added reliability controls: retries, circuit breakers, bulkheads.
- Added `/v1/ops/slo` with availability, latency, and error budget indicators.
- Added rollout kill switches and canary controls.
- Added maintenance tasks and runbooks for incident response and rollouts.

## 1.4.0 - 2026-02-09

- Added `/v1/ui` BFF endpoints for bootstrap, dashboard, documents, activity, and actions.
- Added standardized cursor/filter/sort query contracts for UI lists.
- Added optimistic UI action contract and persisted UI action records.
- Added SSE sequence + heartbeat protocol and reconnect semantics for `/v1/run`.
- Added frontend TypeScript integration SDK with helpers and examples.

## 1.3.0 - 2026-02-09

- Added `/v1` versioned API routes with legacy deprecation headers.
- Standardized success/error envelopes for versioned JSON endpoints.
- Added idempotency-key support for write endpoints with conflict detection.
- Improved OpenAPI schemas and examples plus generated SDK scaffolding.
- Added contract tests for envelopes, idempotency, and compatibility headers.

## 1.2.0 - 2026-02-09

- Added tenant self-serve API key lifecycle endpoints.
- Added usage summary and timeseries endpoints for tenant dashboards.
- Added plan visibility and upgrade request workflow.
- Added billing webhook test endpoint (feature-gated).
- Added audit events for self-serve operations.

## 1.1.0 - 2026-02-09

- Added tenant plan assignments and feature entitlements.
- Added server-side feature gating for retrieval providers, TTS, ops/audit, and corpora patching.
- Added admin APIs for plan assignment and overrides.
- Added entitlement tests and documentation.

## 1.0.0 - 2026-02-07

- Added tenant quotas with daily/monthly limits and soft/hard cap modes.
- Added quota response headers and 402 QUOTA_EXCEEDED contract.
- Added admin quota management and usage summary endpoints.
- Added billing webhook hooks for quota events (best-effort).

## 0.9.0 - 2026-02-07

- Added Redis-backed token-bucket rate limiting.
- Added per-key and per-tenant dual enforcement with route-class policies.
- Added stable 429 schema with retry hints and throttling headers.
- Added audit events for throttling and degraded mode.

## 0.8.0 - 2026-02-07

- Added audit_events table and central audit service.
- Added auth/security and data mutation event logging across the API.
- Added admin-only audit query endpoints with tenant scoping.
- Implemented metadata redaction policy for sensitive fields.

## 0.7.0 - 2026-02-07

- Added API key authentication with hashed key storage.
- Added RBAC roles and tenant binding from authenticated principals.
- Protected run, documents, corpora, and ops endpoints by role.
- Added API key management scripts for create/revoke workflows.
- Added auth/RBAC integration tests and tenant isolation coverage.

## 0.6.1 - 2026-02-07

- Added ops health and ingestion visibility endpoints.
- Added worker heartbeat reporting and queue depth status.
- Added ingestion metrics endpoint for dashboards/alerts.

## 0.6.0 - 2026-02-06

- Added Redis-backed async ingestion worker with ARQ.
- Added enqueue-based API semantics returning 202 Accepted.
- Added document status tracking with failure reasons and timestamps.
- Added worker service to docker-compose for ingestion processing.
- Added integration tests for queued/succeeded/failed lifecycle flows.

## 0.5.0 - 2026-02-06

- Added document lifecycle endpoints (delete, reindex, raw text ingest).
- Added document lifecycle metadata (ingest source, reindex timestamp, storage path).
- Added integration tests for idempotent text ingest, delete, and reindex flows.

## 0.4.0 - 2026-02-02

- Added document ingestion API (upload/status/list) with tenant scoping.
- Added deterministic chunking, embedding, and pgvector storage for ingested documents.
- Added integration tests covering upload → ingest → retrieval.

## 0.3.0 - 2026-02-02

- Added optional TTS with audio.ready SSE events and local /audio serving route.
- Added fake TTS and fake LLM paths for deterministic, no-cloud tests.
- Documented TTS configuration and audio event behavior.

## 0.2.2 - 2026-02-02

- Added provider_smoke script to validate retrieval routing without LLM calls.
- Documented cloud retrieval credentials and troubleshooting guidance.
- Added smoke-script unit tests for error mapping.

## 0.2.1 - 2026-02-02

- Added corpora list/get/patch endpoints with tenant scoping.
- Reused retrieval config validation across API and router.
- Added integration tests for corpora management API.

## 0.2.0 - 2026-02-02

- Added multi-cloud retrieval routing per corpus config.
- Added Bedrock KB and Vertex retrieval adapters (mock-tested).
- Seed demo corpus configured for router defaults.

## 0.1.8 - 2026-02-01

- Made test suite runnable in docker; added pytest dev deps.
- Stabilized integration tests for SSE and persistence without external services.
- Improved unit coverage for embeddings, retrieval, and Vertex provider config.

## 0.1.7 - 2026-02-01

- Improved Vertex Gemini config/auth error mapping.
- Added timeout and cancellation handling for streaming.
- Ensured progressive token streaming with minimal buffering.
- Expanded tests for missing-config provider path.

## 0.1.6 - 2026-02-01

- Enforced pgvector extension via migration for consistent environments.
- Corrected cosine retrieval with similarity scoring and deterministic ordering.
- Added embedding dimension invariants and controlled retrieval errors.
- Expanded tests for embeddings and retrieval invariants.

## 0.1.5 - 2026-02-01

- Hardened DB session lifecycle and explicit transaction boundaries for `/run`.
- Race-safe session upsert with tenant mismatch handling.
- Improved DB error mapping and persistence boundary tests.

## 0.1.4 - 2026-02-01

- Hardened SSE framing and headers.
- Added request_id tracing to all SSE events.
- Improved graceful error and disconnect handling.
- Expanded SSE integration tests.

## 0.1.3 - 2026-02-01

- Added deterministic seed script for demo corpus and chunks.
- Updated README seeding instructions and sanity check.

## 0.1.2 - 2026-02-01

- Add validation checklist commands and clarify release process language.
- Remove obsolete docker compose version field to avoid warnings.

## 0.1.1 - 2026-02-01

- Add release scaffolding, changelog, and documented release process.
