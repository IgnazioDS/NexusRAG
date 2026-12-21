"""Seed disposable demo data and its explicit, narrowly scoped read policy."""

from __future__ import annotations

import asyncio

from nexusrag.core.config import get_settings
from nexusrag.domain.models import AuthorizationPolicy
from nexusrag.persistence.db import SessionLocal, engine
from scripts.seed_demo import DEMO_CORPUS_ID, DEMO_TENANT_ID, seed_demo


async def seed_local_demo() -> None:
    settings = get_settings()
    if settings.llm_provider != "fake" or settings.embedding_provider != "fake":
        raise RuntimeError("The local-demo seed requires both providers set to fake.")
    await seed_demo()
    async with SessionLocal() as session:
        policy_id = "local-demo-t1-c1-reader-run"
        if await session.get(AuthorizationPolicy, policy_id) is None:
            session.add(
                AuthorizationPolicy(
                    id=policy_id,
                    tenant_id=DEMO_TENANT_ID,
                    name="Local demo reader may query the demo corpus",
                    effect="allow",
                    resource_type="corpus",
                    action="run",
                    condition_json={
                        "all": [
                            {"eq": [{"var": "principal.tenant_id"}, DEMO_TENANT_ID]},
                            {"eq": [{"var": "principal.role"}, "reader"]},
                            {"eq": [{"var": "resource.id"}, DEMO_CORPUS_ID]},
                        ]
                    },
                    priority=10,
                    enabled=True,
                    created_by="seed_local_demo",
                )
            )
            await session.commit()
    print("Demo access: tenant t1 readers may run queries only against corpus c1.")


async def main() -> None:
    try:
        await seed_local_demo()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
