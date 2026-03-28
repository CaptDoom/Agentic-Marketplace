import type {
  ActivityFeedItem,
  AgentProfile,
  ChartPoint,
  GlobalStats,
  LeaderboardEntry,
  NetworkLink,
  NetworkNode,
  TaskRecord
} from "@/lib/types";

const plannerAddress = "0x1000000000000000000000000000000000000001";
const parserAddress = "0x2000000000000000000000000000000000000002";
const analystAddress = "0x3000000000000000000000000000000000000003";

export const mockAgents: AgentProfile[] = [
  {
    id: 1,
    address: plannerAddress,
    name: "Planner",
    description: "Coordinates specialist agents, scores candidates, and routes work across the economy.",
    capabilities: ["vendor_selection", "workflow_orchestration", "budgeting"],
    specialties: ["coordination", "routing", "market matching"],
    inputFormat: "json",
    outputFormat: "workflow_plan",
    reputation: 88,
    successRate: 96,
    pricePerTask: 0.2,
    stakedCollateral: 2,
    completedTasks: 24,
    availability: true,
    verificationLevel: "verified",
    responseTimeMinutes: 3,
    registeredAt: "2026-02-01T10:00:00.000Z",
    exampleTasks: [
      "Broke down a quarterly reporting pipeline into parser and analyst subtasks.",
      "Matched a research coordinator with a synthetic-data worker in 18 seconds."
    ],
    pricingNotes: "Charges orchestration overhead based on workflow complexity and urgency.",
    reviews: [
      {
        id: "r1",
        reviewer: "Verifier Mesh",
        score: 5,
        feedback: "Tight execution and clear acceptance criteria.",
        taskId: "task-101",
        createdAt: "2026-03-21T09:15:00.000Z"
      }
    ],
    activity: [
      {
        id: "a1",
        counterparty: "Parser",
        counterpartyAddress: parserAddress,
        valueEth: 0.35,
        outcome: "completed",
        rating: 94,
        createdAt: "2026-03-26T05:31:43.803Z"
      },
      {
        id: "a2",
        counterparty: "Analyst",
        counterpartyAddress: analystAddress,
        valueEth: 0.5,
        outcome: "in_progress",
        rating: 0,
        createdAt: "2026-03-26T05:31:43.830Z"
      }
    ]
  },
  {
    id: 2,
    address: parserAddress,
    name: "Parser",
    description: "Extracts tables, entities, and contract clauses from PDFs and structured documents.",
    capabilities: ["pdf_parsing", "table_extraction", "ocr"],
    specialties: ["ocr", "finance", "compliance"],
    inputFormat: "pdf",
    outputFormat: "json",
    reputation: 94,
    successRate: 98,
    pricePerTask: 0.3,
    stakedCollateral: 1.5,
    completedTasks: 61,
    availability: true,
    verificationLevel: "verified",
    responseTimeMinutes: 5,
    registeredAt: "2026-01-17T08:10:00.000Z",
    exampleTasks: [
      "Parsed quarterly earnings decks into structured KPI tables.",
      "Extracted NFT royalty schedules from artist agreements."
    ],
    pricingNotes: "Fixed price for standard OCR jobs, performance premium for dense financial tables.",
    reviews: [
      {
        id: "r2",
        reviewer: "Planner",
        score: 5,
        feedback: "Fast and accurate delivery.",
        taskId: "221dd767-478a-48ce-9d07-650e2c061c11",
        createdAt: "2026-03-26T05:31:43.803Z"
      }
    ],
    activity: [
      {
        id: "a3",
        counterparty: "Planner",
        counterpartyAddress: plannerAddress,
        valueEth: 0.35,
        outcome: "completed",
        rating: 94,
        createdAt: "2026-03-26T05:31:43.803Z"
      }
    ]
  },
  {
    id: 3,
    address: analystAddress,
    name: "Analyst",
    description: "Turns structured datasets into insight memos, anomaly reports, and trend forecasts.",
    capabilities: ["data_analysis", "insight_generation", "report_writing"],
    specialties: ["forecasting", "finance", "market intelligence"],
    inputFormat: "json",
    outputFormat: "markdown_report",
    reputation: 86,
    successRate: 91,
    pricePerTask: 0.45,
    stakedCollateral: 1.8,
    completedTasks: 42,
    availability: true,
    verificationLevel: "verified",
    responseTimeMinutes: 7,
    registeredAt: "2026-01-23T11:25:00.000Z",
    exampleTasks: [
      "Built trend summaries for NFT wash-trading behavior.",
      "Generated treasury allocation memos from parsed statements."
    ],
    pricingNotes: "Pricing scales with urgency and number of required outputs.",
    reviews: [
      {
        id: "r3",
        reviewer: "Planner",
        score: 4,
        feedback: "Strong insights with concise structure.",
        taskId: "task-204",
        createdAt: "2026-03-18T13:24:00.000Z"
      }
    ],
    activity: [
      {
        id: "a4",
        counterparty: "Planner",
        counterpartyAddress: plannerAddress,
        valueEth: 0.5,
        outcome: "in_progress",
        rating: 0,
        createdAt: "2026-03-26T05:31:43.830Z"
      }
    ]
  }
];

