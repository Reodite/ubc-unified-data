import { describe, expect, it } from "vitest";
import { Stealthpanda, type CdpTransport } from "./stealthpanda.ts";

type Json = Record<string, unknown>;

/** Answers each CDP command with a fixed result and replays scripted events after it. */
class FakeSocket implements CdpTransport {
  readonly readyState = 1;
  readonly sent: Json[] = [];
  private readonly handlers = new Map<string, Array<(event: { data?: unknown }) => void>>();

  constructor(
    private readonly answers: Record<string, Json>,
    private readonly events: Record<string, Json[]> = {},
  ) {}

  addEventListener(type: string, listener: (event: { data?: unknown }) => void): void {
    this.handlers.set(type, [...(this.handlers.get(type) ?? []), listener]);
  }

  send(data: string): void {
    const message = JSON.parse(data) as Json;
    this.sent.push(message);
    const sessionId = message.sessionId as string | undefined;
    setTimeout(() => {
      this.emit({
        data: JSON.stringify({
          id: message.id,
          result: this.answers[String(message.method)] ?? {},
          ...(sessionId ? { sessionId } : {}),
        }),
      });
      for (const event of this.events[String(message.method)] ?? []) this.emit({ data: JSON.stringify(event) });
    }, 0);
  }

  close(): void {}

  private emit(event: { data?: unknown }): void {
    for (const handler of this.handlers.get("message") ?? []) handler(event);
  }
}

function socket(html: string, navigate: Json = { frameId: "F1" }): FakeSocket {
  return new FakeSocket(
    {
      "Target.createTarget": { targetId: "T1" },
      "Target.attachToTarget": { sessionId: "S1" },
      "Page.navigate": navigate,
      "Runtime.evaluate": { result: { value: html } },
    },
    {
      "Page.navigate": [
        {
          method: "Network.responseReceived",
          sessionId: "S1",
          params: { type: "Document", response: { status: 403, url: "https://science.ubc.ca/final" } },
        },
        { method: "Page.loadEventFired", sessionId: "S1" },
      ],
    },
  );
}

describe("Stealthpanda rendering", () => {
  it("returns the document HTML, status and final URL", async () => {
    const transport = socket("<html><body><h1>Rendered</h1></body></html>");
    const page = await new Stealthpanda({
      socketUrl: "ws://stealthpanda",
      connect: () => transport,
      timeout: 500,
    }).render("https://science.ubc.ca/start");
    expect(page).toEqual({
      url: "https://science.ubc.ca/final",
      status: 403,
      html: "<html><body><h1>Rendered</h1></body></html>",
    });
    expect(transport.sent.find((message) => message.method === "Target.attachToTarget")).toMatchObject({
      params: { flatten: true },
    });
    expect(transport.sent.find((message) => message.method === "Runtime.evaluate")).toMatchObject({
      sessionId: "S1",
    });
  });

  it("fails when the page never finishes loading", async () => {
    const transport = new FakeSocket({
      "Target.createTarget": { targetId: "T1" },
      "Target.attachToTarget": { sessionId: "S1" },
      "Page.navigate": { frameId: "F1" },
      "Runtime.evaluate": { result: { value: "<html></html>" } },
    });
    await expect(
      new Stealthpanda({ socketUrl: "ws://stealthpanda", connect: () => transport, timeout: 20 }).render(
        "https://science.ubc.ca/slow",
      ),
    ).rejects.toThrow(/timed out after 20ms/);
  });

  it("surfaces a navigation error", async () => {
    const transport = socket("<html></html>", { errorText: "net::ERR_NAME_NOT_RESOLVED" });
    await expect(
      new Stealthpanda({ socketUrl: "ws://stealthpanda", connect: () => transport, timeout: 500 }).render(
        "https://science.ubc.ca/missing",
      ),
    ).rejects.toThrow(/ERR_NAME_NOT_RESOLVED/);
  });
});
