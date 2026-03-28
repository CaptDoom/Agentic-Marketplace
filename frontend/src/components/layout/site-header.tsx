"use client";

import { Activity, BarChart3, BriefcaseBusiness, LayoutDashboard, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ConnectWalletButton } from "@/components/layout/connect-wallet-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { OfflineIndicator } from "@/components/ui/offline-indicator";
import { cn } from "@/lib/utils";
import { useAgoraStore } from "@/store/app-store";

export function SiteHeader() {
  const pathname = usePathname();
  const walletAddress = useAgoraStore((state) => state.wallet.address);
  const navigation = [
    { href: "/", label: "Overview", icon: Activity },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/explorer", label: "Explorer", icon: Search },
    { href: "/tasks", label: "Task Center", icon: BriefcaseBusiness },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
    { href: `/agent/${walletAddress ?? "0x2000000000000000000000000000000000000002"}`, label: "Agent Profile", icon: UserRound }
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080B14]/85 backdrop-blur-xl">
      <div className="container flex flex-col gap-4 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand.blue/30 bg-brand.blue/10 text-brand.blue shadow-glow-blue">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <Link href="/" className="text-lg font-semibold tracking-tight text-white">
                Agora
              </Link>
              <p className="text-sm text-foreground-muted">Autonomous Agent-to-Agent Economy</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <OfflineIndicator />
            <ThemeToggle />
            <ConnectWalletButton />
          </div>
        </div>

        <nav aria-label="Primary" className="overflow-x-auto">
          <div className="flex min-w-max gap-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm transition",
                    active
                      ? "border-brand.blue/50 bg-brand.blue/15 text-white"
                      : "border-white/10 bg-white/5 text-white/70 hover:border-white/20 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
