// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/PlatformToken.sol";

contract PlatformTokenTest is Test {
    PlatformToken public token;
    address public owner = address(1);
    address public minter = address(2);
    address public user = address(3);

    function setUp() public {
        vm.prank(owner);
        token = new PlatformToken(owner);
    }

    function test_InitialSupply() public view {
        assertEq(token.totalSupply(), 10_000_000 * 10 ** 18);
        assertEq(token.balanceOf(owner), 10_000_000 * 10 ** 18);
    }

    function test_MaxSupply() public view {
        assertEq(token.MAX_SUPPLY(), 100_000_000 * 10 ** 18);
    }

    function test_AddMinter() public {
        vm.prank(owner);
        token.addMinter(minter);
        assertTrue(token.minters(minter));
    }

    function test_MinterCanMint() public {
        vm.prank(owner);
        token.addMinter(minter);

        vm.prank(minter);
        token.mint(user, 1000 * 10 ** 18);

        assertEq(token.balanceOf(user), 1000 * 10 ** 18);
    }

    function test_NonMinterCannotMint() public {
        vm.prank(user);
        vm.expectRevert(PlatformToken.NotAuthorizedMinter.selector);
        token.mint(user, 1000 * 10 ** 18);
    }

    function test_CannotExceedMaxSupply() public {
        vm.prank(owner);
        vm.expectRevert(PlatformToken.MaxSupplyExceeded.selector);
        token.mint(user, 91_000_000 * 10 ** 18); // 超过剩余可铸造量
    }

    function test_RemoveMinter() public {
        vm.startPrank(owner);
        token.addMinter(minter);
        token.removeMinter(minter);
        vm.stopPrank();

        assertFalse(token.minters(minter));
    }

    function testFuzz_Mint(uint256 amount) public {
        vm.assume(amount > 0 && amount <= 90_000_000 * 10 ** 18);
        
        vm.prank(owner);
        token.mint(user, amount);
        
        assertEq(token.balanceOf(user), amount);
    }
}
