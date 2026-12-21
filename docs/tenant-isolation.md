# Tenant isolation in the retrieval path

[Overview](../README.md) · [Run the local demo](local-demo.md)

When a SaaS application asks a question about a customer corpus, the retrieval call needs both a corpus and the authenticated tenant. NexusRAG applies that context at two boundaries.

## From API key to retrieval

1. [API authentication](../nexusrag/apps/api/deps.py) resolves the principal from the bearer key. The run request supplies a corpus identifier; it does not choose the principal's tenant.
2. The [run endpoint](../nexusrag/apps/api/routes/run.py) binds session persistence to that tenant. The [retrieval router](../nexusrag/providers/retrieval/router.py) checks corpus ownership before selecting a provider.
3. The [local pgvector adapter](../nexusrag/providers/retrieval/local_pgvector.py) also includes the corpus's tenant in its SQLAlchemy query. Direct adapter calls therefore retain this tenant constraint.

The relevant query is:

```python
select(Chunk, distance_expr.label("distance")) \
    .join(Corpus, Chunk.corpus_id == Corpus.id) \
    .where(Chunk.corpus_id == corpus_id, Corpus.tenant_id == tenant_id) \
    .order_by(distance_expr.asc(), Chunk.id.asc()) \
    .limit(top_k)
```

Both identifiers are bound parameters in the ORM query. A corpus identifier alone is insufficient to retrieve its chunks. This protects the application query path; it is not PostgreSQL row-level security or a replacement for database access controls.

## The regression that checks it

The [database integration regression](../nexusrag/tests/integration/test_retrieval_tenant_scope.py) creates a uniquely named corpus owned by one tenant and embeds a document chunk into PostgreSQL/pgvector. It then invokes the actual adapter twice:

- The owner and corpus identifiers return the seeded text.
- A different tenant with that same corpus identifier returns an empty result.

The test cleans up its own rows. [CI](../.github/workflows/ci.yml) migrates a real database and runs this regression as part of the enforced integration suite on Python 3.11 and 3.12.

For a configured development environment, run only that regression with:

```bash
pytest nexusrag/tests/integration/test_retrieval_tenant_scope.py -q
```

## What this test does not establish

This regression checks the local adapter's tenant/corpus boundary. Document ACL and ABAC decisions have their own [integration tests](../nexusrag/tests/integration/test_authz_abac.py) and [operating guidance](platform-reference.md#authorization-model-rbac--abac--document-acl). It does not prove every permission combination or cloud provider behavior. Bedrock and Vertex deployments need validation against their configured provider resources and credentials.

If your application needs a particular document-permission outcome, contribute a small fixture containing the principal, document, expected access decision, and expected source. That makes the requirement reproducible for maintainers and future changes.
