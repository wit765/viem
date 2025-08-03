// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract esRNT {
    struct LockInfo{
        address user;
        uint64 startTime; 
        uint256 amount;
    }
    LockInfo[] private _locks;

    constructor() { 
        for (uint256 i = 0; i < 11; i++) {
            _locks.push(LockInfo(address(uint160(i+1)), uint64(block.timestamp*2-i), 1e18*(i+1)));
        }
    }

    // 获取锁的数量
    function getLockCount() public view returns (uint256) {
        return _locks.length;
    }

    // 获取指定索引的锁信息
    function getLock(uint256 index) public view returns (address user, uint64 startTime, uint256 amount) {
        require(index < _locks.length, "Index out of bounds");
        LockInfo memory lock = _locks[index];
        return (lock.user, lock.startTime, lock.amount);
    }
} 