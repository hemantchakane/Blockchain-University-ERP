// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AccessControl {

    mapping(address => mapping(bytes32 => bool)) private roles;

    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant PROFESSOR_ROLE = keccak256("PROFESSOR_ROLE");
    bytes32 public constant STUDENT_ROLE = keccak256("STUDENT_ROLE");

    constructor() {
        roles[msg.sender][ADMIN_ROLE] = true;
    }

    modifier onlyRole(bytes32 role) {
        require(roles[msg.sender][role], "Access denied");
        _;
    }

    function grantRole(bytes32 role, address account) public onlyRole(ADMIN_ROLE) {
        roles[account][role] = true;
    }

    function revokeRole(bytes32 role, address account) public onlyRole(ADMIN_ROLE) {
        roles[account][role] = false;
    }

    function hasRole(bytes32 role, address account) public view returns (bool) {
        return roles[account][role];
    }
}