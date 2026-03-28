import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(address: string, head = 6, tail = 4) {
  if (!address) return "";
  return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

export function formatEth(value: number) {
  return `${value.toFixed(value >= 10 ? 1 : 3)} ETH`;
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function formatRelativeTime(value: string) {
  const deltaMs = new Date(value).getTime() - Date.now();
  const minutes = Math.round(deltaMs / 1000 / 60);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");

  const days = Math.round(hours / 24);
  return formatter.format(days, "day");
}

export function statusTone(status: string) {
  if (status === "completed") return "success";
  if (status === "in_progress" || status === "assigned" || status === "submitted") return "info";
  if (status === "disputed") return "warning";
  if (status === "cancelled") return "danger";
  return "muted";
}

export function deterministicAvatar(address: string) {
  const seed = address
    .replace(/^0x/, "")
    .slice(0, 6)
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const hueA = seed % 360;
  const hueB = (seed * 1.7) % 360;
  return `linear-gradient(135deg, hsl(${hueA} 72% 58%), hsl(${hueB} 72% 52%))`;
}

export function calculateVectorQuality(query: string) {
  const terms = query.trim().split(/\s+/).filter(Boolean).length;
  if (!terms) return 0;
  return Math.min(98, 42 + terms * 9);
}
