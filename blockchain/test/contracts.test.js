const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Marketplace Contracts", function () {
  let registry, reputation, escrowFactory;
  let owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const AgentRegistry = await ethers.getContractFactory("AgentRegistry");
    registry = await AgentRegistry.deploy();
    await registry.waitForDeployment();

    const ReputationSystem = await ethers.getContractFactory("ReputationSystem");
    reputation = await ReputationSystem.deploy(registry.target);
    await reputation.waitForDeployment();

    const EscrowFactory = await ethers.getContractFactory("EscrowFactory");
    escrowFactory = await EscrowFactory.deploy();
    await escrowFactory.waitForDeployment();
  });

  describe("AgentRegistry", function () {
    it("Should register an agent", async function () {
      const stakeAmount = ethers.parseEther("0.01");
      await expect(registry.connect(addr1).registerAgent("ipfs://hash", { value: stakeAmount }))
        .to.emit(registry, "AgentRegistered")
        .withArgs(addr1.address, stakeAmount, "ipfs://hash");

      expect(await registry.isAgentRegistered(addr1.address)).to.equal(true);
    });

    it("Should slash an agent", async function () {
      const stakeAmount = ethers.parseEther("0.02");
      await registry.connect(addr1).registerAgent("ipfs://hash", { value: stakeAmount });

      const slashAmount = ethers.parseEther("0.015");
      await expect(registry.slashAgent(addr1.address, slashAmount))
        .to.emit(registry, "AgentSlashed")
        .withArgs(addr1.address, slashAmount);

      expect(await registry.isAgentRegistered(addr1.address)).to.equal(false);
    });
  });

  describe("EscrowFactory", function () {
    it("Should create an escrow", async function () {
      const taskId = ethers.encodeBytes32String("task_1");
      const escrowAmount = ethers.parseEther("1.0");

      const tx = await escrowFactory
        .connect(owner)
        .createEscrow(addr1.address, taskId, owner.address, { value: escrowAmount });
      const receipt = await tx.wait();
      
      const event = receipt.logs.find(e => e.fragment && e.fragment.name === "EscrowCreated");
      expect(event).to.not.be.undefined;
    });

    it("Should release payment after delivery approval", async function () {
      const taskId = ethers.encodeBytes32String("task_2");
      const escrowAmount = ethers.parseEther("1.0");

      const tx = await escrowFactory
        .connect(owner)
        .createEscrow(addr1.address, taskId, owner.address, { value: escrowAmount });
      const receipt = await tx.wait();
      const event = receipt.logs.find(e => e.fragment && e.fragment.name === "EscrowCreated");
      const escrowAddress = event.args[1];

      const escrow = await ethers.getContractAt("Escrow", escrowAddress);
      await escrow.connect(addr1).markDelivered();

      await expect(() => escrow.connect(owner).approveAndRelease()).to.changeEtherBalances(
        [escrow, addr1],
        [-escrowAmount, escrowAmount]
      );
    });

    it("Should resolve disputes through the arbiter", async function () {
      const taskId = ethers.encodeBytes32String("task_3");
      const escrowAmount = ethers.parseEther("0.5");

      const tx = await escrowFactory
        .connect(owner)
        .createEscrow(addr1.address, taskId, owner.address, { value: escrowAmount });
      const receipt = await tx.wait();
      const event = receipt.logs.find(e => e.fragment && e.fragment.name === "EscrowCreated");
      const escrowAddress = event.args[1];

      const escrow = await ethers.getContractAt("Escrow", escrowAddress);
      await escrow.connect(addr1).markDelivered();
      await escrow.connect(addr1).disputeTask("Need arbitration");

      await expect(() => escrow.connect(owner).resolveDispute(addr1.address)).to.changeEtherBalances(
        [escrow, addr1],
        [-escrowAmount, escrowAmount]
      );
    });
  });

  describe("ReputationSystem", function () {
    it("Should rate an agent", async function () {
      await registry.connect(addr1).registerAgent("ipfs://hash", { value: ethers.parseEther("0.01") });

      await expect(reputation.rateAgent(addr1.address, 90, ethers.parseEther("1.0")))
        .to.emit(reputation, "ReputationUpdated");

      const avgScore = await reputation.getAverageScore(addr1.address);
      expect(avgScore).to.equal(90);
    });
  });
});
