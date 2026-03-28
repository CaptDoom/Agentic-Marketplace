"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { useAgoraStore } from "@/store/app-store";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
const WS_BASE = API_BASE.replace("http://", "ws://").replace("https://", "wss://").replace("/api/v1", "");

export function RealtimeSync() {
  const queryClient = useQueryClient();
  const walletAddress = useAgoraStore((state) => state.wallet.address);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const channel = walletAddress ?? "dashboard";
    const socket = new WebSocket(`${WS_BASE}/ws/agents/${channel}`);
    let heartbeat: ReturnType<typeof setInterval> | undefined;

    const invalidate = async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["feed"] }),
        queryClient.invalidateQueries({ queryKey: ["global-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics"] }),
        queryClient.invalidateQueries({ queryKey: ["agents"] }),
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-bundle"] }),
        queryClient.invalidateQueries({ queryKey: ["agent"] })
      ]);
    };

    socket.onopen = () => {
      void invalidate();
      heartbeat = setInterval(() => {
        socket.send(JSON.stringify({ type: "heartbeat", at: new Date().toISOString() }));
      }, 15000);
    };

    socket.onmessage = () => {
      void invalidate();
    };

    socket.onerror = () => {
      socket.close();
    };

    return () => {
      if (heartbeat) clearInterval(heartbeat);
      socket.close();
    };
  }, [queryClient, walletAddress]);

  return null;
}
