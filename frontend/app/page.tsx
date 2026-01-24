"use client";

import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACT_ADDRESSES } from "./wagmi";
import { parseEther, formatEther } from "viem";
import CollectFundABI from './contracts/CollectFund.json';
import { ConnectButton } from '@rainbow-me/rainbowkit'


export default function Home() {
  const [stakeAmount, setStakeAmount] = useState("");
  const [mounted, setMounted] = useState(false);

  const { address, isConnected } = useAccount();

  useEffect(() => {
    setMounted(true);
  }, []);


  // Read contract data 
  const { data: threshold } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESSES.CollectFund,
    functionName: 'threshold',
  }) 

  const { data: deadline } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESSES.CollectFund,
    functionName: 'deadline',
  })

  const { data: userBalance } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESSES.CollectFund,
    functionName: 'balances',
    args: [address],
    query: { enabled: !!address },
  })

  const { data: hash, isPending, writeContract } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleStake = () => {
    if (!stakeAmount) return
    writeContract({
      address: CONTRACT_ADDRESSES.CollectFund,
      abi: CollectFundABI.abi,
      functionName: 'stake',
      value: parseEther(stakeAmount),
    })
  }

  if(!mounted) {
    return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800">Crowdfunding DApp</h1>
            <div className="bg-gray-200 h-10 w-40 rounded-lg animate-pulse"></div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-600 text-lg">Loading...</p>
          </div>
        </div>
      </main>
    );
  }

    return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto">
        {/* Header */} 
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Crowdfunding DApp</h1>
          <ConnectButton />
        </div>

        {/* Contract Info Section */} 
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">Contract Information</h2>
          <div className="space-y-2">
            <p className="text-gray-600">
              <span className="font-medium">Funding Threshold:</span>{" "}
              {threshold ? formatEther(threshold as bigint) : "0"} ETH
            </p>
            <p className="text-gray-600">
              <span className="font-medium">Deadline:</span>{" "}
              {deadline ? new Date(Number(deadline) * 1000).toLocaleString() : "Loading..."}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">Your Staked Balance:</span>{" "}
              {userBalance ? formatEther(userBalance as bigint) : "0"} ETH
            </p>
          </div>
        </div>

        {/* Staking Section */}
        {isConnected ? (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">Stake ETH</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (ETH)
                </label>
                <input 
                  type="number"
                  step="0.01"
                  value={stakeAmount}
                  placeholder="0.01"
                  onChange={e => setStakeAmount(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800"
                />
              </div>

              {/* Button inside connected section */}
              <button
                onClick={handleStake}
                disabled={isPending || isConfirming || !stakeAmount}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                {isPending && 'Check Wallet...'}
                {isConfirming && 'Confirming...'}
                {!isPending && !isConfirming && 'Stake ETH'}
              </button>

              {/* Transaction Status */}
              {hash && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600">Transaction Hash:</p>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm break-all"
                  >
                    {hash}
                  </a>
                  {isSuccess && (
                    <p className="text-green-600 font-medium mt-2">✓ Transaction confirmed!</p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-600 text-lg">
              Please connect your wallet to interact with the contract
            </p>
          </div>
        )}
      </div>
    </main>
  )
}