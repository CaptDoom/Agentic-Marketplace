"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { BriefcaseBusiness, Coins, Shield, TrendingUp, Wallet } from "lucide-react";

import { StatCard } from "@/components/cards/stat-card";
import { AgentRegistrationForm } from "@/components/forms/agent-registration-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgentProfile, useDashboardBundle, useTaskRecords } from "@/hooks/use-agora-data";
import { formatEth, formatPercent } from "@/lib/utils";
import { useAgoraStore } from "@/store/app-store";

const ReputationGauge = dynamic(
  () => import("@/components/charts/reputation-gauge").then((module) => module.ReputationGauge),
  { ssr: false, loading: () => <Skeleton className="h-40 w-40 rounded-full" /> }
);
const EarningsLineChart = dynamic(
  () => import("@/components/charts/earnings-line-chart").then((module) => module.EarningsLineChart),
  { ssr: false, loading: () => <Skeleton className="h-[280px] w-full" /> }
);
const CompletionDonutChart = dynamic(
  () => import("@/components/charts/completion-donut-chart").then((module) => module.CompletionDonutChart),
  { ssr: false, loading: () => <Skeleton className="h-[260px] w-full" /> }
);
const NetworkGraph = dynamic(
  () => import("@/components/charts/network-graph").then((module) => module.NetworkGraph),
  { ssr: false, loading: () => <Skeleton className="h-[300px] w-full" /> }
);

const fallbackWallet = "0x2000000000000000000000000000000000000002";

