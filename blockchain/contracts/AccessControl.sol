// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AccessControl
 * @dev Role-based access control for University ERP system
 */
contract AccessControl {
    // Role definitions
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant PROFESSOR_ROLE = keccak256("PROFESSOR_ROLE");
    bytes32 public constant STUDENT_ROLE = keccak256("STUDENT_ROLE");

    // Mapping from wallet address to role
    mapping(address => bytes32) public roles;
    
    // Events
    event RoleGranted(address indexed account, bytes32 role);
    event RoleRevoked(address indexed account, bytes32 role);

    constructor() {
        // Deployer becomes the initial admin
        _grantRole(msg.sender, ADMIN_ROLE);
    }

    /**
     * @dev Modifier to check if caller has admin role
     */
    modifier onlyAdmin() {
        require(hasRole(ADMIN_ROLE, msg.sender), "AccessControl: caller is not admin");
        _;
    }

    /**
     * @dev Modifier to check if caller has professor role
     */
    modifier onlyProfessor() {
        require(hasRole(PROFESSOR_ROLE, msg.sender), "AccessControl: caller is not professor");
        _;
    }

    /**
     * @dev Modifier to check if caller has student role
     */
    modifier onlyStudent() {
        require(hasRole(STUDENT_ROLE, msg.sender), "AccessControl: caller is not student");
        _;
    }

    /**
     * @dev Grant role to an account (admin only)
     */
    function grantRole(address account, bytes32 role) external onlyAdmin {
        _grantRole(account, role);
    }

    /**
     * @dev Internal function to grant role
     */
    function _grantRole(address account, bytes32 role) internal {
        roles[account] = role;
        emit RoleGranted(account, role);
    }

    /**
     * @dev Check if account has specific role
     */
    function hasRole(bytes32 role, address account) public view returns (bool) {
        return roles[account] == role;
    }

    /**
     * @dev Get role of an account
     */
    function getRole(address account) external view returns (string memory) {
        bytes32 role = roles[account];
        if (role == ADMIN_ROLE) return "ADMIN";
        if (role == PROFESSOR_ROLE) return "PROFESSOR";
        if (role == STUDENT_ROLE) return "STUDENT";
        return "NONE";
    }
}