# NexusRAG — tenant-aware RAG for Python SaaS

[![CI](https://github.com/IgnazioDS/NexusRAG/actions/workflows/ci.yml/badge.svg)](https://github.com/IgnazioDS/NexusRAG/actions/workflows/ci.yml)

**Add document Q&A to your Python app with tenant-scoped retrieval, streamed answers, and source citations.**

NexusRAG connects FastAPI, LangGraph, and PostgreSQL/pgvector. Start with a local query path you can inspect, then configure a real model provider for your application.

[Run locally](#quickstart) · [How tenant isolation works](docs/tenant-isolation.md) · [Hosted dashboard](https://nexusrag.eleventh.dev/run) · [API and operations reference](docs/platform-reference.md) · [Contribute](CONTRIBUTING.md)

## Why try it?

You are adding customer-facing document Q&A to a SaaS product and need to understand which tenant's documents a request can retrieve.

| Capability | Inspect the implementation |
| --- | --- |
| Tenant context comes from the authenticated API key | [Authentication](nexusrag/apps/api/deps.py) |
| Tenant and corpus filters apply inside the pgvector query | [Retriever](nexusrag/providers/retrieval/local_pgvector.py), [real database regression](nexusrag/tests/integration/test_retrieval_tenant_scope.py) |
| Answers stream over SSE with final source references | [Run endpoint](nexusrag/apps/api/routes/run.py), [stream regressions](nexusrag/tests/integration/test_run_sse_protocol.py) |
| Sessions, messages, and graph checkpoints persist in PostgreSQL | [Agent graph](nexusrag/agent/graph.py) |
| Production image and the documented demo run in CI | [Workflow](.github/workflows/ci.yml) |

## Quickstart

Requires Docker with Compose v2. No host Python installation, cloud account, or API key is needed for this local demo.

```bash
git clone https://github.com/IgnazioDS/NexusRAG.git
cd NexusRAG
docker compose -f compose.demo.yml up --build --wait
docker compose -f compose.demo.yml exec api python -m scripts.demo_query
```

The first command builds the API, starts isolated PostgreSQL/pgvector and Redis services, migrates the database, and seeds ten chunks with an explicit reader policy for the demo corpus. The query command provisions an expiring reader key, verifies anonymous and out-of-scope requests are rejected, sends a real HTTP request, checks the completed SSE stream and citations, then revokes the key. It never prints the key.

**The demo uses a deterministic fake model and lexical embeddings.** The answer is a fixed fixture; retrieval, authentication, streaming, and persistence use the actual backend. This demonstrates the integration path, not model answer quality or semantic search accuracy.

Expected output includes:

```text
Mode: deterministic fake model + lexical embeddings (not a model-quality benchmark).
Authentication: anonymous request rejected; ephemeral reader key accepted.
Authorization: out-of-scope corpus rejected; explicit demo-corpus policy accepted.
Answer: This is a fake response.
Source: demo://doc/...
Completed: request.accepted -> token.delta -> message.final -> done
```

The API is bound to `127.0.0.1:8000`. PostgreSQL and Redis have no published host ports. Open [local API docs](http://127.0.0.1:8000/v1/docs) to inspect the endpoint schemas.

See the [local demo guide](docs/local-demo.md) for a port override, reader-key curl requests, cleanup, and moving to a real provider.

## Request path

```mermaid
flowchart LR
    A[Python app] --> B[FastAPI: authenticate API key]
    B --> C[Resolve tenant and corpus]
    C --> D[pgvector: filter tenant and corpus]
    D --> E[LangGraph and configured model]
    E --> F[SSE tokens and final sources]
    E <--> G[(PostgreSQL session and checkpoints)]
```

Read the [tenant-isolation walkthrough](docs/tenant-isolation.md) for the concrete query, regression test, and limits of that guarantee.

## What is verified?

[CI](https://github.com/IgnazioDS/NexusRAG/actions/workflows/ci.yml) runs Python 3.11/3.12 unit and integration suites against PostgreSQL/pgvector and Redis, frontend tests/types/build, dependency audits, and the production-container demo above. Cloud-provider tests use deterministic fakes; actual cloud credentials and provider behavior need their own environment checks.

Full-project Mypy is currently advisory; the compliance/security-module check is enforced. The latest full-project check reports 477 errors in 71 files. Five moderate frontend development-tool advisories remain; the production-only dependency audit is separate. See [contribution validation](CONTRIBUTING.md) and the [workflow](.github/workflows/ci.yml) for exact scope.

Performance, availability, and compliance depend on deployment. Operational evidence tooling does not establish SOC 2 certification. Review authentication, document permissions, storage, and retention for your application before using private documents.

## Help shape the next version

Try the local query and [report the first obstacle](https://github.com/IgnazioDS/NexusRAG/issues/new?template=bug_report.yml). Include your OS, commit/version, failed command, and redacted output. For a feature request, describe the application and tenant/document behavior you need.

Useful first contributions:

- Verify the Docker quickstart on your OS and improve one confusing step.
- Add a small document fixture with an expected source and tenant-access outcome.
- Improve a concrete authentication, retrieval, or streaming failure message.

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Maintained by [Ignazio De Santis](https://github.com/IgnazioDS). If NexusRAG fits your project, a GitHub star helps other developers find it.

## Reference

- [Local demo and real-provider setup](docs/local-demo.md)
- [Tenant isolation: request, SQL boundary, and test](docs/tenant-isolation.md)
- [API, providers, authorization, SDKs, and deployment](docs/platform-reference.md)
- [Changelog](CHANGELOG.md) · [Releases](https://github.com/IgnazioDS/NexusRAG/releases)
- [MIT license](LICENSE)
