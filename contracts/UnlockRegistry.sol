// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title UnlockRegistry
/// @notice Public on-chain log of Arc Unlock content purchases. Payment itself
/// settles off-chain via x402 + Circle Gateway; this contract holds no funds
/// and gates nothing — it exists only as a permissionless, queryable record
/// of unlock activity for a given content id.
contract UnlockRegistry {
    event Unlocked(
        bytes32 indexed contentId,
        address indexed buyer,
        uint256 amount,
        uint256 timestamp
    );

    mapping(bytes32 => uint256) public unlockCount;
    uint256 public totalUnlocks;

    function logUnlock(bytes32 contentId, uint256 amount) external {
        unlockCount[contentId] += 1;
        totalUnlocks += 1;
        emit Unlocked(contentId, msg.sender, amount, block.timestamp);
    }
}
