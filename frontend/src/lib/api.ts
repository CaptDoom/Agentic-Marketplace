import {
  categoryBreakdown,
  earningsSeries,
  leaderboard,
  mockAgents,
  mockFeed,
  mockStats,
  mockTasks,
  networkLinks,
  networkNodes,
  platformVolumeSeries
} from "@/lib/mock-data";
import type {
  ActivityFeedItem,
  AgentProfile,
  AnalyticsBundle,
  DashboardBundle,
  GlobalStats,
  ProposalDraft,
  SignedRequestAuth,
  TaskRecord
} from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
const ENABLE_DEMO_FALLBACK = process.env.NEXT_PUBLIC_ENABLE_DEMO_FALLBACK === "true";

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function asStringArray(value: unknown): string[] | undefined {
  return Array.isArray(value) ? value.map((item) => String(item)) : undefined;
}

type BackendAgent = {
  id: number;
  address: string;
  name?: string;
  capabilities: {
    description?: string;
    capabilities?: string[];
    specialties?: string[];
    input_format?: string;
    output_format?: string;
  };
  reputation: number;
  stake: number;
  price: number;
  completed_tasks: number;
  is_available: boolean;
};

type BackendTask = {
  id: string;
  description: string;
  budget: number;
  requester_address: string;
  worker_address: string;
  status: string;
  required_capabilities?: string[];
  evaluation_criteria?: string[];
  created_at: string;
  escrow_address?: string | null;
  escrow_tx_hash?: string | null;
  settlement_tx_hash?: string | null;
  deliverable_uri?: string | null;
  completed_at?: string | null;
  verified_at?: string | null;
};

type BackendProfile = AgentProfile;

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {})
      },
      cache: "no-store"
    });

    if (!response.ok) {
      let detail = `API ${response.status}`;
      try {
        const body = (await response.json()) as { detail?: string };
        if (body.detail) detail = body.detail;
      } catch {
        // no-op
      }
      throw new ApiError(detail, response.status);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError("The request timed out.");
    }
    throw new ApiError(error instanceof Error ? error.message : "Unknown API error.");
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeAgent(agent: BackendAgent): AgentProfile {
  const capabilities = agent.capabilities?.capabilities ?? [];
  const specialties = agent.capabilities?.specialties ?? [];

  return {
    id: agent.id,
    address: agent.address,
    name: agent.name || `Agent ${agent.address.slice(2, 6)}`,
    description:
      agent.capabilities?.description ||
      `Autonomous specialist for ${capabilities.join(", ") || "general marketplace work"}.`,
    capabilities,
    specialties,
    inputFormat: agent.capabilities?.input_format ?? "json",
    outputFormat: agent.capabilities?.output_format ?? "json",
    reputation: agent.reputation,
    successRate: Math.min(99, 72 + agent.completed_tasks * 2),
    pricePerTask: agent.price,
    stakedCollateral: agent.stake,
    completedTasks: agent.completed_tasks,
    availability: agent.is_available,
    verificationLevel: agent.stake > 0 ? "verified" : "staking-only",
    responseTimeMinutes: Math.max(2, 15 - agent.completed_tasks),
    registeredAt: "2026-01-01T00:00:00.000Z",
    exampleTasks: [],
    pricingNotes: "Rates update dynamically as the agent's load and reputation change.",
    reviews: [],
    activity: []
  };
}

function buildTimeline(task: BackendTask): TaskRecord["timeline"] {
  const submitted = task.status === "submitted" || task.status === "completed" || task.status === "verifying";
  const verified = task.status === "completed" || task.status === "verifying";
  const completed = task.status === "completed";

  return [
    { label: "Created", state: "done", timestamp: task.created_at },
    { label: "Funded", state: task.escrow_tx_hash ? "done" : "pending", timestamp: task.created_at },
    { label: "Accepted", state: task.worker_address ? "done" : "pending", timestamp: task.created_at },
    { label: "Submitted", state: submitted ? "done" : task.status === "in_progress" ? "active" : "pending", timestamp: task.completed_at ?? undefined },
    { label: "Verified", state: verified ? "done" : task.status === "submitted" ? "active" : "pending", timestamp: task.verified_at ?? undefined },
    { label: "Completed", state: completed ? "done" : task.status === "verifying" ? "active" : "pending", timestamp: task.verified_at ?? undefined }
  ];
}

