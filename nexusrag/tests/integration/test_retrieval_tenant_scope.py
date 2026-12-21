from __future__ import annotations

from uuid import uuid4

import pytest
from sqlalchemy import delete

from nexusrag.domain.models import Chunk, Corpus
from nexusrag.ingestion.embeddings import embed_text
from nexusrag.persistence.db import SessionLocal
from nexusrag.providers.retrieval.local_pgvector import LocalPgVectorRetriever


@pytest.mark.asyncio
async def test_local_retrieval_rejects_another_tenants_corpus() -> None:
    tenant_id = f"t-retrieval-{uuid4().hex}"
    corpus_id = f"c-retrieval-{uuid4().hex}"
    text = "Only the owning tenant can retrieve this document."
    async with SessionLocal() as session:
        session.add(
            Corpus(
                id=corpus_id,
                tenant_id=tenant_id,
                name="Tenant scope regression",
                provider_config_json={},
            )
        )
        await session.flush()
        session.add(
            Chunk(
                id=uuid4(),
                corpus_id=corpus_id,
                document_uri="test://tenant-private/document",
                chunk_index=0,
                text=text,
                embedding=embed_text(text),
                metadata_json={},
            )
        )
        await session.commit()
        try:
            retriever = LocalPgVectorRetriever(session)
            own_results = await retriever.retrieve(tenant_id, corpus_id, text, top_k=1)
            assert [item["text"] for item in own_results] == [text]
            foreign_results = await retriever.retrieve(f"other-{tenant_id}", corpus_id, text, top_k=1)
            assert foreign_results == []
        finally:
            await session.rollback()
            await session.execute(delete(Chunk).where(Chunk.corpus_id == corpus_id))
            await session.execute(delete(Corpus).where(Corpus.id == corpus_id))
            await session.commit()
