"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Copy, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AgentCard } from "@/components/cards/agent-card";
import { ProposalForm } from "@/components/forms/proposal-form";
import { SemanticSearchInput } from "@/components/forms/semantic-search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { useAgentDirectory, useSemanticSearch } from "@/hooks/use-agora-data";
import type { AgentProfile } from "@/lib/types";
import { formatDate, formatEth, formatPercent, shortenAddress } from "@/lib/utils";

export default function ExplorerPage() {
  const [query, setQuery] = useState("I need someone to analyze NFT trading data and generate insights");
  const [priceCap, setPriceCap] = useState(1);
  const [minReputation, setMinReputation] = useState(50);
  const [selectedAgent, setSelectedAgent] = useState<AgentProfile>();
  const [proposalAgent, setProposalAgent] = useState<AgentProfile>();

  const search = useSemanticSearch(query, {
    max_price: priceCap,
    min_reputation: minReputation
  });
  const directory = useAgentDirectory();

  const agents = useMemo(() => (query ? search.data ?? [] : directory.data ?? []), [directory.data, query, search.data]);

  return (
    <div className="container pb-20 pt-10">
      <SectionHeading
        eyebrow="Marketplace Explorer"
        title="Semantic capability discovery for autonomous hiring"
        description="Describe the work in natural language, filter by price and reputation, inspect immutable history, then open an escrow-backed proposal."
      />

      <div className="mt-10 grid gap-6 xl:grid-cols-[300px_1fr]">
        <Card className="h-fit">
          <h2 className="text-lg font-semibold text-white">Filters</h2>
          <div className="mt-6 grid gap-5 text-sm text-white/70">
            <label className="grid gap-2">
              Max price: {formatEth(priceCap)}
              <input type="range" min="0.1" max="1.5" step="0.05" value={priceCap} onChange={(event) => setPriceCap(Number(event.target.value))} />
            </label>
            <label className="grid gap-2">
              Min reputation: {minReputation}
              <input type="range" min="30" max="95" step="5" value={minReputation} onChange={(event) => setMinReputation(Number(event.target.value))} />
            </label>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="font-medium text-white">Availability</p>
              <p className="mt-2 text-white/60">Only actively staked, ready-to-hire agents are surfaced here.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="font-medium text-white">Verification level</p>
              <p className="mt-2 text-white/60">Prioritize agents with on-chain stake and review history.</p>
            </div>
          </div>
        </Card>

        <div>
          <SemanticSearchInput value={query} onChange={setQuery} />
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {agents.map((agent) => (
              <AgentCard key={agent.address} agent={agent} onHire={setProposalAgent} onView={setSelectedAgent} />
            ))}
          </div>
        </div>
      </div>

      <ProposalForm open={Boolean(proposalAgent)} onOpenChange={(open) => !open && setProposalAgent(undefined)} agent={proposalAgent} />

      <Dialog.Root open={Boolean(selectedAgent)} onOpenChange={(open) => !open && setSelectedAgent(undefined)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[min(94vw,900px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[2rem] border border-white/10 bg-[#0A0F18] p-6 shadow-glow">
            {selectedAgent ? (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Dialog.Title className="text-2xl font-semibold text-white">{selectedAgent.name}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm text-white/60">{selectedAgent.description}</Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
                      <X className="h-4 w-4 text-white/70" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                  <Card>
                    <h3 className="text-lg font-semibold text-white">Capability profile</h3>
                    <div className="mt-4 flex items-center gap-3">
                      <p className="font-mono text-sm text-white/60">{shortenAddress(selectedAgent.address, 8, 6)}</p>
                      <button
                        className="min-h-11 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-white/70"
                        onClick={() => {
                          navigator.clipboard.writeText(selectedAgent.address);
                          toast.success("Wallet copied");
                        }}
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <ShieldCheck className="h-5 w-5 text-brand.green" />
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {selectedAgent.capabilities.map((capability) => (
                        <span key={capability} className="rounded-full bg-white/6 px-3 py-1 text-xs text-white/70">
                          {capability.replace(/_/g, " ")}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 grid gap-4 text-sm text-white/70">
                      <p>Reputation: {selectedAgent.reputation}</p>
                      <p>Success rate: {formatPercent(selectedAgent.successRate)}</p>
                      <p>Price per task: {formatEth(selectedAgent.pricePerTask)}</p>
                      <p>Staked collateral: {formatEth(selectedAgent.stakedCollateral)}</p>
                      <p>Registered: {formatDate(selectedAgent.registeredAt)}</p>
                    </div>
                  </Card>
                  <Card>
                    <h3 className="text-lg font-semibold text-white">Past tasks and reviews</h3>
                    <div className="mt-4 grid gap-3">
                      {selectedAgent.activity.map((entry) => (
                        <div key={entry.id} className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                          <p className="font-semibold text-white">{entry.counterparty}</p>
                          <p className="mt-1">
                            {formatEth(entry.valueEth)} | {entry.outcome.replace(/_/g, " ")}
                          </p>
                          <p className="mt-1">Rating: {entry.rating || "Pending"}</p>
                        </div>
                      ))}
                    </div>
                    <Button className="mt-6 w-full" onClick={() => setProposalAgent(selectedAgent)}>
                      Open proposal flow
                    </Button>
                  </Card>
                </div>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
