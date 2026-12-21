# Contributing to NexusRAG

NexusRAG focuses on tenant-aware document Q&A for Python applications. Useful contributions make a first query easier, improve source evidence, or strengthen a testable tenant/document access boundary.

## Report an onboarding problem

Start with the [local demo](docs/local-demo.md); its documented query runs in the production-container CI job without cloud credentials.

Open an [issue](https://github.com/IgnazioDS/NexusRAG/issues/new/choose) with your setup, the step that failed, expected behavior, and redacted logs. Include the commit and Python/Node versions. Keep API keys, tenant documents, and other private data out of reports.

## Work on a change

1. Describe a substantial behavior or dependency change in an issue before implementing it.
2. Branch from `main` and keep the change focused.
3. Add a regression for changed behavior, and state what you tested.
4. Open a PR with the user-visible result, validation, and deployment limits.

## Backend validation

Use Python 3.11 or 3.12 and an isolated PostgreSQL instance with pgvector plus Redis. The [CI workflow](.github/workflows/ci.yml) contains the test environment settings and migration sequence.

```bash
python -m pip install -e ".[dev,agent]"
alembic upgrade head
pytest nexusrag/tests/unit/ -q
pytest nexusrag/tests/integration/ -q
ruff check nexusrag/ scripts/
```

The fake provider is for deterministic protocol tests. Validate real model responses separately with an explicitly configured provider; do not describe fixture results as retrieval-quality or model-performance benchmarks.

## Dashboard validation

Use Node 22.12 or newer.

```bash
cd frontend
npm ci --ignore-scripts
npm test
npm run type-check
npm run build
npm audit --omit=dev --audit-level=high
```

The stream client must accept the backend's `event: message` envelopes, preserve source citations, and show useful errors for unavailable, unauthorized, malformed, or incomplete responses.

## Good places to help

- Reproduce the quickstart on a clean machine and report the first confusing step.
- Add a small document fixture with an expected source and tenant-access outcome.
- Improve a failure message with a concrete next action.
- Add evidence for a cloud adapter using your own disposable test resources.

The [tenant-isolation walkthrough](docs/tenant-isolation.md) traces one useful contribution area from authenticated request to database query and regression.

Review deployment-specific authorization, retention, cost, and provider settings before using private documents. Compliance evidence tooling does not establish an independent certification.
