// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AgentRegistry.sol";

contract ReputationSystem {
    AgentRegistry public registry;
    address public admin;

    struct Reputation {
        uint256 totalScoreWeighted;
        uint256 totalTaskValue;
        uint256 lastRatingTime;
    }

    mapping(address => Reputation) public reputations;

    // Minimum cooldown time between ratings (e.g., 1 day)
    uint256 public constant COOLDOWN = 1 days;

    event ReputationUpdated(address indexed agent, uint256 newAverageScore, uint256 scoreAdded, uint256 taskValue);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    constructor(address _registry) {
        registry = AgentRegistry(_registry);
        admin = msg.sender;
    }

    function rateAgent(address _agent, uint256 _score, uint256 _taskValue) external onlyAdmin {
        require(registry.isAgentRegistered(_agent), "Agent not registered");
        require(block.timestamp >= reputations[_agent].lastRatingTime + COOLDOWN, "Cooldown period active");
        require(_score <= 100, "Score must be 0-100");

        reputations[_agent].totalScoreWeighted += (_score * _taskValue);
        reputations[_agent].totalTaskValue += _taskValue;
        reputations[_agent].lastRatingTime = block.timestamp;

        uint256 newAverage = getAverageScore(_agent);
        emit ReputationUpdated(_agent, newAverage, _score, _taskValue);
    }

    function getAverageScore(address _agent) public view returns (uint256) {
        if (reputations[_agent].totalTaskValue == 0) return 0;
        return reputations[_agent].totalScoreWeighted / reputations[_agent].totalTaskValue;
    }
}
