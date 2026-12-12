export interface RenderedPage {
  url: string;
  status: number;
  html: string;
}

/** The parts of a WebSocket this client uses, so tests can supply a transport. */
export interface CdpTransport {
  readyState?: number;
  send(data: string): void;
  close(): void;
  addEventListener(type: string, listener: (event: { data?: unknown }) => void): void;
}

type Json = Record<string, unknown>;

interface Pending {
  resolve: (value: Json) => void;
  reject: (error: Error) => void;
}

class Connection {
  private nextId = 0;
  private readonly pending = new Map<number, Pending>();
  private readonly listeners = new Map<string, Array<(params: Json, sessionId?: string) => void>>();

  constructor(private readonly socket: CdpTransport) {
    socket.addEventListener("message", (event) => this.receive(event.data));
    socket.addEventListener("close", () => this.failAll(new Error("Stealthpanda closed the CDP connection.")));
    socket.addEventListener("error", () => this.failAll(new Error("Stealthpanda CDP connection failed.")));
  }

  private receive(data: unknown): void {
    if (typeof data !== "string") return;
    let message: Json;
    try {
      message = JSON.parse(data) as Json;
    } catch {
      return;
    }
    if (typeof message.id === "number") {
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(String((message.error as Json).message)));
      else pending.resolve((message.result as Json) ?? {});
      return;
    }
    if (typeof message.method !== "string") return;
    const sessionId = typeof message.sessionId === "string" ? message.sessionId : undefined;
    for (const listener of this.listeners.get(message.method) ?? []) {
      listener((message.params as Json) ?? {}, sessionId);
    }
  }

  private failAll(error: Error): void {
    for (const pending of this.pending.values()) pending.reject(error);
    this.pending.clear();
  }

  send(method: string, params: Json = {}, sessionId?: string): Promise<Json> {
    const id = ++this.nextId;
    return new Promise<Json>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  on(method: string, listener: (params: Json, sessionId?: string) => void): void {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
  }

  close(): void {
    this.failAll(new Error("Stealthpanda CDP connection closed."));
    this.socket.close();
  }
}

/** Render pages through the Chrome-spoofing Stealthpanda CDP server started by compose.stealthpanda.yml. */
export class Stealthpanda {
  readonly endpoint: string;
  readonly timeout: number;
  private readonly socketUrl?: string;
  private readonly connect: (url: string) => CdpTransport;

  constructor(
    options: {
      endpoint?: string;
      socketUrl?: string;
      timeout?: number;
      connect?: (url: string) => CdpTransport;
    } = {},
  ) {
    this.endpoint = (options.endpoint ?? process.env.UBC_STEALTHPANDA_ENDPOINT ?? "http://127.0.0.1:9222").replace(
      /\/$/,
      "",
    );
    this.socketUrl = options.socketUrl;
    this.timeout = options.timeout ?? 30_000;
    this.connect = options.connect ?? ((url) => new WebSocket(url) as unknown as CdpTransport);
  }

  async websocketUrl(): Promise<string> {
    if (this.socketUrl) return this.socketUrl;
    let response: Response;
    try {
      response = await fetch(`${this.endpoint}/json/version`, { signal: AbortSignal.timeout(5_000) });
    } catch (error) {
      throw new Error(
        `Stealthpanda is not reachable at ${this.endpoint}; start it with "npm run stealthpanda:up": ${String(error)}`,
      );
    }
    const version = (await response.json()) as { webSocketDebuggerUrl?: string };
    if (!response.ok || !version.webSocketDebuggerUrl)
      throw new Error(`Stealthpanda at ${this.endpoint} did not expose a CDP WebSocket endpoint.`);
    return version.webSocketDebuggerUrl;
  }

  async render(url: string): Promise<RenderedPage> {
    const socket = this.connect(await this.websocketUrl());
    if (socket.readyState !== 1) {
      await new Promise<void>((resolve, reject) => {
        socket.addEventListener("open", () => resolve());
        socket.addEventListener("error", () => reject(new Error("Stealthpanda CDP connection failed.")));
      });
    }
    const connection = new Connection(socket);
    try {
      const { targetId } = await connection.send("Target.createTarget", { url: "about:blank" });
      const { sessionId } = await connection.send("Target.attachToTarget", {
        targetId,
        flatten: true,
      });
      const session = String(sessionId);
      await connection.send("Page.enable", {}, session);
      await connection.send("Network.enable", {}, session);

      let status = 0;
      let finalUrl = url;
      connection.on("Network.responseReceived", (params, eventSession) => {
        if (eventSession !== session || params.type !== "Document") return;
        const response = params.response as Json;
        status = Number(response.status) || 0;
        if (typeof response.url === "string") finalUrl = response.url;
      });

      let loaded!: () => void;
      const loadEvent = new Promise<void>((resolve) => (loaded = resolve));
      connection.on("Page.loadEventFired", (_, eventSession) => {
        if (eventSession === session) loaded();
      });

      const navigation = await connection.send("Page.navigate", { url }, session);
      if (navigation.errorText) throw new Error(`Stealthpanda could not load ${url}: ${String(navigation.errorText)}`);

      let timer: NodeJS.Timeout | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Stealthpanda timed out after ${this.timeout}ms loading ${url}`)),
          this.timeout,
        );
      });
      try {
        await Promise.race([loadEvent, timeout]);
      } finally {
        clearTimeout(timer);
      }

      const evaluated = (await connection.send(
        "Runtime.evaluate",
        { expression: "document.documentElement ? document.documentElement.outerHTML : ''", returnByValue: true },
        session,
      )) as { result?: { value?: unknown } };
      if (status === 0) throw new Error(`Stealthpanda received no document response for ${url}`);
      return { url: finalUrl, status, html: String(evaluated.result?.value ?? "") };
    } finally {
      connection.close();
    }
  }
}
