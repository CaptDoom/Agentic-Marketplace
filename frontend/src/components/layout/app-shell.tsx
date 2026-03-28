import { ReactNode } from "react";

import { SiteHeader } from "@/components/layout/site-header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-hero-radial" />
      <div className="pointer-events-none absolute inset-0 bg-hero-grid bg-[size:70px_70px] opacity-20" />
      <SiteHeader />
      <main className="relative">{children}</main>
    </div>
  );
}
