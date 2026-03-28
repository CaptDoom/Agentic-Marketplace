import { getFeed } from "@/lib/api";
import type { ActivityFeedItem } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
const WS_BASE = API_BASE.replace("http://", "ws://").replace("https://", "wss://").replace("/api/v1", "");

export function subscribeToActivity(onMessage: (items: ActivityFeedItem[]) => void) {
  let socket: WebSocket | null = null;
  let pollInterval: ReturnType<typeof setInterval> | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;

  const syncFeed = async () => {
    const items = await getFeed();
    onMessage(items);
  };

  const startPolling = () => {
    if (pollInterval) return;
    void syncFeed();
    pollInterval = setInterval(async () => {
      await syncFeed();
    }, 10000);
  };

  if (typeof window !== "undefined") {
    try {
      socket = new WebSocket(`${WS_BASE}/ws/agents/dashboard`);
      socket.onopen = () => {
        heartbeat = setInterval(() => {
          socket?.send(JSON.stringify({ type: "heartbeat", at: new Date().toISOString() }));
        }, 15000);
        void syncFeed();
      };
      socket.onmessage = async () => {
        await syncFeed();
      };
      socket.onerror = () => startPolling();
      socket.onclose = () => startPolling();
    } catch {
      startPolling();
    }
  }

  startPolling();

  return () => {
    if (heartbeat) clearInterval(heartbeat);
    if (pollInterval) clearInterval(pollInterval);
    socket?.close();
  };
}
