// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/esRNT.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        esRNT esRNTContract = new esRNT();
        
        console.log("esRNT 合约已部署到地址:", address(esRNTContract));
        
        // 打印一些锁信息作为验证
        uint256 lockCount = esRNTContract.getLockCount();
        console.log("锁的数量:", lockCount);
        
        for (uint256 i = 0; i < lockCount; i++) {
            (address user, uint64 startTime, uint256 amount) = esRNTContract.getLock(i);
            console.log("locks[%d]: user: %s, startTime: %d, amount: %d", i, user, startTime, amount);
        }

        vm.stopBroadcast();
    }
} 