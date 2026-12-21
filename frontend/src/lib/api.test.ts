import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, fetchBootstrap } from "./api";

afterEach(() => vi.unstubAllGlobals());

describe("dashboard API routing", () => {
  it("uses the canonical versioned route and unwraps success envelopes", async () => {
    const data = { principal: { tenant_id: "public-demo", role: "reader" } };
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data })));
    vi.stubGlobal("fetch", fetch);
    expect(await fetchBootstrap()).toEqual(data);
    expect(fetch.mock.calls[0][0]).toBe("/v1/ui/bootstrap");
  });
  it("distinguishes unauthorized access from a disconnected API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Access required", { status: 401 })));
    const result = await fetchBootstrap().catch((error) => error);
    expect(result).toBeInstanceOf(ApiError);
    expect(result.status).toBe(401);
  });
});
