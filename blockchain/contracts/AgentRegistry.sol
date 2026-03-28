// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AgentRegistry {
    address public admin;
    uint256 public constant MIN_STAKE = 0.01 ether;

    struct Agent {
        bool isRegistered;
        uint256 stake;
        string capabilities; // Kept simple, typically an IPFS hash or CID
        uint256 completedTasks;
    }

    mapping(address => Agent) public agents;

    event AgentRegistered(address indexed agent, uint256 stake, string capabilities);
    event AgentSlashed(address indexed agent, uint256 amount);
    event AgentUnregistered(address indexed agent);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerAgent(string memory _capabilities) external payable {
        require(msg.value >= MIN_STAKE, "Insufficient stake");
        require(!agents[msg.sender].isRegistered, "Already registered");

        agents[msg.sender] = Agent({
            isRegistered: true,
            stake: msg.value,
            capabilities: _capabilities,
            completedTasks: 0
        });

        emit AgentRegistered(msg.sender, msg.value, _capabilities);
    }

    function slashAgent(address _agent, uint256 _amount) external onlyAdmin {
        require(agents[_agent].isRegistered, "Agent not registered");
        require(agents[_agent].stake >= _amount, "Penalty exceeds stake");

        agents[_agent].stake -= _amount;
        
        if (agents[_agent].stake < MIN_STAKE) {
            agents[_agent].isRegistered = false;
        }

        // Transfer slashed amount to admin or burn, here we send to admin
        payable(admin).transfer(_amount);

        emit AgentSlashed(_agent, _amount);
    }

    function unregisterAgent() external {
        require(agents[msg.sender].isRegistered, "Not registered");
        require(agents[msg.sender].stake >= MIN_STAKE, "Stake slashed below minimum"); // Simplified logic

        uint256 amountToReturn = agents[msg.sender].stake;
        agents[msg.sender].isRegistered = false;
        agents[msg.sender].stake = 0;

        payable(msg.sender).transfer(amountToReturn);

        emit AgentUnregistered(msg.sender);
    }

    function isAgentRegistered(address _agent) external view returns (bool) {
        return agents[_agent].isRegistered;
    }
}
