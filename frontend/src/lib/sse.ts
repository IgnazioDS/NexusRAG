// SSE stream parser for /v1/run.
// Uses fetch + ReadableStream instead of EventSource so we can set
// the Authorization header (EventSource API doesn't support custom headers).

export interface Citation {
  document_uri?: string;
  source?: string;
  chunk_id?: string;
  score?: number;
}

export type SseEvent =
  | { type: "request.accepted"; data: { request_id: string; session_id: string } }
  | { type: "token.delta"; data: { token: string; seq: number } }
  | { type: "message.final"; data: { text: string; seq?: number; citations?: Citation[] } }
  | { type: "audio.ready"; data: { audio_url: string; audio_id: string } }
  | { type: "audio.error"; data: { code: string; message: string } }
  | { type: "heartbeat"; data: { ts: string; request_id: string; seq: number } }
  | { type: "done"; data: Record<string, unknown> }
  | { type: "error"; data: { code: string; message: string } }
  | { type: "resume.unsupported"; data: Record<string, unknown> };

export interface RunRequest {
  session_id: string;
  corpus_id: string;
  message: string;
  top_k?: number;
  audio?: boolean;
}

export async function streamRun(
  req: RunRequest,
  onEvent: (event: SseEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const controller = new AbortController();
  const abort = () => controller.abort(signal?.reason);
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) abort();
  const timeout = setTimeout(() => controller.abort(new Error(
    "The demo did not finish within 45 seconds. Please retry or run NexusRAG locally.",
  )), 45_000);
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let finalReceived = false;
  let finished = false;

  function dispatch(frame: string) {
    let eventType = "message";
    const data: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) eventType = line.slice(6).trim();
      if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (!data.length) return;
    let parsed;
    try { parsed = JSON.parse(data.join("\n")); }
    catch { throw new Error("The API returned an invalid stream event."); }
    const event = (typeof parsed?.type === "string" && parsed.data != null
      ? { type: parsed.type, data: parsed.data }
      : { type: eventType, data: parsed }) as SseEvent;
    if (event.type === "error") throw new Error(event.data.message || event.data.code);
    if (event.type === "message.final") {
      if (typeof event.data.text !== "string") throw new Error("The API returned an invalid final answer.");
      finalReceived = true;
    }
    onEvent(event);
    if (event.type === "done") finished = true;
  }

  try {
    const apiKey = process.env.NEXT_PUBLIC_API_KEY ?? "";
    const res = await fetch("/v1/run", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(req), signal: controller.signal,
    });
    if (res.status === 401 || res.status === 403) {
      throw new Error("The demo API requires authorized access. You can run NexusRAG locally from the GitHub quickstart.");
    }
    if (!res.ok) throw new Error(`The demo API returned HTTP ${res.status}. Please retry later.`);
    if (!res.headers.get("content-type")?.includes("text/event-stream")) {
      throw new Error("The API did not return an event stream. Please check the deployment routing.");
    }
    if (!res.body) throw new Error("The API returned an empty response.");
    reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (!finished) {
      const { done, value } = await reader.read();
      buffer = (buffer + (done ? decoder.decode() : decoder.decode(value, { stream: true }))).replace(/\r\n/g, "\n");
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";
      for (const frame of frames) { dispatch(frame); if (finished) break; }
      if (done) { if (!finished && buffer.trim()) dispatch(buffer); break; }
    }
    if (!finalReceived) throw new Error("The stream ended without a final answer. Please retry.");
  } catch (error) {
    if (controller.signal.aborted && !signal?.aborted && controller.signal.reason instanceof Error) throw controller.signal.reason;
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
    await reader?.cancel().catch(() => undefined);
    reader?.releaseLock();
    controller.abort();
  }
}
