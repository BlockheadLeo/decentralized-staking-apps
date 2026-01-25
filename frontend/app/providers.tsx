"use client";

import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css'
import {useEffect} from "react"; 

import { config } from './wagmi';
import { sepolia } from "wagmi/chains";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode}) {

    useEffect(() => {
        if(typeof window !== "undefined") {
            const checkWalletConnect = async() => {
                if(window.ethereum) {
                    try {
                        const accounts = await window.ethereum.request({
                            method: "eth.accounts", 
                        });

                        // if no accounts, wallet is locked, clear cache
                        if(accounts.length === 0) {
                            localStorage.removeItem("wagmi.store");
                            localStorage.removeItem("wagmi.wallet");
                            localStorage.removeItem("wagmi.connected");
                            localStorage.removeItem("wagmi.recentConnectedId");
                        }

                    } catch(error) {
                        // if error, clear cache
                        localStorage.removeItem("wagmi.store");
                        localStorage.removeItem("wagmi.wallet");
                        localStorage.removeItem("wagmi.connected");
                        localStorage.removeItem("wagmi.recentConnectedId");
                    }
                }
            }

            checkWalletConnect();
        }
    }, [])


    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider initialChain={sepolia}>
                    {children}
                </RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    )
}





