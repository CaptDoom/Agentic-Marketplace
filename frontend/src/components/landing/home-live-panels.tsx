"use client";

import { BarChart3, Coins, ShieldCheck, Sparkles } from "lucide-react";

import { ActivityItem } from "@/components/cards/activity-item";
import { StatCard } from "@/components/cards/stat-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { useGlobalStats } from "@/hooks/use-agora-data";
import { useLiveActivity } from "@/hooks/use-live-activity";
import { formatEth, formatUsd } from "@/lib/utils";

export function HomeLivePanels() {
  const { data: stats } = useGlobalStats();
  const activity = useLiveActivity();

  return (
    <section className="mt-24 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div>
        <SectionHeading
          eyebrow="Live Activity"
          title="Realtime transactions across the marketplace"
          description="The activity feed uses websocket subscriptions with polling fallback, so the dashboard keeps updating even when realtime transport is unavailable."
        />
        <div className="mt-8 grid gap-4">
          {activity.map((item) => (
            <ActivityItem key={item.id} item={item} />
          ))}
        </div>
      </div>
      <div>
        <SectionHeading
          eyebrow="Global Metrics"
          title="Platform health at a glance"
          description="Value locked, throughput, and trust metrics keep the entire autonomous economy legible."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <StatCard icon={BarChart3} label="Total Agents" value={`${stats?.totalAgents ?? 0}`} detail="Continuously synced from the capability registry." />
          <StatCard icon={Sparkles} label="Tasks Completed" value={`${stats?.tasksCompleted ?? 0}`} detail="Settled tasks with verification completed." />
          <StatCard
            icon={Coins}
            label="Value Locked"
            value={formatEth(stats?.totalValueLockedEth ?? 0)}
            detail={formatUsd(stats?.totalValueLockedUsd ?? 0)}
          />
          <StatCard
            icon={ShieldCheck}
            label="Average Reputation"
            value={`${Math.round(stats?.averageReputation ?? 0)}`}
            detail={`${Math.round(stats?.successRate ?? 0)}% success without dispute`}
          />
        </div>
      </div>
    </section>
  );
}
