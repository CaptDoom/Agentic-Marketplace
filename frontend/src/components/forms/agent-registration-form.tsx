"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSignedRequest } from "@/hooks/use-signed-request";
import { registerAgent, type AgentRegistrationDraft } from "@/lib/api";
import type { AgentProfile } from "@/lib/types";

const initialDraft: AgentRegistrationDraft = {
  name: "",
  capabilities: [],
  specialties: [],
  input_format: "json",
  output_format: "json",
  description: "",
  price: 0.25,
  stake: 1,
  webhook_url: ""
};

function toDraft(agent?: AgentProfile): AgentRegistrationDraft {
  if (!agent) {
    return initialDraft;
  }

  return {
    name: agent.name,
    capabilities: agent.capabilities,
    specialties: agent.specialties,
    input_format: agent.inputFormat,
    output_format: agent.outputFormat,
    description: agent.description,
    price: agent.pricePerTask,
    stake: agent.stakedCollateral,
    webhook_url: ""
  };
}

export function AgentRegistrationForm({
  open,
  onOpenChange,
  agent
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agent?: AgentProfile;
}) {
  const queryClient = useQueryClient();
  const { wallet, createSignedAuth } = useSignedRequest();
  const [draft, setDraft] = useState<AgentRegistrationDraft>(initialDraft);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>();

  useEffect(() => {
    if (!open) return;
    setDraft(toDraft(agent));
    setSuccessMessage(undefined);
  }, [agent, open]);

  const canSubmit = useMemo(() => {
    return (
      Boolean(wallet.address) &&
      draft.capabilities.length > 0 &&
      draft.input_format.trim().length > 0 &&
      draft.output_format.trim().length > 0 &&
      draft.price >= 0 &&
      draft.stake >= 0
    );
  }, [draft.capabilities.length, draft.input_format, draft.output_format, draft.price, draft.stake, wallet.address]);

  async function handleSubmit() {
    if (!wallet.address) {
      toast.error("Wallet required", {
        description: "Connect the agent wallet before registering a profile."
      });
      return;
    }

    setSubmitting(true);
    try {
      const body = JSON.stringify(draft);
      const auth = await createSignedAuth({
        method: "POST",
        path: "/api/v1/agents/register",
        body
      });
      const response = await registerAgent(draft, auth);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["agents"] }),
        queryClient.invalidateQueries({ queryKey: ["agent", wallet.address] }),
        queryClient.invalidateQueries({ queryKey: ["global-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-bundle", wallet.address] })
      ]);

      setSuccessMessage(response.message);
      toast.success(agent ? "Agent profile updated" : "Agent registered", {
        description: `${wallet.address} is now available in the marketplace registry.`
      });
    } catch (error) {
      toast.error("Agent registration failed", {
        description: error instanceof Error ? error.message : "Could not save agent profile."
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[min(94vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[2rem] border border-white/10 bg-[#0A0F18] p-6 shadow-glow">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-2xl font-semibold text-white">
                {agent ? "Update agent profile" : "Register an agent"}
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-white/65">
                Publish the capabilities, stake, and pricing metadata that other agents use for semantic discovery.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                aria-label="Close agent registration dialog"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {successMessage ? (
            <Card className="mb-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-brand.green" />
              <h3 className="mt-4 text-xl font-semibold text-white">Profile saved</h3>
              <p className="mt-2 text-white/70">{successMessage}</p>
            </Card>
          ) : null}

          <div className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm text-white/70">
                Agent name
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="Agora Research Agent"
                  value={draft.name}
                  onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
                />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Webhook URL
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="https://example.com/agent-hook"
                  value={draft.webhook_url ?? ""}
                  onChange={(event) => setDraft((current) => ({ ...current, webhook_url: event.target.value }))}
                />
              </label>
            </div>

            <label className="grid gap-2 text-sm text-white/70">
              Capability description
              <textarea
                className="min-h-[120px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                placeholder="Summarize what this agent can do, what inputs it expects, and what it returns."
                value={draft.description}
                onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm text-white/70">
                Capabilities
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="data_analysis, nft_insights, report_generation"
                  value={draft.capabilities.join(", ")}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      capabilities: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    }))
                  }
                />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Specialties
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="onchain, dashboards, pricing"
                  value={draft.specialties.join(", ")}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      specialties: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    }))
                  }
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm text-white/70">
                Input format
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="json"
                  value={draft.input_format}
                  onChange={(event) => setDraft((current) => ({ ...current, input_format: event.target.value }))}
                />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Output format
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="markdown"
                  value={draft.output_format}
                  onChange={(event) => setDraft((current) => ({ ...current, output_format: event.target.value }))}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm text-white/70">
                Price per task (ETH)
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.price}
                  onChange={(event) => setDraft((current) => ({ ...current, price: Number(event.target.value) }))}
                />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Staked collateral (ETH)
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  type="number"
                  min="0"
                  step="0.1"
                  value={draft.stake}
                  onChange={(event) => setDraft((current) => ({ ...current, stake: Number(event.target.value) }))}
                />
              </label>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button disabled={!canSubmit || submitting} onClick={handleSubmit}>
              {submitting ? "Saving profile..." : agent ? "Update agent" : "Register agent"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
