import { expect } from "chai";
import hre from "hardhat";
import { CollectFund, MockReceiver } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("CollectFund", function () {
  let collectFund: CollectFund;
  let mockReceiver: MockReceiver;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;

  beforeEach(async function () {
    [owner, user1, user2] = await hre.ethers.getSigners();

    const MockReceiver = await hre.ethers.getContractFactory("MockReceiver");
    mockReceiver = await MockReceiver.deploy();

    const CollectFund = await hre.ethers.getContractFactory("CollectFund");
    collectFund = await CollectFund.deploy(await mockReceiver.getAddress());
  });

  describe("stake", function () {
    it("Should allow users to stake ETH", async function () {
      const stakeAmount = hre.ethers.parseEther("1");

      await collectFund.connect(user1).stake({ value: stakeAmount });

      const balance = await collectFund.balances(user1.address);
      expect(balance).to.equal(stakeAmount);
    });
  });

  describe("timeLeft", function() {
    it("should return correct time remaining", async function() {
      const timeRemaining = await collectFund.timeLeft();
      const currentTime = await time.latest();
      const deadline = await collectFund.deadline();
    
      expect(timeRemaining).to.equal(deadline - BigInt(currentTime));
  });

    it("should return 0 after deadline", async function() {
      const deadline = await collectFund.deadline();
      await time.increaseTo(deadline + 1n);
    
      expect(await collectFund.timeLeft()).to.equal(0);
  });
});
  

  describe("execute", function() {
    it("Should transfer funds to receiver contract after deadline if it reaches the threshold", async function() {
      const threshold = await collectFund.threshold();
      await collectFund.connect(user1).stake({ value: threshold });
      const deadline = await collectFund.deadline();
      await time.increaseTo(deadline + 1n);

      expect(collectFund.execute()).to.emit(collectFund, "Execute");

      const receiverBalance = await hre.ethers.provider.getBalance(mockReceiver);
      expect(receiverBalance).to.equal(threshold);

    })

    it("Should revert before deadline", async function() {
      await expect(collectFund.execute()).to.be.revertedWith("Deadline not reached yet");
    })

    it("Should open for withdrawal if the threshold is not met after deadline", async function() {
      const threshold = await collectFund.threshold();
      const stakeAmount = hre.ethers.parseEther("1");
      await collectFund.connect(user1).stake({ value: stakeAmount });
      const deadline = await collectFund.deadline();
      await time.increaseTo(deadline + 1n);

      await collectFund.execute();

      expect(collectFund.openForWithdrawal).to.be.true;
    })

  });

  describe("withdrawal", function() {
    it("Should allow users to withdraw their stake if threshold is not met", async function() {
      const stakeAmount = await collectFund.balances(user1.address);
      await expect(collectFund.connect(user1).withdrawal()).to.emit(collectFund, "Withdraw");
      expect(await collectFund.balances(user1.address)).to.equal(0);
  })

    it("Should revert withdrawal if nothing to withdraw", async function() {
      await expect(collectFund.connect(user1).withdrawal()).to.be.revertedWith("Nothing to withdraw");
    })

    it("Should not allow withdrawal if threshold is met", async function() {
      const threshold = await collectFund.threshold();
      await collectFund.connect(user1).stake({ value: threshold });
      const deadline = await collectFund.deadline();
      await time.increaseTo(deadline + 1n);
      await collectFund.execute();
      await expect(collectFund.connect(user1).withdrawal()).to.be.revertedWith("not open for Withdrawal yet");
    })


  });

});
