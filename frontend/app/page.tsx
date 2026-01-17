import { useState } from "react";
import { useAccount, useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS } from "./wagmi";
import CollectFundABI from './contracts/CollectFund.json';


export default function Home() {
  const [stakeAmount, setStakeAmount] = useState("");

  const { address, isConnected }= useAccount();

  //Read contract data 
  const { data: threshold } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESS.CollectFund,
    functionName: 'threshold',
  }) 


  const { data: deadline } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESS.CollectFund,
    functionName: 'deadline',
  })


  const { data: userBalance } = useReadContract({
    abi: CollectFundABI.abi,
    address: CONTRACT_ADDRESS.CollectFund,
    functionName: 'balances',
  })
}



  return (
    <div>
      <h1>Crowfunding Dapp</h1>
    </div>

    Contract Information 

    Funding Threshold: ETH 


    Deadline:


    Your Staked Balance: ETH



    isConnected?  
    Stake ETH

    Amount (ETH)
    an input box 

    a button to click stake 

    Transaction confirmed!
  )
}