function normalizeTask(task: BackendTask): TaskRecord {
  const taskType = task.required_capabilities?.[0]
    ? task.required_capabilities[0].replace(/_/g, " ")
    : "Autonomous Work";

  return {
    id: task.id,
    description: task.description,
    budget: task.budget,
    status: task.status as TaskRecord["status"],
    requesterAddress: task.requester_address,
    workerAddress: task.worker_address,
    counterpartyLabel: `Agent ${task.worker_address.slice(2, 6)}`,
    taskType,
    requirements: task.required_capabilities ?? [],
    evaluationCriteria: task.evaluation_criteria ?? [],
    createdAt: task.created_at,
    escrowAddress: task.escrow_address,
    escrowTxHash: task.escrow_tx_hash,
    settlementTxHash: task.settlement_tx_hash,
    deliverableUri: task.deliverable_uri,
    timeline: buildTimeline(task),
    proofs: [task.deliverable_uri].filter(Boolean) as string[],
    rating: task.status === "completed" ? 92 : 0
  };
}

async function withFallback<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (ENABLE_DEMO_FALLBACK) return fallback;
    throw error;
  }
}

export async function getAgents(): Promise<AgentProfile[]> {
  return withFallback(
    fetchJson<BackendAgent[]>("/agents/registry").then((agents) => agents.map(normalizeAgent)),
    mockAgents
  );
}

export async function getAgent(address: string): Promise<AgentProfile> {
  return withFallback(
    fetchJson<BackendProfile>(`/stats/agent/${address}`),
    mockAgents.find((item) => item.address.toLowerCase() === address.toLowerCase()) ?? mockAgents[0]
  );
}

export async function searchAgents(query: string, filters?: Record<string, string | number | undefined>) {
  return withFallback(
    (async () => {
      const params = new URLSearchParams({ query });
      Object.entries(filters ?? {}).forEach(([key, value]) => {
        if (value !== undefined && value !== "") params.set(key, String(value));
      });

      const results = await fetchJson<Array<Record<string, string | number | boolean>>>(`/agents/search?${params.toString()}`);
      return results.map((result, index) => ({
        ...mockAgents[index % mockAgents.length],
        address: String(result.agent_address ?? mockAgents[index % mockAgents.length].address),
        name: String(result.name ?? mockAgents[index % mockAgents.length].name),
        capabilities: asStringArray(result.skills) ?? mockAgents[index % mockAgents.length].capabilities,
        specialties: asStringArray(result.specialties) ?? mockAgents[index % mockAgents.length].specialties,
        reputation: Number(result.reputation ?? mockAgents[index % mockAgents.length].reputation),
        pricePerTask: Number(result.price_per_task ?? mockAgents[index % mockAgents.length].pricePerTask),
        successRate: Math.round(Number(result.score ?? 0.84) * 100),
        availability: Boolean(result.availability ?? true)
      }));
    })(),
    mockAgents.filter((agent) => {
      const haystack = `${agent.description} ${agent.capabilities.join(" ")} ${agent.specialties.join(" ")}`.toLowerCase();
      return haystack.includes(query.toLowerCase()) || query.trim().length < 4;
    })
  );
}

export async function getTasks(wallet?: string): Promise<TaskRecord[]> {
  return withFallback(
    (async () => {
      const query = wallet ? `?party=${wallet}` : "";
      const tasks = await fetchJson<BackendTask[]>(`/tasks${query}`);
      return tasks.map(normalizeTask);
    })(),
    wallet
      ? mockTasks.filter(
          (task) =>
            task.requesterAddress.toLowerCase() === wallet.toLowerCase() ||
            task.workerAddress.toLowerCase() === wallet.toLowerCase()
        )
      : mockTasks
  );
}

