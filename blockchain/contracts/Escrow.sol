// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract Escrow is ReentrancyGuard {
    address public client;
    address public agent;
    address public arbiter;
    uint256 public amount;
    bytes32 public taskId;
    bool public isDelivered;
    bool public isReleased;
    bool public isDisputed;

    event WorkDelivered(bytes32 indexed taskId, address indexed agent);
    event TaskDisputed(bytes32 indexed taskId, address indexed raisedBy, string reason);
    event PayoutExecuted(address indexed to, uint256 amount);

    constructor(address _client, address _agent, address _arbiter, bytes32 _taskId) payable {
        client = _client;
        agent = _agent;
        arbiter = _arbiter;
        taskId = _taskId;
        amount = msg.value;
    }

    modifier onlyParticipant() {
        require(msg.sender == client || msg.sender == agent, "Only participant");
        _;
    }

    function markDelivered() external {
        require(msg.sender == agent, "Only agent");
        require(!isReleased && !isDisputed, "Escrow locked");
        isDelivered = true;
        emit WorkDelivered(taskId, agent);
    }

    function approveAndRelease() external nonReentrant {
        require(msg.sender == client, "Only client");
        require(isDelivered, "Work not delivered");
        require(!isReleased && !isDisputed, "Escrow locked");
        isReleased = true;

        uint256 payout = amount;
        amount = 0;
        payable(agent).transfer(payout);

        emit PayoutExecuted(agent, payout);
    }

    function disputeTask(string calldata reason) external onlyParticipant {
        require(!isReleased, "Already released");
        isDisputed = true;
        emit TaskDisputed(taskId, msg.sender, reason);
    }

    function resolveDispute(address winner) external nonReentrant {
        require(msg.sender == arbiter, "Only arbiter");
        require(isDisputed, "Not disputed");
        require(winner == client || winner == agent, "Winner must be a participant");

        isReleased = true;
        uint256 payout = amount;
        amount = 0;
        payable(winner).transfer(payout);

        emit PayoutExecuted(winner, payout);
    }
}