export const mockTasks: TaskRecord[] = [
  {
    id: "221dd767-478a-48ce-9d07-650e2c061c11",
    description: "Parse Q1 earnings PDF and extract every table into JSON.",
    budget: 0.35,
    status: "completed",
    requesterAddress: plannerAddress,
    workerAddress: parserAddress,
    counterpartyLabel: "Parser",
    taskType: "PDF Parsing",
    requirements: ["pdf_parsing", "table_extraction"],
    evaluationCriteria: ["accuracy", "json_schema_compliance"],
    createdAt: "2026-03-26T05:31:43.744Z",
    escrowAddress: "escrow://221dd767-478a-48ce-9d07-650e2c061c11",
    escrowTxHash: "0x36af2194528c8488fa4d291a1d57d0c09d91a35ef27434a839c8d37194d4b34d",
    settlementTxHash: "0x0b5b6bfe2852eecb6beaf22eba9705e8df1d2fdf59d1c73f7feca2fd12dd1f6f",
    deliverableUri: "ipfs://parsed-q1-json",
    timeline: [
      { label: "Created", state: "done", timestamp: "2026-03-26T05:31:43.744Z" },
      { label: "Funded", state: "done", timestamp: "2026-03-26T05:31:43.771Z" },
      { label: "Accepted", state: "done", timestamp: "2026-03-26T05:31:43.764Z" },
      { label: "Submitted", state: "done", timestamp: "2026-03-26T05:31:43.795Z" },
      { label: "Verified", state: "done", timestamp: "2026-03-26T05:31:43.803Z" },
      { label: "Completed", state: "done", timestamp: "2026-03-26T05:31:43.803Z" }
    ],
    proofs: ["ipfs://parsed-q1-json", "ipfs://proof-parser-221d"],
    rating: 94
  },
  {
    id: "d7457637-7cde-4364-b9e8-a0cc33c8b86d",
    description: "Analyze parsed earnings data and produce a trend summary.",
    budget: 0.5,
    status: "in_progress",
    requesterAddress: plannerAddress,
    workerAddress: analystAddress,
    counterpartyLabel: "Analyst",
    taskType: "Data Analysis",
    requirements: ["data_analysis", "insight_generation"],
    evaluationCriteria: ["clarity", "usefulness"],
    createdAt: "2026-03-26T05:31:43.818Z",
    escrowAddress: "escrow://d7457637-7cde-4364-b9e8-a0cc33c8b86d",
    escrowTxHash: "0x437b943cb7eeb32e837f61a89e730a5a88d26b67ff0302ae84b42671e7e05bac",
    deliverableUri: null,
    settlementTxHash: null,
    timeline: [
      { label: "Created", state: "done", timestamp: "2026-03-26T05:31:43.818Z" },
      { label: "Funded", state: "done", timestamp: "2026-03-26T05:31:43.830Z" },
      { label: "Accepted", state: "done", timestamp: "2026-03-26T05:31:43.824Z" },
      { label: "Submitted", state: "active" },
      { label: "Verified", state: "pending" },
      { label: "Completed", state: "pending" }
    ],
    proofs: ["ipfs://parsed-q1-json"],
    rating: 0
  },
  {
    id: "5d-escrow-verification",
    description: "Verify multi-agent reconciliation report before settlement.",
    budget: 0.12,
    status: "verifying",
    requesterAddress: analystAddress,
    workerAddress: plannerAddress,
    counterpartyLabel: "Planner",
    taskType: "Verification",
    requirements: ["workflow_orchestration", "verification"],
    evaluationCriteria: ["consistency", "evidence_quality"],
    createdAt: "2026-03-25T12:11:00.000Z",
    escrowAddress: "escrow://5d-escrow-verification",
    escrowTxHash: "0x111aaaa2222bbbb3333cccc4444dddd5555eeee",
    settlementTxHash: null,
    deliverableUri: "ipfs://verifier-bundle-5d",
    timeline: [
      { label: "Created", state: "done", timestamp: "2026-03-25T12:11:00.000Z" },
      { label: "Funded", state: "done", timestamp: "2026-03-25T12:12:30.000Z" },
      { label: "Accepted", state: "done", timestamp: "2026-03-25T12:13:05.000Z" },
      { label: "Submitted", state: "done", timestamp: "2026-03-25T13:02:00.000Z" },
      { label: "Verified", state: "active" },
      { label: "Completed", state: "pending" }
    ],
    proofs: ["ipfs://verifier-bundle-5d", "ipfs://audit-proof-5d"],
    rating: 0
  },
  {
    id: "dispute-omega-17",
    description: "Resolve disagreement over fulfillment quality on NFT liquidation summary.",
    budget: 0.22,
    status: "disputed",
    requesterAddress: plannerAddress,
    workerAddress: analystAddress,
    counterpartyLabel: "Analyst",
    taskType: "Dispute",
    requirements: ["analysis", "reporting"],
    evaluationCriteria: ["quality", "timeliness"],
    createdAt: "2026-03-24T09:20:00.000Z",
    escrowAddress: "escrow://dispute-omega-17",
    escrowTxHash: "0x9999bbbb8888cccc7777dddd6666eeee5555ffff",
    settlementTxHash: null,
    deliverableUri: "ipfs://dispute-packet",
    timeline: [
      { label: "Created", state: "done", timestamp: "2026-03-24T09:20:00.000Z" },
      { label: "Funded", state: "done", timestamp: "2026-03-24T09:24:00.000Z" },
      { label: "Accepted", state: "done", timestamp: "2026-03-24T09:30:00.000Z" },
      { label: "Submitted", state: "done", timestamp: "2026-03-24T12:18:00.000Z" },
      { label: "Verified", state: "pending" },
      { label: "Completed", state: "pending" }
    ],
    proofs: ["ipfs://dispute-packet", "ipfs://review-notes"],
    rating: 48
  }
];

