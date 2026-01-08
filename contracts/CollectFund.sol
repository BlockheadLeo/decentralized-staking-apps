// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IReceiver {
    function complete() external payable;
}

contract CollectFund {

    uint256 public constant threshold = 20 ether;
    uint256 public deadline;  

    mapping (address => uint256) public balances;
    IReceiver public receiverContract; 

    bool public openForWithdrawal; 

    event Stake(address indexed stakerAddr, uint256 amount);
    event Execute(bool executed);
    event Withdraw(address indexed stakerAddr, uint256 amount);

    constructor(address externalContractAddress) {
        deadline = block.timestamp + 72 hours; 
        receiverContract = IReceiver(externalContractAddress);
    }
    

    function stake() external payable {
        _stake();
    }
    
    function _stake() internal {
        require(msg.value > 0, "must send some ether");
        require(deadline > block.timestamp, "deadline has passed");
        balances[msg.sender] += msg.value; 
        emit Stake(msg.sender, msg.value);
    }

  
    function timeLeft() public view returns(uint256) {
        if(deadline <= block.timestamp) {
            return 0; 
        } else {
            return deadline - block.timestamp; 
        }
    }


    function execute() external {
        require(deadline <= block.timestamp, "deadline has not passed yet");
        require(!openForWithdrawal, "already in withdrawal state");
        if(address(this).balance < threshold) {
            //proceed with refund to all stakers
            openForWithdrawal = true;
            emit Execute(false);
        } else {
            //send to another contract
            (bool success, ) = address(receiverContract).call{value: address(this).balance}(abi.encodeWithSignature("complete()"));
            require(success, "transfer to receiver contract has failed");
            emit Execute(true);
        }
    }


    function withdrawal() external {
        require(openForWithdrawal, "not open for withdrawal yet");
        uint256 amount = balances[msg.sender];
        require(amount > 0, "nothing to withdraw");
        balances[msg.sender] = 0;
        (bool s, ) = msg.sender.call{value: amount}("");
        require(s, "withdrawal failed");
        emit Withdraw(msg.sender, amount);
    }


    receive() external payable {
        _stake();
    }

}