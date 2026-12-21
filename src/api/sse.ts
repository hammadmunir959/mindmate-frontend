import { API_BASE_URL, getAuthToken } from "./client";
import type { SseEventPayload } from "./types";
import { ApiError } from "../lib/sanitize";

export interface StreamChatOptions {
  message: string;
  sessionId?: string | null;
  signal?: AbortSignal;
  onEvent: (event: SseEventPayload) => void;
  onDone: () => void;
}

/**
 * Parses a raw chunk buffer into complete SSE `data:` payloads while keeping
 * any incomplete trailing frame for the next chunk.
 */
export function consumeSseBuffer(
  buffer: string,
): { events: Array<SseEventPayload | "[DONE]">; remainder: string } {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const remainder = blocks.pop() ?? "";
  const events: Array<SseEventPayload | "[DONE]"> = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (!raw) continue;
      if (raw === "[DONE]") {
        events.push("[DONE]");
        continue;
      }
      try {
        const parsed = JSON.parse(raw) as SseEventPayload;
        if (parsed && typeof parsed === "object") {
          events.push(parsed);
        }
      } catch {
        // Ignore malformed SSE event line rather than surfacing raw text
      }
    }
  }

  return { events, remainder };
}

/**
 * Streams a patient turn against POST /api/v1/agent/chat using fetch + ReadableStream
 * (standard EventSource cannot send POST bodies or Authorization headers).
 */
export async function streamAgentChat(opts: StreamChatOptions): Promise<void> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/agent/chat`, {
    method: "POST",
    headers,
    signal: opts.signal,
    body: JSON.stringify({
      message: opts.message,
      session_id: opts.sessionId ?? undefined,
    }),
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const json = (await response.json()) as { detail?: unknown };
      if (typeof json.detail === "string") detail = json.detail;
    } catch {
      // ignore
    }
    throw new ApiError(response.status, detail);
  }

  if (!response.body) {
    throw new ApiError(500, "Streaming response body unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let finished = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const { events, remainder } = consumeSseBuffer(buffer);
    buffer = remainder;

    for (const evt of events) {
      if (evt === "[DONE]") {
        finished = true;
        opts.onDone();
        return;
      }
      opts.onEvent(evt);
    }
  }

  if (buffer.trim()) {
    const { events } = consumeSseBuffer(`${buffer}\n\n`);
    for (const evt of events) {
      if (evt === "[DONE]") {
        finished = true;
        opts.onDone();
        return;
      }
      opts.onEvent(evt);
    }
  }

  if (!finished) {
    opts.onDone();
  }
}

