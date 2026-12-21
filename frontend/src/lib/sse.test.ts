import { afterEach, describe, expect, it, vi } from "vitest";
import { streamRun } from "./sse";

const request = { session_id: "demo", corpus_id: "c1", message: "What is RAG?" };

function response(chunks: string[]) {
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  }), { headers: { "content-type": "text/event-stream; charset=utf-8" } });
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("streamRun backend contract", () => {
  it("uses the canonical route and unwraps the backend message envelope across chunks", async () => {
    const fetch = vi.fn().mockResolvedValue(response([
      'event: message\r\ndata: {"type":"token.delta","data":{"token":"Hello "}}\r\n',
      '\r\nevent: message\r\ndata: {"type":"message.final","data":{"text":"Hello world","citations":[]}}\r\n\r\n',
      'event: message\ndata: {"type":"done","data":{}}\n\n',
    ]));
    vi.stubGlobal("fetch", fetch);
    const onEvent = vi.fn();
    await streamRun(request, onEvent);
    expect(fetch.mock.calls[0][0]).toBe("/v1/run");
    expect(onEvent).toHaveBeenCalledWith({ type: "token.delta", data: { token: "Hello " } });
    expect(onEvent).toHaveBeenCalledWith({ type: "message.final", data: { text: "Hello world", citations: [] } });
  });

  it("supports named events and a final frame without a trailing blank line", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([
      'event: message.final\ndata: {"text":"Answer","citations":[]}',
    ])));
    const onEvent = vi.fn();
    await streamRun(request, onEvent);
    expect(onEvent).toHaveBeenCalledWith({ type: "message.final", data: { text: "Answer", citations: [] } });
  });

  it("rejects a successful HTML response instead of leaving an empty answer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>Not the API</html>", {
      headers: { "content-type": "text/html" },
    })));
    await expect(streamRun(request, vi.fn())).rejects.toThrow(/event stream/i);
  });

  it("surfaces backend errors and incomplete streams", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([
      'event: message\ndata: {"type":"error","data":{"code":"PROVIDER_UNAVAILABLE","message":"Provider unavailable"}}\n\n',
    ])));
    await expect(streamRun(request, vi.fn())).rejects.toThrow("Provider unavailable");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([
      'event: message\ndata: {"type":"token.delta","data":{"token":"Partial"}}\n\n',
    ])));
    await expect(streamRun(request, vi.fn())).rejects.toThrow(/final answer/i);
  });

  it("does not swallow errors raised by a consumer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([
      'event: message.final\ndata: {"text":"Answer"}\n\n',
    ])));
    await expect(streamRun(request, () => { throw new Error("consumer failed"); })).rejects.toThrow("consumer failed");
  });
});


it("aborts a stalled request after the demo deadline", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", vi.fn((_url, options: RequestInit) => new Promise((_resolve, reject) => {
    options.signal?.addEventListener("abort", () => reject(options.signal?.reason), { once: true });
  })));
  const pending = expect(streamRun(request, vi.fn())).rejects.toThrow(/45 seconds/);
  await vi.advanceTimersByTimeAsync(45_000);
  await pending;
});