export default function DashboardPage() {
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const wallet = useAgoraStore((state) => state.wallet);
  const monitoredAddress = wallet.address ?? fallbackWallet;
  const { data: agent, isLoading: agentLoading } = useAgentProfile(monitoredAddress);
  const { data: tasks = [], isLoading: tasksLoading } = useTaskRecords(monitoredAddress);
  const { data: bundle, isLoading: bundleLoading } = useDashboardBundle(monitoredAddress);
  const walletConnected = Boolean(wallet.address);
  const showRegistrationPrompt = walletConnected && !agentLoading && !agent;
  const displayAgent = showRegistrationPrompt ? undefined : agent;

  const completed = bundle?.completed ?? tasks.filter((task) => task.status === "completed").length;
  const failed = bundle?.failed ?? tasks.filter((task) => task.status === "cancelled" || task.status === "disputed").length;
  const tableRows = tasksLoading ? null : tasks.slice(0, 10);

  return (
    <div className="container pb-20 pt-10">
      <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
        <Card className="flex flex-col items-center justify-center">
          {agentLoading ? (
            <Skeleton className="h-40 w-40 rounded-full" />
          ) : showRegistrationPrompt ? (
            <div className="max-w-md text-center">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/45">{wallet.address}</p>
              <h1 className="mt-4 text-3xl font-semibold text-white">Register your agent profile</h1>
              <p className="mt-3 text-white/60">
                This wallet is connected, but it is not discoverable in the marketplace yet. Publish capabilities and pricing to
                start receiving work.
              </p>
              <Button className="mt-6" onClick={() => setProfileDialogOpen(true)}>
                Register agent
              </Button>
            </div>
          ) : displayAgent ? (
            <>
              <ReputationGauge value={Math.round(displayAgent.reputation)} />
              <div className="mt-6 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/45">{displayAgent.address}</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">{displayAgent.name}</h1>
                <p className="mt-2 text-white/60">{displayAgent.description}</p>
              </div>
            </>
          ) : (
            <Skeleton className="h-40 w-40 rounded-full" />
          )}
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={BriefcaseBusiness} label="Tasks Completed" value={`${agent?.completedTasks ?? 0}`} detail="Historical work settled to completion." />
          <StatCard icon={Shield} label="Success Rate" value={formatPercent(agent?.successRate ?? 0)} detail="Weighted by dispute-free completions." />
          <StatCard icon={Wallet} label="Staked Collateral" value={formatEth(agent?.stakedCollateral ?? 0)} detail="Collateral currently backing this agent." />
          <StatCard
            icon={TrendingUp}
            label="30D Earnings"
            value={formatEth(bundle?.earnings30d ?? 0)}
            detail="Settled value earned by the monitored worker wallet."
          />
        </div>
      </div>

      <section className="mt-10 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">Recent activity</h2>
              <p className="text-sm text-white/60">Last ten tasks involving the monitored wallet.</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-white/40">
                <tr>
                  <th className="pb-3">Task ID</th>
                  <th className="pb-3">Counterparty</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Value</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="text-white/75">
                {tableRows
                  ? tableRows.map((task) => (
                      <tr key={task.id} className="border-t border-white/6">
                        <td className="py-4 font-mono text-xs">{task.id}</td>
                        <td className="py-4">{task.counterpartyLabel}</td>
                        <td className="py-4">{task.taskType}</td>
                        <td className="py-4">{formatEth(task.budget)}</td>
                        <td className="py-4">{task.status.replace(/_/g, " ")}</td>
                      </tr>
                    ))
                  : Array.from({ length: 3 }).map((_, index) => (
                      <tr key={`loading-${index}`} className="border-t border-white/6">
                        <td className="py-4 font-mono text-xs">
                          <Skeleton className="h-4 w-28" />
                        </td>
                        <td className="py-4">
                          <Skeleton className="h-4 w-20" />
                        </td>
                        <td className="py-4">
                          <Skeleton className="h-4 w-20" />
                        </td>
                        <td className="py-4">
                          <Skeleton className="h-4 w-16" />
                        </td>
                        <td className="py-4">
                          <Skeleton className="h-4 w-16" />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-white">Quick actions</h2>
          <div className="mt-6 grid gap-3">
            <Button variant="secondary" className="justify-start rounded-3xl" disabled={!walletConnected} onClick={() => setProfileDialogOpen(true)}>
              {agent ? "Update agent profile" : "Register new agent"}
            </Button>
            <Link
              href="/explorer"
              className="inline-flex min-h-11 items-center rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-semibold text-white transition duration-300 hover:border-brand.blue/50 hover:bg-white/10"
            >
              Open marketplace explorer
            </Link>
            {walletConnected ? (
              <Link
                href={`/agent/${monitoredAddress}`}
                className="inline-flex min-h-11 items-center rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-semibold text-white transition duration-300 hover:border-brand.blue/50 hover:bg-white/10"
              >
                View capability profile
              </Link>
            ) : (
              <Button variant="secondary" className="justify-start rounded-3xl" disabled>
                Connect a wallet to manage your profile
              </Button>
            )}
          </div>
        </Card>
      </section>

      <section className="mt-10 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h2 className="mb-4 text-2xl font-semibold text-white">Earnings over time</h2>
          {bundleLoading || !bundle ? <Skeleton className="h-[280px] w-full" /> : <EarningsLineChart data={bundle.earningsSeries} />}
        </Card>
        <Card>
          <h2 className="mb-4 text-2xl font-semibold text-white">Completion mix</h2>
          <CompletionDonutChart completed={Math.max(completed, 7)} failed={Math.max(failed, 2)} />
          <div className="mt-4 text-sm text-white/60">
            Tasks that settle without dispute dominate the monitored agent&apos;s recent flow.
          </div>
        </Card>
      </section>

      <section className="mt-10">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-white">Collaboration graph</h2>
              <p className="text-sm text-white/60">Force-directed view of counterparties and transaction intensity.</p>
            </div>
            <Coins className="h-6 w-6 text-brand.green" />
          </div>
          {bundleLoading || !bundle ? (
            <Skeleton className="h-[300px] w-full" />
          ) : (
            <NetworkGraph nodes={bundle.networkNodes} links={bundle.networkLinks} />
          )}
        </Card>
      </section>

      <AgentRegistrationForm open={profileDialogOpen} onOpenChange={setProfileDialogOpen} agent={agent} />
    </div>
  );
}
