import { createConfig, http } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';

export const config = createConfig({
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(),
  },
  connectors: [
    injected(),
    walletConnect({ projectId: "YOUR_PROJECT_ID" }), 
  ]
})

export const CONTRACT_ADDRESSES = {
  MockReceiver: "0xe2AFe82722cb1A2E7eD65Df5207b3cd4d9422A32",
  CollectFund: "0x9ef411b9D3F997e9cA21e0EA64FEE9bd659F7542",
} as const;