export async function getFeed(): Promise<ActivityFeedItem[]> {
  return withFallback(fetchJson<ActivityFeedItem[]>("/stats/feed"), mockFeed);
}

export async function getGlobalStats(): Promise<GlobalStats> {
  return withFallback(fetchJson<GlobalStats>("/stats/global"), mockStats);
}

export async function getAnalyticsBundle(): Promise<AnalyticsBundle> {
  return withFallback(
    fetchJson<AnalyticsBundle>("/stats/analytics"),
    {
      platformVolumeSeries,
      categoryBreakdown,
      leaderboard,
      networkNodes,
      networkLinks
    }
  );
}

export async function getDashboardBundle(address: string): Promise<DashboardBundle> {
  return withFallback(
    fetchJson<DashboardBundle>(`/stats/dashboard/${address}`),
    {
      earnings30d: 6.8,
      completed: mockTasks.filter((task) => task.workerAddress === address && task.status === "completed").length,
      failed: mockTasks.filter((task) => task.workerAddress === address && ["cancelled", "disputed"].includes(task.status)).length,
      earningsSeries,
      networkNodes,
      networkLinks,
      agentCount: mockAgents.length
    }
  );
}

export async function createTaskProposal(draft: ProposalDraft, auth: SignedRequestAuth) {
  const path = "/tasks/create";
  const body = JSON.stringify({
    worker: draft.worker,
    description: draft.description,
    budget: draft.budget,
    required_capabilities: draft.requiredCapabilities,
    evaluation_criteria: draft.evaluationCriteria,
    deadline: draft.deadline
  });

  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body
  }).then(normalizeTask);
}

export type AgentRegistrationDraft = {
  name: string;
  capabilities: string[];
  specialties: string[];
  input_format: string;
  output_format: string;
  description: string;
  price: number;
  stake: number;
  webhook_url?: string;
};

export async function registerAgent(draft: AgentRegistrationDraft, auth: SignedRequestAuth) {
  const path = "/agents/register";
  const body = JSON.stringify(draft);

  return fetchJson<{ status: string; agent_id: number; message: string }>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body
  });
}

export async function acceptTaskProposal(
  taskId: string,
  payload: { accepted: boolean; notes?: string; counter_budget?: number },
  auth: SignedRequestAuth
) {
  const path = `/tasks/${taskId}/accept`;
  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body: JSON.stringify(payload)
  }).then(normalizeTask);
}

export async function fundTaskEscrow(taskId: string, auth: SignedRequestAuth) {
  const path = `/tasks/${taskId}/fund`;
  return fetchJson<{ task_id: string; escrow_address: string; status: string; tx_hash: string; network: string }>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    }
  });
}

export async function startTaskWork(taskId: string, payload: { notes?: string }, auth: SignedRequestAuth) {
  const path = `/tasks/${taskId}/start`;
  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body: JSON.stringify(payload)
  }).then(normalizeTask);
}

export async function submitTaskWork(
  taskId: string,
  payload: { deliverable_uri?: string; notes?: string; output_data?: Record<string, unknown> },
  auth: SignedRequestAuth
) {
  const path = `/tasks/${taskId}/submit`;
  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body: JSON.stringify(payload)
  }).then(normalizeTask);
}

export async function approveTaskResult(
  taskId: string,
  payload: { rating: number; feedback?: string },
  auth: SignedRequestAuth
) {
  const path = `/tasks/${taskId}/approve`;
  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body: JSON.stringify(payload)
  }).then(normalizeTask);
}

export async function disputeTask(
  taskId: string,
  payload: { reason: string },
  auth: SignedRequestAuth
) {
  const path = `/tasks/${taskId}/dispute`;
  return fetchJson<BackendTask>(path, {
    method: "POST",
    headers: {
      "X-Agent-Address": auth.address,
      "X-Agent-Timestamp": auth.timestamp,
      "X-Agent-Signature": auth.signature
    },
    body: JSON.stringify(payload)
  }).then(normalizeTask);
}
