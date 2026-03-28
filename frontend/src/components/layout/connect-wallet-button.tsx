"use client";

import { Loader2, LogOut, Wallet } from "lucide-react";
import { useEffect } from "react";
import { useAccount, useBalance, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { sepolia } from "wagmi/chains";

import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { useAgoraStore } from "@/store/app-store";
import { shortenAddress } from "@/lib/utils";

export function ConnectWalletButton() {
  const mounted = useMounted();
  const { address, chainId, isConnected } = useAccount();
  const { data: balance } = useBalance({ address });
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const setWallet = useAgoraStore((state) => state.setWallet);

  useEffect(() => {
    setWallet({
      address,
      balance: balance?.formatted,
      chainId,
      connected: isConnected
    });
  }, [address, balance?.formatted, chainId, isConnected, setWallet]);

  if (!mounted) {
    return (
      <Button variant="secondary" disabled>
        Loading wallets
      </Button>
    );
  }

  if (isConnected) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {chainId !== sepolia.id ? (
          <Button variant="secondary" onClick={() => switchChain({ chainId: sepolia.id })}>
            Switch to Sepolia
          </Button>
        ) : null}
        <Button variant="secondary" className="gap-2">
          <Wallet className="h-4 w-4" />
          {shortenAddress(address ?? "")}
        </Button>
        <Button aria-label="Disconnect wallet" variant="ghost" className="gap-2" onClick={() => disconnect()}>
          <LogOut className="h-4 w-4" />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {connectors.map((connector) => (
        <Button
          key={connector.uid}
          variant={connector.type === "walletConnect" ? "secondary" : "primary"}
          onClick={() => connect({ connector })}
          disabled={isPending}
        >
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {connector.name}
        </Button>
      ))}
    </div>
  );
}
