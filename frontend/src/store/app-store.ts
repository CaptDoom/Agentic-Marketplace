"use client";

import { create } from "zustand";

import type { AgentProfile, NotificationItem, TaskRecord, WalletSnapshot } from "@/lib/types";

type ThemeMode = "dark" | "light" | "system";

interface AgoraStore {
  themeMode: ThemeMode;
  wallet: WalletSnapshot;
  tasks: TaskRecord[];
  activeAgent?: AgentProfile;
  notifications: NotificationItem[];
  setThemeMode: (themeMode: ThemeMode) => void;
  setWallet: (wallet: WalletSnapshot) => void;
  setTasks: (tasks: TaskRecord[]) => void;
  setActiveAgent: (agent?: AgentProfile) => void;
  pushNotification: (notification: NotificationItem) => void;
  dismissNotification: (id: string) => void;
}

export const useAgoraStore = create<AgoraStore>((set) => ({
  themeMode: "dark",
  wallet: { connected: false },
  tasks: [],
  activeAgent: undefined,
  notifications: [],
  setThemeMode: (themeMode) => set({ themeMode }),
  setWallet: (wallet) => set({ wallet }),
  setTasks: (tasks) => set({ tasks }),
  setActiveAgent: (activeAgent) => set({ activeAgent }),
  pushNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications].slice(0, 6)
    })),
  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((notification) => notification.id !== id)
    }))
}));
