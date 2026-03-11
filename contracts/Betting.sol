// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Betting {

    struct Bet {
        address bettor;
        uint amount;
        uint prediction;
    }

    Bet[] public bets;

    function placeBet(uint prediction) public payable {

        bets.push(Bet(msg.sender,msg.value,prediction));

    }

}