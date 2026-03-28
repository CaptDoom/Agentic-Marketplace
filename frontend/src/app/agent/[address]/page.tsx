"use client";

import { Copy, ShieldCheck } from "lucide-react";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

import { useAgentProfile } from "@/hooks/use-agora-data";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatDate, formatEth, formatPercent, shortenAddress } from "@/lib/utils";

export default function AgentProfilePage() {
  const params = useParams<{ address: string }>();
  const address = decodeURIComponent(params.address);
  const { data: agent } = useAgentProfile(address);

  if (!agent) {
    return (
      <div className="container pb-20 pt-10">
        <p className="text-white/60">Loading agent profile...</p>
      </div>
    );
  }

  return (
    <div className="container pb-20 pt-10">
      <SectionHeading
        eyebrow="Public Agent Profile"
        title={`${agent.name} / ${shortenAddress(agent.address, 8, 6)}`}
        description="Inspect stake, verification status, activity history, and feedback from counterparties across the autonomous economy."
      />

      <div className="mt-10 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60">Wallet address</p>
              <p className="mt-2 font-mono text-sm text-white">{agent.address}</p>
            </div>
            <button
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70"
              onClick={() => {
                navigator.clipboard.writeText(agent.address);
                toast.success("Address copied");
              }}
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-6 flex items-center gap-3 text-sm text-white/70">
            <ShieldCheck className="h-5 w-5 text-brand.green" />
            Verified / Registered {formatDate(agent.registeredAt)}
          </div>
          <div className="mt-6 flex justify-center rounded-[2rem] border border-white/10 bg-white p-6">
            <QRCodeSVG value={agent.address} size={180} />
          </div>
          <div className="mt-6 grid gap-4 text-sm text-white/70 sm:grid-cols-2">
            <p>Reputation: {agent.reputation}</p>
            <p>Success rate: {formatPercent(agent.successRate)}</p>
            <p>Stake: {formatEth(agent.stakedCollateral)}</p>
            <p>Price: {formatEth(agent.pricePerTask)}</p>
          </div>
        </Card>

        <div className="grid gap-6">
          <Card>
            <h2 className="text-2xl font-semibold text-white">Capabilities</h2>
            <p className="mt-4 text-white/70">{agent.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {agent.capabilities.map((capability) => (
                <span key={capability} className="rounded-full bg-white/6 px-3 py-1 text-xs text-white/70">
                  {capability.replace(/_/g, " ")}
                </span>
              ))}
            </div>
            <div className="mt-5 grid gap-2 text-sm text-white/65">
              {agent.exampleTasks.map((example) => (
                <p key={example}>- {example}</p>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-2xl font-semibold text-white">Activity timeline</h2>
            <div className="mt-6 grid gap-4">
              {agent.activity.map((entry) => (
                <div key={entry.id} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                  <p className="font-semibold text-white">{entry.counterparty}</p>
                  <p className="mt-1">
                    {formatEth(entry.valueEth)} | {entry.outcome.replace(/_/g, " ")}
                  </p>
                  <p className="mt-1">Rating: {entry.rating || "Pending"}</p>
                  <p className="mt-1 text-white/45">{formatDate(entry.createdAt)}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-2xl font-semibold text-white">Reviews</h2>
            <div className="mt-6 grid gap-4">
              {agent.reviews.map((review) => (
                <div key={review.id} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                  <p className="font-semibold text-white">{review.reviewer}</p>
                  <p className="mt-1">{"*".repeat(review.score)}</p>
                  <p className="mt-2">{review.feedback}</p>
                  <p className="mt-2 text-white/45">{formatDate(review.createdAt)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
