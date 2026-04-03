// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AccessControl.sol";

contract UniversityERP is AccessControl {

    // -------------------------
    // Structs
    // -------------------------

    struct Student {
        string name;
        string email;
        uint256 totalFees;
        uint256 paidFees;
        bool exists;
        bool graduated;
    }

    struct Grade {
        string subject;
        string grade;
        uint256 timestamp;
    }

    struct Certificate {
        string degree;
        string certificateHash;
        uint256 issuedDate;
    }

    // -------------------------
    // Storage
    // -------------------------

    mapping(address => Student) private students;
    mapping(address => Grade[]) private studentGrades;
    mapping(address => Certificate[]) private certificates;

    mapping(address => mapping(string => bool)) gradeSubmitted;

    // -------------------------
    // Events
    // -------------------------

    event StudentRegistered(address student, string name);
    event GradeSubmitted(address student, string subject, string grade);
    event FeesPaid(address student, uint256 amount);
    event CertificateIssued(address student, string degree);

    // -------------------------
    // Modifiers
    // -------------------------

    modifier studentExists(address student) {
        require(students[student].exists, "Student not found");
        _;
    }

    // -------------------------
    // Register Student
    // -------------------------

    function registerStudent(
        address student,
        string memory name,
        string memory email,
        uint256 totalFees
    ) public onlyRole(ADMIN_ROLE) {

        require(!students[student].exists, "Student already exists");

        students[student] = Student({
            name: name,
            email: email,
            totalFees: totalFees,
            paidFees: 0,
            exists: true,
            graduated: false
        });

        grantRole(STUDENT_ROLE, student);

        emit StudentRegistered(student, name);
    }

    // -------------------------
    // Submit Grade
    // -------------------------

    function submitGrade(
        address student,
        string memory subject,
        string memory grade
    )
        public
        onlyRole(PROFESSOR_ROLE)
        studentExists(student)
    {

        require(
            !gradeSubmitted[student][subject],
            "Grade already submitted"
        );

        studentGrades[student].push(
            Grade({
                subject: subject,
                grade: grade,
                timestamp: block.timestamp
            })
        );

        gradeSubmitted[student][subject] = true;

        emit GradeSubmitted(student, subject, grade);
    }

    // -------------------------
    // Pay Fees
    // -------------------------

    function payFees()
        public
        payable
        onlyRole(STUDENT_ROLE)
        studentExists(msg.sender)
    {

        require(msg.value > 0, "Send ETH");

        Student storage student = students[msg.sender];

        require(
            student.paidFees < student.totalFees,
            "Fees already paid"
        );

        student.paidFees += msg.value;

        if (student.paidFees > student.totalFees) {
            student.paidFees = student.totalFees;
        }

        emit FeesPaid(msg.sender, msg.value);
    }

    // -------------------------
    // Issue Certificate
    // -------------------------

    function issueCertificate(
        address student,
        string memory degree
    )
        public
        onlyRole(ADMIN_ROLE)
        studentExists(student)
    {

        Student storage s = students[student];

        require(
            s.paidFees >= s.totalFees,
            "Fees not fully paid"
        );

        require(
            !s.graduated,
            "Already graduated"
        );

        string memory hash = generateCertificateHash(
            student,
            degree
        );

        certificates[student].push(
            Certificate({
                degree: degree,
                certificateHash: hash,
                issuedDate: block.timestamp
            })
        );

        s.graduated = true;

        emit CertificateIssued(student, degree);
    }

    // -------------------------
    // View Functions
    // -------------------------

    function getStudent(address student)
        public
        view
        returns (Student memory)
    {
        return students[student];
    }

    function getGrades(address student)
        public
        view
        returns (Grade[] memory)
    {
        return studentGrades[student];
    }

    function getCertificates(address student)
        public
        view
        returns (Certificate[] memory)
    {
        return certificates[student];
    }

    function getFeeStatus(address student)
        public
        view
        returns (uint256 total, uint256 paid)
    {
        Student memory s = students[student];
        return (s.totalFees, s.paidFees);
    }

    // -------------------------
    // Certificate Hash
    // -------------------------

    function generateCertificateHash(
        address student,
        string memory degree
    )
        internal
        view
        returns (string memory)
    {

        bytes32 hash = keccak256(
            abi.encodePacked(
                student,
                degree,
                block.timestamp
            )
        );

        return toHexString(hash);
    }

    // -------------------------
    // Bytes32 to String
    // -------------------------

    function toHexString(bytes32 data)
        internal
        pure
        returns (string memory)
    {

        bytes memory alphabet = "0123456789abcdef";
        bytes memory str = new bytes(64);

        for (uint i = 0; i < 32; i++) {
            str[i*2] = alphabet[uint(uint8(data[i] >> 4))];
            str[1+i*2] = alphabet[uint(uint8(data[i] & 0x0f))];
        }

        return string(str);
    }
}