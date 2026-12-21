"""Exercise the local demo's authenticated HTTP/SSE path without exposing a key."""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import httpx
from sqlalchemy import update

from nexusrag.core.config import get_settings
from nexusrag.domain.models import ApiKey, Corpus, User
from nexusrag.persistence.db import SessionLocal, engine
from nexusrag.services.audit import record_event
from nexusrag.services.auth.api_keys import generate_api_key
from scripts.seed_demo import DEMO_CORPUS_ID, DEMO_TENANT_ID


@asynccontextmanager
async def post_with_retry(
    client: httpx.AsyncClient, payload: dict, headers: dict[str, str] | None = None
) -> AsyncIterator[httpx.Response]:
    # Free-plan rate limits apply to denied controls too. Respect the server's
    # Retry-After rather than disabling rate limiting to make the demo pass.
    for attempt in range(4):
        async with client.stream("POST", "/v1/run", json=payload, headers=headers) as response:
            if response.status_code != 429 or attempt == 3:
                yield response
                return
            delay = min(5.0, max(0.1, float(response.headers.get("Retry-After", "1"))))
        await asyncio.sleep(delay)


async def run_demo_query() -> None:
    settings = get_settings()
    if settings.llm_provider != "fake" or settings.embedding_provider != "fake":
        raise RuntimeError("Run this command in compose.demo.yml with both providers set to fake.")
    if not settings.auth_enabled or settings.auth_dev_bypass:
        raise RuntimeError("The demo requires API-key authentication without the development bypass.")
    if not settings.authz_abac_enabled or not settings.authz_default_deny:
        raise RuntimeError("The demo requires ABAC with default-deny authorization.")

    key_id, raw_key, prefix, key_hash = generate_api_key()
    user_id = uuid4().hex
    async with SessionLocal() as session:
        corpus = await session.get(Corpus, DEMO_CORPUS_ID)
        if corpus is None or corpus.tenant_id != DEMO_TENANT_ID:
            raise RuntimeError("Demo corpus is missing; start compose.demo.yml before this command.")
        session.add(User(id=user_id, tenant_id=DEMO_TENANT_ID, role="reader", is_active=True))
        await session.flush()
        session.add(
            ApiKey(
                id=key_id,
                user_id=user_id,
                tenant_id=DEMO_TENANT_ID,
                key_prefix=prefix,
                key_hash=key_hash,
                name="ephemeral-local-demo",
                expires_at=datetime.now(timezone.utc) + timedelta(minutes=5),
            )
        )
        await record_event(
            session=session,
            tenant_id=DEMO_TENANT_ID,
            actor_type="system",
            actor_id="demo_query",
            actor_role="reader",
            event_type="auth.api_key.created",
            outcome="success",
            resource_type="api_key",
            resource_id=key_id,
            metadata={"purpose": "local-demo", "expires_in_minutes": 5},
            commit=True,
            best_effort=False,
        )

    try:
        payload = {
            "session_id": f"demo-{uuid4().hex}",
            "corpus_id": DEMO_CORPUS_ID,
            "message": "How does NexusRAG store sessions and retrieve documents?",
            "top_k": 3,
            "audio": False,
        }
        events: list[dict] = []
        async with httpx.AsyncClient(base_url="http://127.0.0.1:8000", timeout=30, trust_env=False) as client:
            async with post_with_retry(client, payload) as denied:
                if denied.status_code != 401:
                    raise RuntimeError(f"Expected unauthenticated HTTP 401, received {denied.status_code}.")
            async with post_with_retry(
                client,
                {**payload, "corpus_id": f"outside-demo-{uuid4().hex}"},
                {"Authorization": f"Bearer {raw_key}"},
            ) as outside_scope:
                if outside_scope.status_code != 403:
                    raise RuntimeError(f"Expected out-of-scope HTTP 403, received {outside_scope.status_code}.")
            async with post_with_retry(client, payload, {"Authorization": f"Bearer {raw_key}"}) as response:
                if response.is_error:
                    await response.aread()
                    code = response.json().get("error", {}).get("code", "unknown")
                    raise RuntimeError(f"Demo query returned HTTP {response.status_code}: {code}")
                response.raise_for_status()
                if "text/event-stream" not in response.headers.get("content-type", ""):
                    raise RuntimeError("Expected an SSE response.")
                async for line in response.aiter_lines():
                    if not line.startswith("data:"):
                        continue
                    event = json.loads(line.removeprefix("data:").strip())
                    if event.get("type") == "error":
                        raise RuntimeError(f"Demo query failed: {event['data'].get('code', 'unknown')}")
                    if event.get("type"):
                        events.append(event)

        types = [event["type"] for event in events]
        if not types or types[0] != "request.accepted" or types[-1] != "done":
            raise RuntimeError("The query did not complete its accepted-to-done SSE sequence.")
        if "token.delta" not in types:
            raise RuntimeError("Expected streamed token deltas before the final answer.")
        final = next((event["data"] for event in events if event["type"] == "message.final"), None)
        if not final or not final.get("text") or not final.get("citations"):
            raise RuntimeError("Expected a final answer with sources from the seeded pgvector corpus.")
        print("Mode: deterministic fake model + lexical embeddings (not a model-quality benchmark).")
        print("Authentication: anonymous request rejected; ephemeral reader key accepted.")
        print("Authorization: out-of-scope corpus rejected; explicit demo-corpus policy accepted.")
        print(f"Answer: {final['text']}")
        for citation in final["citations"]:
            print(f"Source: {citation['source']}")
        print("Completed: request.accepted -> token.delta -> message.final -> done")
    finally:
        async with SessionLocal() as session:
            await session.execute(
                update(ApiKey).where(ApiKey.id == key_id).values(revoked_at=datetime.now(timezone.utc))
            )
            await session.commit()


async def main() -> None:
    try:
        await run_demo_query()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
