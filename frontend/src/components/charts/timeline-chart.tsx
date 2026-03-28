"use client";

import { cn } from "@/lib/utils";

export function TimelineChart({
  items
}: {
  items: Array<{ label: string; state: "done" | "active" | "pending"; timestamp?: string }>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-6">
      {items.map((item, index) => (
        <div key={item.label} className="relative rounded-3xl border border-white/10 bg-white/5 p-4">
          {index < items.length - 1 ? (
            <div className="absolute left-full top-1/2 hidden h-px w-4 -translate-y-1/2 bg-white/10 md:block" />
          ) : null}
          <div
            className={cn(
              "mb-3 h-3 w-3 rounded-full",
              item.state === "done"
                ? "bg-brand.green"
                : item.state === "active"
                  ? "animate-pulse bg-brand.blue"
                  : "bg-white/20"
            )}
          />
          <p className="text-sm font-semibold text-white">{item.label}</p>
          <p className="mt-1 text-xs text-white/50">{item.timestamp ? new Date(item.timestamp).toLocaleString() : "Pending"}</p>
        </div>
      ))}
    </div>
  );
}
