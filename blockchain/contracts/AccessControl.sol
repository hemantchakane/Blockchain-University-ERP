// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AccessControl {

    address public admin;

    mapping(address => bool) public isFaculty;
    mapping(address => bool) public isStudent;

    event FacultyAdded(address indexed faculty);
    event StudentRegistered(address indexed student);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    modifier onlyFaculty() {
        require(isFaculty[msg.sender], "Not faculty");
        _;
    }

    modifier onlyStudent() {
        require(isStudent[msg.sender], "Not student");
        _;
    }

    // ---------------- ADMIN FUNCTIONS ----------------

    function addFaculty(address _faculty) public onlyAdmin {
        require(_faculty != address(0), "Invalid address");
        isFaculty[_faculty] = true;
        emit FacultyAdded(_faculty);
    }

    function registerStudent(address _student) public onlyAdmin {
        require(_student != address(0), "Invalid address");
        isStudent[_student] = true;
        emit StudentRegistered(_student);
    }
}