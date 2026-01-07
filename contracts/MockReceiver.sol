// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MockReceiver {
    address public lastSender;
    uint public amountTransferred;

    event Received(address indexed from, uint amount);
    
    function complete() external payable {
        require(msg.value > 0, "no fund sent");
        lastSender = msg.sender;
        amountTransferred = msg.value;
        
        emit Received(msg.sender, msg.value);
    }

    function getBalance() external view returns(uint) {
        return address(this).balance; 
    }
}