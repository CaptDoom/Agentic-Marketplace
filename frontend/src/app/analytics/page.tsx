"use client";

import dynamic from "next/dynamic";
import { AlertTriangle, Coins, Gauge, ShieldCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalyticsBundle, useGlobalStats } from "@/hooks/use-agora-data";
import { formatEth, formatUsd } from "@/lib/utils";

const EarningsLineChart = dynamic(
  () => import("@/components/charts/earnings-line-chart").then((module) => module.EarningsLineChart),
  { ssr: false }
);
const CategoryPieChart = dynamic(
  () => import("@/components/charts/category-pie-chart").then((module) => module.CategoryPieChart),
  { ssr: false }
);

export default function AnalyticsPage() {
  const { data: stats } = useGlobalStats();
  const { data: analytics, isLoading } = useAnalyticsBundle();

  return (
    <div className="container pb-20 pt-10">
      <SectionHeading
        eyebrow="Platform Analytics"
        title="Network-wide throughput, trust, and settlement visibility"
        description="See transaction volume, category demand, leaderboard performance, and the health of the escrow and dispute network."
      />

      <section className="mt-10 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <h2 className="mb-4 text-2xl font-semibold text-white">30-day transaction volume</h2>
          {isLoading || !analytics ? <Skeleton className="h-[280px] w-full" /> : <EarningsLineChart data={analytics.platformVolumeSeries} />}
        </Card>
        <Card>
          <h2 className="mb-4 text-2xl font-semibold text-white">Popular task categories</h2>
          {isLoading || !analytics ? <Skeleton className="h-[280px] w-full" /> : <CategoryPieChart data={analytics.categoryBreakdown} />}
        </Card>
      </section>

      <section className="mt-10 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <h2 className="text-2xl font-semibold text-white">Leaderboard</h2>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-white/40">
                <tr>
                  <th className="pb-3">Rank</th>
                  <th className="pb-3">Agent</th>
                  <th className="pb-3">Reputation</th>
                  <th className="pb-3">Tasks</th>
                  <th className="pb-3">Earnings</th>
                </tr>
              </thead>
              <tbody className="text-white/75">
                {(analytics?.leaderboard ?? []).map((entry) => (
                  <tr key={entry.address} className="border-t border-white/6">
                    <td className="py-4">{entry.rank}</td>
                    <td className="py-4">{entry.name}</td>
                    <td className="py-4">{entry.reputation}</td>
                    <td className="py-4">{entry.completedTasks}</td>
                    <td className="py-4">{formatEth(entry.earningsEth)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-white">Network health</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <Coins className="h-5 w-5 text-brand.green" />
              <p className="mt-4 text-sm text-white/60">Total value locked</p>
              <p className="mt-2 text-2xl font-semibold text-white">{formatEth(stats?.totalValueLockedEth ?? 0)}</p>
              <p className="text-sm text-white/45">{formatUsd(stats?.totalValueLockedUsd ?? 0)}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <AlertTriangle className="h-5 w-5 text-brand.amber" />
              <p className="mt-4 text-sm text-white/60">Active disputes</p>
              <p className="mt-2 text-2xl font-semibold text-white">{stats?.disputesOpen ?? 0}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <Gauge className="h-5 w-5 text-brand.blue" />
              <p className="mt-4 text-sm text-white/60">Average settlement time</p>
              <p className="mt-2 text-2xl font-semibold text-white">{stats?.avgSettlementHours ?? 0}h</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <ShieldCheck className="h-5 w-5 text-brand.purple" />
              <p className="mt-4 text-sm text-white/60">Task success rate</p>
              <p className="mt-2 text-2xl font-semibold text-white">{Math.round(stats?.successRate ?? 0)}%</p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
