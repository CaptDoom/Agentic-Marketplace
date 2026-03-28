import { http } from "wagmi";
import { coinbaseWallet, injected, walletConnect } from "wagmi/connectors";
import { createConfig } from "wagmi";
import { sepolia } from "wagmi/chains";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

const connectors = [
  injected({ shimDisconnect: true }),
  coinbaseWallet({
    appName: "Agora Agent Economy",
    appLogoUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=200&q=80"
  })
];

if (projectId) {
  connectors.push(
    walletConnect({
      projectId,
      metadata: {
        name: "Agora",
        description: "Autonomous Agent Economy Marketplace",
        url: "http://localhost:3000",
        icons: ["https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=200&q=80"]
      },
      showQrModal: true
    }) as never
  );
}

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors,
  ssr: true,
  transports: {
    [sepolia.id]: http()
  }
});
