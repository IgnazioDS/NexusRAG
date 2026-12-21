# Run the local query path

[Overview](../README.md) · [Tenant isolation](tenant-isolation.md) · [Full reference](platform-reference.md)

## Start

Install Docker with Compose v2, then run:

```bash
git clone https://github.com/IgnazioDS/NexusRAG.git
cd NexusRAG
docker compose -f compose.demo.yml up --build --wait
docker compose -f compose.demo.yml exec api python -m scripts.demo_query
```

The standalone [demo compose file](../compose.demo.yml) does not load `.env` or use the broader worker stack in `docker-compose.yml`. Its named project and volume are separate from that stack. It binds the API to loopback and keeps PostgreSQL and Redis inside the Docker network.

Startup runs the Alembic migrations and seeds corpus `c1` for tenant `t1`. Its explicit allow policy permits only tenant `t1` readers to run queries against corpus `c1`; ABAC and default deny remain enabled. Repeated starts preserve the demo volume and do not duplicate seeded chunks or the policy. The query helper creates an expiring reader key, checks that anonymous requests return 401 and an out-of-scope corpus returns 403, checks the real authenticated HTTP/SSE response for final text and source citations, and revokes its key in a `finally` block. Raw keys are never printed by that helper.

The model always emits a fixed fake answer. Embeddings use the deterministic lexical provider. Authentication, PostgreSQL/pgvector retrieval, SSE delivery, and session/checkpoint writes run through the backend. Do not use this fixture to assess generated answer quality, semantic retrieval accuracy, or production performance.

## Port already in use

Only the published host port changes; commands inside the API container continue to use port 8000:

```bash
NEXUSRAG_DEMO_PORT=8010 docker compose -f compose.demo.yml up --build --wait
docker compose -f compose.demo.yml exec api python -m scripts.demo_query
```

The API schema is available at `http://127.0.0.1:8010/v1/docs` in this example. Keep the port override consistent for later Compose commands that recreate containers.

## Make your own request

To inspect raw SSE events, create a reader key for the disposable demo tenant:

```bash
docker compose -f compose.demo.yml exec api python scripts/create_api_key.py \
  --tenant t1 --role reader --name local-demo --expires-in-days 1
```

Copy the printed key into `API_KEY` in your own shell, then send:

```bash
curl --no-buffer --fail-with-body \
  -H "Authorization: Bearer $API_KEY" \
  -H 'Content-Type: application/json' \
  http://127.0.0.1:8000/v1/run \
  -d '{"session_id":"my-demo-session","corpus_id":"c1","message":"How are sessions stored?","top_k":3,"audio":false}'
```

Each `event: message` frame contains JSON with a `type`, `data`, and sequence metadata. Expect `request.accepted`, `token.delta`, `message.final` with citations, and `done`. An SSE `error` is a query failure even if the HTTP status was 200. Never paste the key into an issue.

## Stop or reset

Stop containers while preserving the local demo data:

```bash
docker compose -f compose.demo.yml down
```

To delete the disposable demo database as well:

```bash
docker compose -f compose.demo.yml down --volumes
```

If startup fails, inspect the bounded logs and remove private information before opening a [bug report](https://github.com/IgnazioDS/NexusRAG/issues/new?template=bug_report.yml):

```bash
docker compose -f compose.demo.yml logs --tail 100 api postgres
```

## Configure a real model

The demo file intentionally fixes both providers to `fake`; editing `.env` does not change it. For application development, follow the [full setup and authentication reference](platform-reference.md#quickstart), configure explicit secrets, and install the optional provider SDKs you use. For Vertex, the Python install includes the `vertex` extra:

```bash
python -m pip install -e ".[agent,vertex]"
```

Configure `LLM_PROVIDER=vertex`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, model access, and application-default credentials. Embeddings are configured separately with `EMBEDDING_PROVIDER`; changing embedding provider requires re-embedding documents consistently. Review the [deployment checklist](platform-reference.md#production-deployment-checklist). The minimal demo settings are for disposable local data.
