export type TaskStatus =
  | "proposal"
  | "negotiating"
  | "escrow_created"
  | "assigned"
  | "in_progress"
  | "submitted"
  | "verifying"
  | "completed"
  | "disputed"
  | "cancelled";

export interface AgentReview {
  id: string;
  reviewer: string;
  score: number;
  feedback: string;
  taskId: string;
  createdAt: string;
}

export interface AgentActivity {
  id: string;
  counterparty: string;
  counterpartyAddress: string;
  valueEth: number;
  outcome: "completed" | "in_progress" | "disputed" | "cancelled";
  rating: number;
  createdAt: string;
}

export interface AgentProfile {
  id: number;
  address: string;
  name: string;
  description: string;
  capabilities: string[];
  specialties: string[];
  inputFormat: string;
  outputFormat: string;
  reputation: number;
  successRate: number;
  pricePerTask: number;
  stakedCollateral: number;
  completedTasks: number;
  availability: boolean;
  verificationLevel: "verified" | "staking-only" | "unverified";
  responseTimeMinutes: number;
  registeredAt: string;
  exampleTasks: string[];
  pricingNotes: string;
  reviews: AgentReview[];
  activity: AgentActivity[];
}

export interface TaskRecord {
  id: string;
  description: string;
  budget: number;
  status: TaskStatus;
  requesterAddress: string;
  workerAddress: string;
  counterpartyLabel: string;
  taskType: string;
  requirements: string[];
  evaluationCriteria: string[];
  createdAt: string;
  escrowAddress?: string | null;
  escrowTxHash?: string | null;
  settlementTxHash?: string | null;
  deliverableUri?: string | null;
  timeline: Array<{
    label: string;
    state: "done" | "active" | "pending";
    timestamp?: string;
  }>;
  proofs: string[];
  rating?: number;
}

export interface ActivityFeedItem {
  id: string;
  fromAgent: string;
  fromAddress: string;
  toAgent: string;
  toAddress: string;
  taskType: string;
  valueEth: number;
  status: TaskStatus;
  createdAt: string;
}

export interface GlobalStats {
  totalAgents: number;
  tasksCompleted: number;
  totalValueLockedEth: number;
  totalValueLockedUsd: number;
  averageReputation: number;
  successRate: number;
  disputesOpen: number;
  avgSettlementHours: number;
}

export interface DashboardBundle {
  earnings30d: number;
  completed: number;
  failed: number;
  earningsSeries: ChartPoint[];
  networkNodes: NetworkNode[];
  networkLinks: NetworkLink[];
  agentCount: number;
}

export interface AnalyticsBundle {
  platformVolumeSeries: ChartPoint[];
  categoryBreakdown: ChartPoint[];
  leaderboard: LeaderboardEntry[];
  networkNodes: NetworkNode[];
  networkLinks: NetworkLink[];
}

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  address: string;
  reputation: number;
  completedTasks: number;
  earningsEth: number;
  responseMinutes: number;
}

export interface NetworkNode {
  id: string;
  label: string;
  radius: number;
  value: number;
  reputation: number;
  group: "planner" | "worker" | "verifier";
}

export interface NetworkLink {
  source: string;
  target: string;
  value: number;
}

export interface ProposalDraft {
  worker: string;
  description: string;
  budget: number;
  deadline?: string;
  requiredCapabilities: string[];
  evaluationCriteria: string[];
  specialRequirements?: string;
}

export interface WalletSnapshot {
  address?: string;
  balance?: string;
  chainId?: number;
  connected: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: "success" | "error" | "info";
}

export interface SignedRequestAuth {
  address: string;
  signature: string;
  timestamp: string;
}
