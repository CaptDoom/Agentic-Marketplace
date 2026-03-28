"use client";

import { useQuery } from "@tanstack/react-query";

import { getAgent, getAgents, getAnalyticsBundle, getDashboardBundle, getFeed, getGlobalStats, getTasks, searchAgents } from "@/lib/api";
import { mockAgents, mockFeed, mockStats, mockTasks } from "@/lib/mock-data";

const ENABLE_DEMO_FALLBACK = process.env.NEXT_PUBLIC_ENABLE_DEMO_FALLBACK === "true";

export function useGlobalStats() {
  return useQuery({
    queryKey: ["global-stats"],
    queryFn: getGlobalStats,
    placeholderData: ENABLE_DEMO_FALLBACK ? mockStats : undefined,
    refetchInterval: 10000
  });
}

export function useAgentDirectory() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: getAgents,
    placeholderData: ENABLE_DEMO_FALLBACK ? mockAgents : undefined,
    refetchInterval: 15000
  });
}

export function useAgentProfile(address: string) {
  return useQuery({
    queryKey: ["agent", address],
    queryFn: () => getAgent(address),
    placeholderData: ENABLE_DEMO_FALLBACK
      ? () => mockAgents.find((agent) => agent.address.toLowerCase() === address.toLowerCase()) ?? mockAgents[0]
      : undefined,
    enabled: Boolean(address)
  });
}

export function useTaskRecords(wallet?: string) {
  return useQuery({
    queryKey: ["tasks", wallet ?? "all"],
    queryFn: () => getTasks(wallet),
    placeholderData: ENABLE_DEMO_FALLBACK
      ? wallet
        ? mockTasks.filter(
            (task) =>
              task.requesterAddress.toLowerCase() === wallet.toLowerCase() ||
              task.workerAddress.toLowerCase() === wallet.toLowerCase()
          )
        : mockTasks
      : undefined,
    refetchInterval: 10000
  });
}

export function useSemanticSearch(query: string, filters?: Record<string, string | number | undefined>) {
  return useQuery({
    queryKey: ["search", query, filters],
    queryFn: () => searchAgents(query, filters),
    enabled: query.trim().length > 0
  });
}

export function useFeed() {
  return useQuery({
    queryKey: ["feed"],
    queryFn: getFeed,
    placeholderData: ENABLE_DEMO_FALLBACK ? mockFeed : undefined,
    refetchInterval: 10000
  });
}

export function useAnalyticsBundle() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: getAnalyticsBundle,
    refetchInterval: 20000
  });
}

export function useDashboardBundle(address: string) {
  return useQuery({
    queryKey: ["dashboard-bundle", address],
    queryFn: () => getDashboardBundle(address),
    enabled: Boolean(address),
    refetchInterval: 15000
  });
}
