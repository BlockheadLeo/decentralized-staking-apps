import hre from "hardhat";

async function main() {
    console.log("Starting deployment ...\n");
    
    // Get signer
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    
    // Deploy MockReceiver first
    console.log("Deploying MockReceiver...");
    const MockReceiver = await hre.ethers.getContractFactory("MockReceiver");
    const mockReceiver = await MockReceiver.deploy();
    await mockReceiver.waitForDeployment();
    const receiverAddress = await mockReceiver.getAddress();
    console.log("MockReceiver deployed to:", receiverAddress);

    // Deploy CollectFund
    console.log("Deploying CollectFund...");
    const CollectFund = await hre.ethers.getContractFactory("CollectFund");
    const collectFund = await CollectFund.deploy(receiverAddress);
    await collectFund.waitForDeployment();
    const collectFundAddress = await collectFund.getAddress();
    console.log("CollectFund deployed to:", collectFundAddress);

    // Display contract info
    console.log("...Contract Information...");
    const threshold = await collectFund.threshold();
    const deadline = await collectFund.deadline();
    console.log("Threshold:", hre.ethers.formatEther(threshold), "ETH");
    console.log("Deadline:", new Date(Number(deadline) *1000).toLocaleString());

    console.log("Deployment Complete!");
    console.log("CollectFund:", collectFundAddress);
    console.log("MockReceiver:", receiverAddress);

};

// Execute
    main()
      .then(() => process.exit(0))
      .catch((error) => {
        console.error(error);
        process.exit(1);
    });




