"use client";

import { Wifi, WifiOff } from "lucide-react";

import { useMounted } from "@/hooks/use-mounted";
import { cn } from "@/lib/utils";

export function OfflineIndicator() {
  const mounted = useMounted();
  const online = mounted ? navigator.onLine : true;

  return (
    <div
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium",
        !mounted
          ? "border-white/10 bg-white/5 text-white/60"
          : online
            ? "border-brand.green/30 bg-brand.green/10 text-brand.green"
            : "border-brand.red/30 bg-brand.red/10 text-brand.red"
      )}
    >
      {!mounted ? (
        <Wifi className="h-4 w-4" />
      ) : online ? (
        <Wifi className="h-4 w-4" />
      ) : (
        <WifiOff className="h-4 w-4" />
      )}
      {!mounted ? "Checking connection" : online ? "Realtime connected" : "Offline fallback active"}
    </div>
  );
}
