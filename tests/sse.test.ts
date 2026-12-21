import { describe, expect, it } from "vitest";
import { consumeSseBuffer } from "../src/api/sse";

describe("consumeSseBuffer", () => {
  it("parses complete frames and retains incomplete trailing chunk", () => {
    const first = consumeSseBuffer('data: {"content":"Hello"}\n\ndata: {"cont');
    expect(first.events).toEqual([{ content: "Hello" }]);
    expect(first.remainder).toBe('data: {"cont');

    const second = consumeSseBuffer(`${first.remainder}ent":"World"}\n\ndata: [DONE]\n\n`);
    expect(second.events).toEqual([{ content: "World" }, "[DONE]"]);
    expect(second.remainder).toBe("");
  });

  it("handles escalation payloads and ignores malformed JSON safely", () => {
    const parsed = consumeSseBuffer(
      'data: not-json\n\ndata: {"content":"Support","escalation":{"level":"critical","reason":"Safety match","detected_at_turn":2}}\n\ndata: [DONE]\n\n',
    );
    expect(parsed.events).toEqual([
      {
        content: "Support",
        escalation: { level: "critical", reason: "Safety match", detected_at_turn: 2 },
      },
      "[DONE]",
    ]);
  });

  it("handles CRLF delimiters and 409 busy errors", () => {
    const parsed = consumeSseBuffer(
      'data: {"error":"A response for this session is already in progress.","status":409}\r\n\r\ndata: [DONE]\r\n\r\n',
    );
    expect(parsed.events).toEqual([
      { error: "A response for this session is already in progress.", status: 409 },
      "[DONE]",
    ]);
  });
});

