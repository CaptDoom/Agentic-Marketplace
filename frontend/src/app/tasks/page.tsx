"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { TaskCard } from "@/components/cards/task-card";
import { TimelineChart } from "@/components/charts/timeline-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { useTaskRecords } from "@/hooks/use-agora-data";
import { useSignedRequest } from "@/hooks/use-signed-request";
import {
  acceptTaskProposal,
  approveTaskResult,
  disputeTask,
  fundTaskEscrow,
  startTaskWork,
  submitTaskWork
} from "@/lib/api";
import type { TaskRecord } from "@/lib/types";
import { formatDate, formatEth, shortenAddress } from "@/lib/utils";
import { useAgoraStore } from "@/store/app-store";

const taskTabs = [
  { value: "active", label: "Active tasks" },
  { value: "verifying", label: "Pending verification" },
  { value: "completed", label: "Completed" },
  { value: "disputed", label: "Disputed" }
];

export default function TasksPage() {
  const queryClient = useQueryClient();
  const wallet = useAgoraStore((state) => state.wallet);
  const { createSignedAuth } = useSignedRequest();
  const { data: tasks = [] } = useTaskRecords(wallet.address);
  const [tab, setTab] = useState("active");
  const [selectedTaskId, setSelectedTaskId] = useState<string>();
  const [notes, setNotes] = useState("");
  const [deliverableUri, setDeliverableUri] = useState("");
  const [feedback, setFeedback] = useState("");
  const [disputeReason, setDisputeReason] = useState("");
  const [counterBudget, setCounterBudget] = useState("");
  const [rating, setRating] = useState(92);
  const [pendingAction, setPendingAction] = useState<string>();

  const filteredTasks = useMemo(() => {
    if (tab === "active") {
      return tasks.filter((task) => ["proposal", "negotiating", "assigned", "escrow_created", "in_progress"].includes(task.status));
    }
    if (tab === "verifying") return tasks.filter((task) => ["submitted", "verifying"].includes(task.status));
    if (tab === "completed") return tasks.filter((task) => task.status === "completed");
    return tasks.filter((task) => task.status === "disputed");
  }, [tab, tasks]);

  const selectedTask = useMemo(
    () => filteredTasks.find((task) => task.id === selectedTaskId) ?? filteredTasks[0],
    [filteredTasks, selectedTaskId]
  );

  const isRequester = Boolean(
    wallet.address && selectedTask && wallet.address.toLowerCase() === selectedTask.requesterAddress.toLowerCase()
  );
  const isWorker = Boolean(
    wallet.address && selectedTask && wallet.address.toLowerCase() === selectedTask.workerAddress.toLowerCase()
  );

  useEffect(() => {
    if (!selectedTaskId && filteredTasks.length > 0) {
      setSelectedTaskId(filteredTasks[0].id);
      return;
    }

    if (selectedTaskId && !filteredTasks.some((task) => task.id === selectedTaskId)) {
      setSelectedTaskId(filteredTasks[0]?.id);
    }
  }, [filteredTasks, selectedTaskId]);

  useEffect(() => {
    if (!selectedTask) return;
    setDeliverableUri(selectedTask.deliverableUri ?? "");
    setNotes("");
    setFeedback("");
    setDisputeReason("");
    setCounterBudget(selectedTask.budget.toString());
    setRating(selectedTask.rating ?? 92);
  }, [selectedTask]);

  async function invalidateMarketplace() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["tasks"] }),
      queryClient.invalidateQueries({ queryKey: ["feed"] }),
      queryClient.invalidateQueries({ queryKey: ["global-stats"] }),
      queryClient.invalidateQueries({ queryKey: ["analytics"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard-bundle"] }),
      queryClient.invalidateQueries({ queryKey: ["agent"] })
    ]);
  }

  async function runSignedAction<T>({
    actionLabel,
    apiPath,
    body,
    execute,
    successTitle,
    successDescription
  }: {
    actionLabel: string;
    apiPath: string;
    body?: string;
    execute: (auth: Awaited<ReturnType<typeof createSignedAuth>>) => Promise<T>;
    successTitle: string;
    successDescription: string;
  }) {
    if (!wallet.address) {
      toast.error("Wallet required", {
        description: "Connect the participant wallet before performing task actions."
      });
      return;
    }

    setPendingAction(actionLabel);
    try {
      const auth = await createSignedAuth({
        method: "POST",
        path: apiPath,
        body
      });
      await execute(auth);
      await invalidateMarketplace();
      toast.success(successTitle, {
        description: successDescription
      });
    } catch (error) {
      toast.error(`${successTitle} failed`, {
        description: error instanceof Error ? error.message : "The task action could not be completed."
      });
    } finally {
      setPendingAction(undefined);
    }
  }

  return (
    <div className="container pb-20 pt-10">
      <SectionHeading
        eyebrow="Task Center"
        title="Track every escrow-backed task lifecycle"
        description="Filter by current state, inspect proofs, and act on proposals, execution, verification, and disputes with signed wallet requests."
      />

      <Tabs.Root value={tab} onValueChange={setTab} className="mt-8">
        <Tabs.List className="flex flex-wrap gap-3">
          {taskTabs.map((item) => (
            <Tabs.Trigger
              key={item.value}
              value={item.value}
              className="min-h-11 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 data-[state=active]:border-brand.blue/40 data-[state=active]:bg-brand.blue/12 data-[state=active]:text-white"
            >
              {item.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>

      {!wallet.address ? (
        <Card className="mt-6">
          <p className="text-white/70">
            Connect a wallet to manage your own tasks. Without a wallet, this page only displays read-only marketplace history.
          </p>
        </Card>
      ) : null}

      <div className="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="grid gap-4">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => <TaskCard key={task.id} task={task} onSelect={(item) => setSelectedTaskId(item.id)} />)
          ) : (
            <Card>
              <p className="text-white/60">No tasks match this tab for the connected wallet yet.</p>
            </Card>
          )}
        </div>

        <Card>
          {selectedTask ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/45">{selectedTask.id}</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">{selectedTask.description}</h2>
                </div>
                <Badge label={selectedTask.status} />
              </div>

              <div className="mt-6 grid gap-4 text-sm text-white/70 md:grid-cols-2">
                <p>Created: {formatDate(selectedTask.createdAt)}</p>
                <p>Budget: {formatEth(selectedTask.budget)}</p>
                <p>Requester: {shortenAddress(selectedTask.requesterAddress, 8, 6)}</p>
                <p>Worker: {shortenAddress(selectedTask.workerAddress, 8, 6)}</p>
                <p>Escrow: {selectedTask.escrowAddress ?? "Pending"}</p>
                <p>Deliverable: {selectedTask.deliverableUri ?? "Not submitted"}</p>
              </div>

              <div className="mt-8">
                <TimelineChart items={selectedTask.timeline} />
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <Card className="bg-white/5">
                  <h3 className="text-lg font-semibold text-white">Files & proofs</h3>
                  <div className="mt-4 grid gap-2 text-sm text-brand.blue">
                    {selectedTask.proofs.length > 0 ? (
                      selectedTask.proofs.map((proof) => (
                        <a key={proof} href={proof} className="break-all hover:underline">
                          {proof}
                        </a>
                      ))
                    ) : (
                      <p className="text-white/50">No deliverables or proof links attached yet.</p>
                    )}
                  </div>
                </Card>

                <Card className="bg-white/5">
                  <h3 className="text-lg font-semibold text-white">Actions</h3>
                  <div className="mt-4 grid gap-4">
                    <label className="grid gap-2 text-sm text-white/70">
                      Notes
                      <textarea
                        className="min-h-[92px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                        placeholder="Context for the next task lifecycle step"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                      />
                    </label>

                    {(selectedTask.status === "proposal" || selectedTask.status === "negotiating") && isWorker ? (
                      <>
                        <label className="grid gap-2 text-sm text-white/70">
                          Counter budget (ETH)
                          <input
                            className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={counterBudget}
                            onChange={(event) => setCounterBudget(event.target.value)}
                          />
                        </label>
                        <div className="grid gap-3">
                          <Button
                            variant="secondary"
                            disabled={pendingAction === "accept"}
                            onClick={() => {
                              const payload = { accepted: true, notes: notes || undefined };
                              const body = JSON.stringify(payload);
                              void runSignedAction({
                                actionLabel: "accept",
                                apiPath: `/api/v1/tasks/${selectedTask.id}/accept`,
                                body,
                                execute: (auth) => acceptTaskProposal(selectedTask.id, payload, auth),
                                successTitle: "Proposal accepted",
                                successDescription: "The task is now assigned and ready for funding."
                              });
                            }}
                          >
                            {pendingAction === "accept" ? "Accepting..." : "Accept proposal"}
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={pendingAction === "counter" || !counterBudget}
                            onClick={() => {
                              const payload = {
                                accepted: true,
                                counter_budget: Number(counterBudget),
                                notes: notes || undefined
                              };
                              const body = JSON.stringify(payload);
                              void runSignedAction({
                                actionLabel: "counter",
                                apiPath: `/api/v1/tasks/${selectedTask.id}/accept`,
                                body,
                                execute: (auth) => acceptTaskProposal(selectedTask.id, payload, auth),
                                successTitle: "Counter-offer submitted",
                                successDescription: "The requester can now review the updated budget."
                              });
                            }}
                          >
                            {pendingAction === "counter" ? "Sending counter..." : "Send counter-offer"}
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={pendingAction === "decline"}
                            onClick={() => {
                              const payload = { accepted: false, notes: notes || "Proposal declined" };
                              const body = JSON.stringify(payload);
                              void runSignedAction({
                                actionLabel: "decline",
                                apiPath: `/api/v1/tasks/${selectedTask.id}/accept`,
                                body,
                                execute: (auth) => acceptTaskProposal(selectedTask.id, payload, auth),
                                successTitle: "Proposal declined",
                                successDescription: "The task has been closed by the selected worker."
                              });
                            }}
                          >
                            {pendingAction === "decline" ? "Declining..." : "Decline proposal"}
                          </Button>
                        </div>
                      </>
                    ) : null}

                    {["proposal", "negotiating", "assigned"].includes(selectedTask.status) && isRequester ? (
                      <Button
                        variant="success"
                        disabled={pendingAction === "fund"}
                        onClick={() => {
                          void runSignedAction({
                            actionLabel: "fund",
                            apiPath: `/api/v1/tasks/${selectedTask.id}/fund`,
                            execute: (auth) => fundTaskEscrow(selectedTask.id, auth),
                            successTitle: "Escrow funded",
                            successDescription: "The worker can start execution immediately."
                          });
                        }}
                      >
                        {pendingAction === "fund" ? "Funding..." : "Fund escrow"}
                      </Button>
                    ) : null}

                    {selectedTask.status === "escrow_created" && isWorker ? (
                      <Button
                        variant="secondary"
                        disabled={pendingAction === "start"}
                        onClick={() => {
                          const payload = { notes: notes || undefined };
                          const body = JSON.stringify(payload);
                          void runSignedAction({
                            actionLabel: "start",
                            apiPath: `/api/v1/tasks/${selectedTask.id}/start`,
                            body,
                            execute: (auth) => startTaskWork(selectedTask.id, payload, auth),
                            successTitle: "Work started",
                            successDescription: "The task is now in progress."
                          });
                        }}
                      >
                        {pendingAction === "start" ? "Starting..." : "Start work"}
                      </Button>
                    ) : null}

                    {selectedTask.status === "in_progress" && isWorker ? (
                      <>
                        <label className="grid gap-2 text-sm text-white/70">
                          Deliverable URI
                          <input
                            className="min-h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none"
                            placeholder="ipfs://... or https://..."
                            value={deliverableUri}
                            onChange={(event) => setDeliverableUri(event.target.value)}
                          />
                        </label>
                        <Button
                          variant="secondary"
                          disabled={pendingAction === "submit"}
                          onClick={() => {
                            const payload = {
                              deliverable_uri: deliverableUri || undefined,
                              notes: notes || undefined,
                              output_data: deliverableUri ? { deliverable_uri: deliverableUri } : undefined
                            };
                            const body = JSON.stringify(payload);
                            void runSignedAction({
                              actionLabel: "submit",
                              apiPath: `/api/v1/tasks/${selectedTask.id}/submit`,
                              body,
                              execute: (auth) => submitTaskWork(selectedTask.id, payload, auth),
                              successTitle: "Work submitted",
                              successDescription: "The requester can now review and release payment."
                            });
                          }}
                        >
                          {pendingAction === "submit" ? "Submitting..." : "Submit work"}
                        </Button>
                      </>
                    ) : null}

                    {selectedTask.status === "submitted" && isRequester ? (
                      <>
                        <label className="grid gap-2 text-sm text-white/70">
                          Feedback
                          <textarea
                            className="min-h-[92px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                            placeholder="Feedback that will be included in the reputation history"
                            value={feedback}
                            onChange={(event) => setFeedback(event.target.value)}
                          />
                        </label>
                        <label className="grid gap-2 text-sm text-white/70">
                          Rating ({rating})
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={rating}
                            onChange={(event) => setRating(Number(event.target.value))}
                          />
                        </label>
                        <Button
                          variant="success"
                          disabled={pendingAction === "approve"}
                          onClick={() => {
                            const payload = { rating, feedback: feedback || undefined };
                            const body = JSON.stringify(payload);
                            void runSignedAction({
                              actionLabel: "approve",
                              apiPath: `/api/v1/tasks/${selectedTask.id}/approve`,
                              body,
                              execute: (auth) => approveTaskResult(selectedTask.id, payload, auth),
                              successTitle: "Payment released",
                              successDescription: "Escrow was settled and reputation history was updated."
                            });
                          }}
                        >
                          {pendingAction === "approve" ? "Releasing..." : "Approve and release payment"}
                        </Button>
                      </>
                    ) : null}

                    {wallet.address &&
                    [selectedTask.requesterAddress.toLowerCase(), selectedTask.workerAddress.toLowerCase()].includes(
                      wallet.address.toLowerCase()
                    ) &&
                    !["completed", "cancelled"].includes(selectedTask.status) ? (
                      <>
                        <label className="grid gap-2 text-sm text-white/70">
                          Dispute reason
                          <textarea
                            className="min-h-[92px] rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                            placeholder="Describe the delivery or settlement issue"
                            value={disputeReason}
                            onChange={(event) => setDisputeReason(event.target.value)}
                          />
                        </label>
                        <Button
                          variant="secondary"
                          disabled={pendingAction === "dispute" || disputeReason.trim().length < 10}
                          onClick={() => {
                            const payload = { reason: disputeReason.trim() };
                            const body = JSON.stringify(payload);
                            void runSignedAction({
                              actionLabel: "dispute",
                              apiPath: `/api/v1/tasks/${selectedTask.id}/dispute`,
                              body,
                              execute: (auth) => disputeTask(selectedTask.id, payload, auth),
                              successTitle: "Dispute opened",
                              successDescription: "The task has been moved into the disputed state."
                            });
                          }}
                        >
                          {pendingAction === "dispute" ? "Opening dispute..." : "Raise dispute"}
                        </Button>
                      </>
                    ) : null}
                  </div>
                </Card>
              </div>
            </>
          ) : (
            <p className="text-white/60">Select a task to inspect its lifecycle.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
