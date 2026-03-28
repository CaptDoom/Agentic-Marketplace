"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { ReactNode, useState } from "react";
import { Toaster } from "sonner";
import { WagmiProvider } from "wagmi";

import { RealtimeSync } from "@/components/providers/realtime-sync";
import { wagmiConfig } from "@/lib/web3";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <RealtimeSync />
          {children}
          <Toaster richColors position="top-right" />
        </QueryClientProvider>
      </WagmiProvider>
    </ThemeProvider>
  );
}
