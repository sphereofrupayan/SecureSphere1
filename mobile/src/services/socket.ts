import type { Socket } from "socket.io-client";
import { ENV } from "@/constants/env";

type AnyListener = (...args: any[]) => void;

interface RealtimeSnapshot {
  roomId?: string;
  roomOpenedAt?: number | null;
  state?: unknown;
  presence?: unknown;
  chatHistory?: unknown[];
  whiteboardState?: unknown;
  voiceChannels?: unknown;
  gamesLobby?: unknown;
  notifications?: unknown;
  voiceSignals?: Array<Record<string, unknown>>;
}

interface RealtimeResponse {
  ok?: boolean;
  ack?: Record<string, unknown>;
  snapshot?: RealtimeSnapshot;
  error?: string;
}

class ServerlessRealtimeSocket {
  public id: string;
  public connected = false;
  private token: string;
  private roomId: string;
  private listeners: Map<string, Set<AnyListener>> = new Map();
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private destroyed = false;

  constructor(token: string, roomId: string) {
    this.token = token;
    this.roomId = roomId || "MAIN";
    this.id = "ss-" + Math.random().toString(36).slice(2, 10);
    void this.bootstrap();
  }

  public on(event: string, listener: AnyListener): this {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
    return this;
  }

  public off(event?: string, listener?: AnyListener): this {
    if (!event) {
      this.listeners.clear();
      return this;
    }
    if (!listener) {
      this.listeners.delete(event);
      return this;
    }
    this.listeners.get(event)?.delete(listener);
    return this;
  }

  public removeAllListeners(event?: string): this {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
    return this;
  }

  private dispatchLocal(event: string, ...args: unknown[]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    Array.from(set).forEach(fn => {
      try {
        fn(...args);
      } catch {
        // ignore listener error
      }
    });
  }

  private applySnapshot(snapshot?: RealtimeSnapshot): void {
    if (!snapshot || this.destroyed) return;
    if (snapshot.roomId) {
      this.roomId = snapshot.roomId;
    }
    if (snapshot.state) {
      this.dispatchLocal("state", snapshot.state);
    }
    if (snapshot.roomOpenedAt !== undefined) {
      this.dispatchLocal("roomStatus", { roomOpenedAt: snapshot.roomOpenedAt });
    }
    if (snapshot.presence) {
      this.dispatchLocal("presence", snapshot.presence);
    }
    if (Array.isArray(snapshot.chatHistory)) {
      this.dispatchLocal("chatHistory", snapshot.chatHistory);
    }
    if (snapshot.whiteboardState) {
      this.dispatchLocal("whiteboardState", snapshot.whiteboardState);
    }
    if (snapshot.voiceChannels) {
      this.dispatchLocal("voice:channelsUpdated", snapshot.voiceChannels);
    }
    if (snapshot.gamesLobby) {
      this.dispatchLocal("games:lobbyState", snapshot.gamesLobby);
    }
    if (snapshot.notifications) {
      this.dispatchLocal("notifications:state", snapshot.notifications);
    }
    if (Array.isArray(snapshot.voiceSignals)) {
      snapshot.voiceSignals.forEach(sig => {
        this.dispatchLocal("voice:signal", sig);
      });
    }
  }

  private async callRealtime(body: Record<string, unknown>, timeoutMs = 10000): Promise<RealtimeResponse> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${ENV.apiUrl}/api/realtime`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.token}`,
        },
        body: JSON.stringify({
          socketId: this.id,
          roomId: this.roomId,
          ...body,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.status === 401) {
        this.dispatchLocal("connect_error", new Error("Unauthorized"));
        return { ok: false, error: "Unauthorized" };
      }
      if (!res.ok) {
        return { ok: false, error: `HTTP ${res.status}` };
      }
      return (await res.json()) as RealtimeResponse;
    } catch (err) {
      clearTimeout(timer);
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network request failed",
      };
    }
  }

  private async bootstrap(): Promise<void> {
    const res = await this.callRealtime({ action: "connect" });
    if (this.destroyed) return;
    if (res.ok) {
      if (!this.connected) {
        this.connected = true;
        this.dispatchLocal("connect");
      }
      this.applySnapshot(res.snapshot);
    } else {
      // Mark connected if config/state endpoint works, and keep polling
      this.connected = true;
      this.dispatchLocal("connect");
    }

    this.pollTimer = setInterval(() => {
      void this.poll();
    }, 2600);
  }

  private async poll(): Promise<void> {
    if (this.destroyed) return;
    const res = await this.callRealtime({ action: "poll" }, 7000);
    if (this.destroyed) return;
    if (res.ok) {
      if (!this.connected) {
        this.connected = true;
        this.dispatchLocal("connect");
      }
      this.applySnapshot(res.snapshot);
    }
  }

  public emit(event: string, payload?: unknown, ack?: (...args: any[]) => void): this {
    if (this.destroyed) return this;
    void (async () => {
      if (event === "joinRoom" && payload && typeof payload === "object" && "roomId" in payload) {
        const nextRoom = String((payload as { roomId?: string }).roomId || "").trim().toUpperCase();
        if (nextRoom) this.roomId = nextRoom;
      }
      const res = await this.callRealtime({
        action: event === "requestSync" ? "sync" : "emit",
        event,
        payload,
      });
      if (res.snapshot) {
        this.applySnapshot(res.snapshot);
      }
      if (typeof ack === "function") {
        ack(res.ack ?? { ok: Boolean(res.ok), error: res.error });
      }
    })();
    return this;
  }

  public timeout(timeoutMs: number): {
    emit: (
      event: string,
      payload?: unknown,
      ack?: (err: Error | null, response?: any) => void
    ) => void;
  } {
    return {
      emit: (event: string, payload?: unknown, ack?: (err: Error | null, response?: any) => void) => {
        if (this.destroyed) {
          ack?.(new Error("Socket closed"));
          return;
        }
        void (async () => {
          if (
            event === "joinRoom" &&
            payload &&
            typeof payload === "object" &&
            "roomId" in payload
          ) {
            const nextRoom = String((payload as { roomId?: string }).roomId || "")
              .trim()
              .toUpperCase();
            if (nextRoom) this.roomId = nextRoom;
          }
          const res = await this.callRealtime(
            {
              action: event === "requestSync" ? "sync" : "emit",
              event,
              payload,
            },
            timeoutMs
          );
          if (res.snapshot) {
            this.applySnapshot(res.snapshot);
          }
          if (res.ok) {
            if (!this.connected) {
              this.connected = true;
              this.dispatchLocal("connect");
            }
            ack?.(null, res.ack ?? { ok: true });
          } else {
            ack?.(null, { ok: false, error: res.error || "Request failed." });
          }
        })();
      },
    };
  }

  public disconnect(): this {
    this.destroyed = true;
    this.connected = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    void this.callRealtime({ action: "disconnect" }, 3000);
    return this;
  }
}

let activeSocket: Socket | null = null;

export function connectSocket(token: string, roomId: string): Socket {
  if (activeSocket) {
    activeSocket.removeAllListeners();
    activeSocket.disconnect();
    activeSocket = null;
  }

  const socket = new ServerlessRealtimeSocket(token, roomId) as unknown as Socket;
  activeSocket = socket;
  return socket;
}

export function getActiveSocket(): Socket | null {
  return activeSocket;
}

export function disconnectSocket(): void {
  if (!activeSocket) return;
  activeSocket.removeAllListeners();
  activeSocket.disconnect();
  activeSocket = null;
}
