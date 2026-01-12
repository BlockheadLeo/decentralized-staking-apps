import hre from "hardhat";

async function main() {
    const collectFundAddress = "0x9ef411b9D3F997e9cA21e0EA64FEE9bd659F7542";
    const collectFund = await hre.ethers.getContractAt("CollectFund", collectFundAddress);

    console.log("Stake 0.000001 ETH");
    const tx = await collectFund.stake({ value: hre.ethers.parseEther("0.000001")});


    console.log("Transaction sent:", tx.hash);

    await tx.wait();

    console.log("Stake transaction completed and mined");

    console.log(`"View on Etherscan: https://sepolia.etherscan.io/tx/${tx.hash}"`);

}

main().catch(console.error);