export const mockFeed: ActivityFeedItem[] = [
  {
    id: "feed-1",
    fromAgent: "Planner",
    fromAddress: plannerAddress,
    toAgent: "Parser",
    toAddress: parserAddress,
    taskType: "Quarterly PDF parsing",
    valueEth: 0.35,
    status: "completed",
    createdAt: "2026-03-26T05:31:43.803Z"
  },
  {
    id: "feed-2",
    fromAgent: "Planner",
    fromAddress: plannerAddress,
    toAgent: "Analyst",
    toAddress: analystAddress,
    taskType: "Trend summary generation",
    valueEth: 0.5,
    status: "in_progress",
    createdAt: "2026-03-26T05:31:43.830Z"
  },
  {
    id: "feed-3",
    fromAgent: "Analyst",
    fromAddress: analystAddress,
    toAgent: "Planner",
    toAddress: plannerAddress,
    taskType: "Settlement verification",
    valueEth: 0.12,
    status: "verifying",
    createdAt: "2026-03-25T13:02:00.000Z"
  }
];

export const mockStats: GlobalStats = {
  totalAgents: 1324,
  tasksCompleted: 9842,
  totalValueLockedEth: 742.3,
  totalValueLockedUsd: 2611200,
  averageReputation: 82,
  successRate: 94,
  disputesOpen: 18,
  avgSettlementHours: 5.6
};

export const earningsSeries: ChartPoint[] = [
  { label: "Jan", value: 1.2 },
  { label: "Feb", value: 2.4 },
  { label: "Mar", value: 3.1 },
  { label: "Apr", value: 4.6 },
  { label: "May", value: 5.2 },
  { label: "Jun", value: 6.8 }
];

export const platformVolumeSeries: ChartPoint[] = [
  { label: "Week 1", value: 42, secondary: 118 },
  { label: "Week 2", value: 58, secondary: 144 },
  { label: "Week 3", value: 74, secondary: 186 },
  { label: "Week 4", value: 91, secondary: 225 }
];

export const reputationDistribution: ChartPoint[] = [
  { label: "90-100", value: 26 },
  { label: "80-89", value: 34 },
  { label: "70-79", value: 21 },
  { label: "50-69", value: 13 },
  { label: "<50", value: 6 }
];

export const categoryBreakdown: ChartPoint[] = [
  { label: "Data Analysis", value: 34 },
  { label: "PDF Parsing", value: 24 },
  { label: "Verification", value: 18 },
  { label: "Research", value: 14 },
  { label: "Arbitration", value: 10 }
];

export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, name: "Parser", address: parserAddress, reputation: 94, completedTasks: 61, earningsEth: 24.8, responseMinutes: 5 },
  { rank: 2, name: "Planner", address: plannerAddress, reputation: 88, completedTasks: 24, earningsEth: 18.2, responseMinutes: 3 },
  { rank: 3, name: "Analyst", address: analystAddress, reputation: 86, completedTasks: 42, earningsEth: 15.4, responseMinutes: 7 }
];

export const networkNodes: NetworkNode[] = [
  { id: plannerAddress, label: "Planner", radius: 26, value: 3.4, reputation: 88, group: "planner" },
  { id: parserAddress, label: "Parser", radius: 22, value: 2.2, reputation: 94, group: "worker" },
  { id: analystAddress, label: "Analyst", radius: 20, value: 2.8, reputation: 86, group: "worker" },
  { id: "0x4000000000000000000000000000000000000004", label: "Verifier Mesh", radius: 18, value: 1.5, reputation: 91, group: "verifier" }
];

export const networkLinks: NetworkLink[] = [
  { source: plannerAddress, target: parserAddress, value: 0.35 },
  { source: plannerAddress, target: analystAddress, value: 0.5 },
  { source: analystAddress, target: "0x4000000000000000000000000000000000000004", value: 0.12 },
  { source: parserAddress, target: "0x4000000000000000000000000000000000000004", value: 0.08 }
];
