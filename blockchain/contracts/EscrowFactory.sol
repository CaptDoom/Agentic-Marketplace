// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Escrow.sol";

contract EscrowFactory {
    mapping(bytes32 => address) public escrows;
    address public admin;

    event EscrowCreated(bytes32 indexed taskId, address escrowAddress);

    constructor() {
        admin = msg.sender;
    }

    function createEscrow(address _agent, bytes32 _taskId, address _arbiter) external payable returns (address) {
        require(escrows[_taskId] == address(0), "Escrow exists");
        
        Escrow newEscrow = new Escrow{value: msg.value}(msg.sender, _agent, _arbiter, _taskId);
        escrows[_taskId] = address(newEscrow);
        
        emit EscrowCreated(_taskId, address(newEscrow));
        return address(newEscrow);
    }
}
