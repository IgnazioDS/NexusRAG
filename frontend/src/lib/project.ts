/**
 * Project metadata for NexusRAG — sourced from the repo README, CHANGELOG,
 * and feature matrix. Hardcoded as a TS module so it ships in the static
 * bundle without runtime file-system access.
 *
 * Unlike the Tier-B showcase repos, NexusRAG is a Tier-A live system. Stage
 * reflects production status; "shipped" lists what is *already running*, not
 * what is planned.
 */

export interface ProjectSpec {
  slug: string;
  name: string;
  category: string;
  track: string;
  /** "Ready to build" | "In development" | "In production" | … */
  stage: string;
  summary: string;
  problem: string;
  users: string;
  stack: string[];
  why_now: string;
  /** Production capabilities currently shipping. */
  shipped: string[];
  github_url: string;
  /** Slug returned by the system's `/api/stats` endpoint. */
  system_slug: string;
  /** Parent brand — the Eleventh Solutions site. */
  eleventh_url: string;
  /** Canonical live deploy on the eleventh.dev zone. */
  live_url: string;
  /** The full six-system fleet index on eleventh.dev. */
  fleet_url: string;
  /** Builder attribution shown in the sidebar. */
  builder: string;
}

export const PROJECT: ProjectSpec = {
  slug: "nexusrag",
  name: "NexusRAG",
  category: "Document Q&A",
  track: "Python / SaaS",
  stage: "Public demo",
  summary:
    "Tenant-aware document Q&A for Python apps. Stream answers with source evidence, PostgreSQL retrieval, and access controls.",
  problem:
    "A customer-facing assistant needs to retrieve the documents its user is allowed to see. NexusRAG brings retrieval, tenant context, and document permissions into an inspectable Python backend.",
  users:
    "Python developers adding document Q&A to multi-tenant SaaS products.",
  stack: [
    "FastAPI",
    "PostgreSQL + pgvector",
    "LangGraph",
    "Redis",
    "ARQ workers",
    "Next.js",
    "Vercel",
    "AWS Bedrock KB",
    "GCP Vertex AI Search",
  ],
  why_now:
    "Start with the streaming API and local pgvector retrieval. Inspect the authorization tests, then configure the cloud adapters and operational controls your deployment needs.",
  shipped: [
    "Streaming LangGraph agent at /v1/run with SSE",
    "Multi-cloud retrieval routing (pgvector / Bedrock KB / Vertex)",
    "RBAC + ABAC + document-level ACLs with default-deny posture",
    "Enterprise SSO (OIDC) and SCIM 2.0 provisioning",
    "Envelope encryption (AES-256-GCM), KMS key rotation, encrypted backups",
    "Cost governance, SLA engine, circuit breakers, per-feature kill switches",
    "Tamper-evident audit log + SOC 2 compliance evidence automation",
    "Tier-A telemetry — workload counters, p50/p95 latency, uptime",
  ],
  github_url: "https://github.com/IgnazioDS/NexusRAG",
  system_slug: "nexusrag",
  eleventh_url: "https://eleventh.dev",
  live_url: "https://nexusrag.eleventh.dev",
  fleet_url: "https://eleventh.dev/work",
  builder: "Eleventh Solutions",
};
