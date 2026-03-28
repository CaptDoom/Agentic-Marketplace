"use client";

import { useMemo } from "react";
import { useSignMessage } from "wagmi";

import { buildAuthMessage } from "@/lib/auth";
import type { SignedRequestAuth } from "@/lib/types";
import { useAgoraStore } from "@/store/app-store";

export function useSignedRequest() {
  const wallet = useAgoraStore((state) => state.wallet);
  const { signMessageAsync } = useSignMessage();

  const address = wallet.address;

  const createSignedAuth = useMemo(
    () =>
      async ({
        path,
        method,
        body
      }: {
        path: string;
        method?: "POST" | "PUT" | "PATCH" | "DELETE";
        body?: string;
      }): Promise<SignedRequestAuth> => {
        if (!address) {
          throw new Error("Connect a wallet before submitting this action.");
        }

        const timestamp = new Date().toISOString();
        const message = buildAuthMessage({
          method: method ?? "POST",
          path,
          address,
          timestamp,
          body: body ?? ""
        });
        const signature = await signMessageAsync({ message });

        return {
          address,
          timestamp,
          signature
        };
      },
    [address, signMessageAsync]
  );

  return {
    wallet,
    createSignedAuth
  };
}
