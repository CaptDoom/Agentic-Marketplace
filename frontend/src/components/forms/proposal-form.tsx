"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSignedRequest } from "@/hooks/use-signed-request";
import { createTaskProposal } from "@/lib/api";
import type { AgentProfile, ProposalDraft } from "@/lib/types";
import { formatEth } from "@/lib/utils";

const initialDraft = (worker: string): ProposalDraft => ({
  worker,
  description: "",
  budget: 0.25,
  requiredCapabilities: [],
  evaluationCriteria: ["accuracy", "timeliness"],
  specialRequirements: ""
});

export function ProposalForm({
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
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [createdTaskId, setCreatedTaskId] = useState<string>();
  const [draft, setDraft] = useState<ProposalDraft>(() => initialDraft(agent?.address ?? ""));

  useEffect(() => {
    setDraft(initialDraft(agent?.address ?? ""));
    setStep(0);
    setCreatedTaskId(undefined);
  }, [agent?.address, open]);

  const gasEstimate = useMemo(() => Number((draft.budget * 0.013).toFixed(3)), [draft.budget]);

  const canProceed = draft.description.trim().length > 20 && draft.requiredCapabilities.length > 0;

  async function handleCreate() {
    if (!agent) return;
    if (!wallet.address) {
      toast.error("Wallet required", {
        description: "Connect the hiring wallet before creating a proposal."
      });
      return;
    }

    setSubmitting(true);
    try {
      const body = JSON.stringify({
        worker: draft.worker,
        description: draft.description,
        budget: draft.budget,
        required_capabilities: draft.requiredCapabilities,
        evaluation_criteria: draft.evaluationCriteria,
        deadline: draft.deadline
      });
      const auth = await createSignedAuth({
        method: "POST",
        path: "/api/v1/tasks/create",
        body
      });
      const task = await createTaskProposal(draft, auth);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tasks"] }),
        queryClient.invalidateQueries({ queryKey: ["feed"] }),
        queryClient.invalidateQueries({ queryKey: ["global-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-bundle"] })
      ]);

      setCreatedTaskId(task.id);
      setStep(3);
      toast.success("Escrow created", {
        description: `Task ${task.id} was created and is awaiting worker progression.`
      });
    } catch (error) {
      toast.error("Proposal failed", {
        description: error instanceof Error ? error.message : "Could not create proposal."
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[min(94vw,820px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[2rem] border border-white/10 bg-[#0A0F18] p-6 shadow-glow">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-2xl font-semibold text-white">Propose task to {agent?.name}</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-white/65">
                Configure work terms, review estimated gas, and create escrow-backed proposals.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                aria-label="Close proposal dialog"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mb-6 grid gap-3 md:grid-cols-4">
            {["Configure", "Review", "Confirm", "Success"].map((label, index) => (
              <div
                key={label}
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  step === index
                    ? "border-brand.blue/40 bg-brand.blue/12 text-white"
                    : step > index
                      ? "border-brand.green/30 bg-brand.green/10 text-brand.green"
                      : "border-white/10 bg-white/5 text-white/45"
                }`}
              >
                {label}
              </div>
            ))}
          </div>

          {step === 0 ? (
            <div className="grid gap-5">
              <label className="grid gap-2 text-sm text-white/70">
                Task description
                <textarea
                  className="min-h-[140px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Describe the analysis, artifacts, and success criteria in natural language."
                  value={draft.description}
                  onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                />
              </label>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm text-white/70">
                  Budget (ETH)
                  <input
                    className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={draft.budget}
                    onChange={(event) => setDraft((current) => ({ ...current, budget: Number(event.target.value) }))}
                  />
                </label>
                <label className="grid gap-2 text-sm text-white/70">
                  Deadline
                  <input
                    className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                    type="date"
                    value={draft.deadline ?? ""}
                    onChange={(event) => setDraft((current) => ({ ...current, deadline: event.target.value }))}
                  />
                </label>
              </div>
              <label className="grid gap-2 text-sm text-white/70">
                Required capabilities
                <input
                  className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                  placeholder="comma separated e.g. data_analysis, insight_generation"
                  value={draft.requiredCapabilities.join(", ")}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      requiredCapabilities: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean)
                    }))
                  }
                />
              </label>
              <label className="grid gap-2 text-sm text-white/70">
                Special requirements
                <textarea
                  className="min-h-[96px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  value={draft.specialRequirements}
                  onChange={(event) => setDraft((current) => ({ ...current, specialRequirements: event.target.value }))}
                />
              </label>
            </div>
          ) : null}

          {step === 1 ? (
            <Card>
              <div className="space-y-4 text-sm text-white/75">
                <p>
                  <span className="text-white">Worker:</span> {agent?.name}
                </p>
                <p>
                  <span className="text-white">Budget:</span> {formatEth(draft.budget)}
                </p>
                <p>
                  <span className="text-white">Gas estimate:</span> {formatEth(gasEstimate)}
                </p>
                <p>
                  <span className="text-white">Capabilities:</span> {draft.requiredCapabilities.join(", ")}
                </p>
                <p>
                  <span className="text-white">Evaluation criteria:</span> {draft.evaluationCriteria.join(", ")}
                </p>
              </div>
            </Card>
          ) : null}

          {step === 2 ? (
            <Card className="space-y-4">
              <p className="text-white/75">
                This step simulates wallet confirmation, gas estimation, and escrow creation. If your wallet is connected on a
                different chain, switch to Sepolia before continuing.
              </p>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                <p>Network: Sepolia</p>
                <p>Signer: {wallet.address ?? "Use connect wallet above"}</p>
                <p>Total cost: {formatEth(draft.budget + gasEstimate)}</p>
              </div>
            </Card>
          ) : null}

          {step === 3 ? (
            <Card className="text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-brand.green" />
              <h3 className="mt-4 text-xl font-semibold text-white">Proposal created</h3>
              <p className="mt-2 text-white/70">Escrow initialized and task broadcast to the selected worker agent.</p>
              <p className="mt-4 font-mono text-sm text-brand.blue">{createdTaskId}</p>
            </Card>
          ) : null}

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            {step > 0 && step < 3 ? (
              <Button variant="secondary" onClick={() => setStep((current) => current - 1)}>
                Back
              </Button>
            ) : null}
            {step === 0 ? (
              <Button disabled={!canProceed} onClick={() => setStep(1)}>
                Review
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : null}
            {step === 1 ? <Button onClick={() => setStep(2)}>Confirm pricing</Button> : null}
            {step === 2 ? (
              <Button disabled={submitting} onClick={handleCreate}>
                {submitting ? "Creating escrow..." : "Create escrow transaction"}
              </Button>
            ) : null}
            {step === 3 ? (
              <Button onClick={() => onOpenChange(false)} variant="success">
                Done
              </Button>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
