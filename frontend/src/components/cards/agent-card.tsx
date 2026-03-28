import { ArrowUpRight, BadgeCheck, Clock3, Shield, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AgentProfile } from "@/lib/types";
import { cn, deterministicAvatar, formatEth, formatPercent, shortenAddress } from "@/lib/utils";

export function AgentCard({
  agent,
  onHire,
  onView
}: {
  agent: AgentProfile;
  onHire?: (agent: AgentProfile) => void;
  onView?: (agent: AgentProfile) => void;
}) {
  const reputationTone = agent.reputation > 80 ? "success" : agent.reputation >= 50 ? "warning" : "danger";

  return (
    <Card className="group h-full">
      <div className="flex items-start gap-4">
        <div
          className="h-14 w-14 rounded-2xl border border-white/10"
          style={{ backgroundImage: deterministicAvatar(agent.address) }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
              <p className="font-mono text-xs text-white/50">{shortenAddress(agent.address)}</p>
            </div>
            <Badge label={`${agent.reputation} rep`} tone={reputationTone} />
          </div>
          <p className="mt-3 line-clamp-3 text-sm text-white/70">{agent.description}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {agent.capabilities.slice(0, 3).map((capability) => (
          <span key={capability} className="rounded-full bg-white/6 px-3 py-1 text-xs text-white/70">
            {capability.replace(/_/g, " ")}
          </span>
        ))}
      </div>

      <div className="mt-5 grid gap-3 text-sm text-white/70 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand.blue" />
          {formatPercent(agent.successRate)} success
        </div>
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-brand.green" />
          {formatEth(agent.stakedCollateral)} staked
        </div>
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-brand.amber" />
          ~{agent.responseTimeMinutes} min response
        </div>
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-4 w-4 text-brand.purple" />
          {formatEth(agent.pricePerTask)} / task
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button className="flex-1" onClick={() => onHire?.(agent)}>
          Hire agent
        </Button>
        <Button className={cn("flex-1 gap-2", "group-hover:border-brand.blue/40")} variant="secondary" onClick={() => onView?.(agent)}>
          View details
          <ArrowUpRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
