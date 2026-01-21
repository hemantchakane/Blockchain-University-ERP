// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AccessControl.sol";

/**
 * @title UniversityERP
 * @dev Complete University ERP system with student management, grades, fees, and certificates
 */
contract UniversityERP is AccessControl {
    // Student counter
    uint256 private studentCounter;
    
    // Data structures
    struct Student {
        uint256 id;
        string name;
        string email;
        address walletAddress;
        uint256 admissionDate;
        bool isActive;
        bool isGraduated;
    }

    struct Grade {
        uint256 year;        // 1-4
        uint256 semester;    // 1-2
        string subject;
        string grade;        // "A", "B", "C", etc.
        address professorAddress;
        uint256 timestamp;
    }

    struct FinancialRecord {
        uint256 studentId;
        uint256 totalFees;
        uint256 paidAmount;
        bool fullyPaid;
        uint256 dueDate;
    }

    struct Certificate {
        uint256 studentId;
        string degree;
        uint256 graduationDate;
        bool issued;
        string certificateHash; // IPFS hash or similar for verification
    }

    // Mappings
    mapping(uint256 => Student) public students;
    mapping(uint256 => Grade[]) private studentGrades;
    mapping(uint256 => FinancialRecord) public financialRecords;
    mapping(uint256 => Certificate) public certificates;
    mapping(address => bool) public professors;
    mapping(address => uint256) public studentByWallet;

    // Events
    event StudentRegistered(uint256 indexed studentId, string name, address walletAddress);
    event GradeSubmitted(uint256 indexed studentId, address professor, string subject, string grade);
    event FeeUpdated(uint256 indexed studentId, uint256 paidAmount, bool fullyPaid);
    event CertificateIssued(uint256 indexed studentId, string degree, uint256 graduationDate);
    event ProfessorAdded(address professor);

    /**
     * @dev Admin: Register a new student
     */
    function registerStudent(
        string memory _name,
        string memory _email,
        address _walletAddress
    ) external onlyAdmin returns (uint256) {
        require(_walletAddress != address(0), "Invalid wallet address");
        require(studentByWallet[_walletAddress] == 0, "Student already registered with this wallet");

        studentCounter++;
        uint256 studentId = studentCounter;

        students[studentId] = Student({
            id: studentId,
            name: _name,
            email: _email,
            walletAddress: _walletAddress,
            admissionDate: block.timestamp,
            isActive: true,
            isGraduated: false
        });

        // Set initial financial record (example: 1000 ETH total fees)
        financialRecords[studentId] = FinancialRecord({
            studentId: studentId,
            totalFees: 1000 ether,
            paidAmount: 0,
            fullyPaid: false,
            dueDate: block.timestamp + 365 days
        });

        studentByWallet[_walletAddress] = studentId;
        
        // Grant student role
        _grantRole(_walletAddress, STUDENT_ROLE);

        emit StudentRegistered(studentId, _name, _walletAddress);
        return studentId;
    }

    /**
     * @dev Admin: Update fee payment status
     */
    function updateFeeStatus(uint256 _studentId, uint256 _paidAmount) external onlyAdmin {
        require(students[_studentId].id != 0, "Student does not exist");
        
        FinancialRecord storage record = financialRecords[_studentId];
        record.paidAmount += _paidAmount;
        
        if (record.paidAmount >= record.totalFees) {
            record.fullyPaid = true;
        }
        
        emit FeeUpdated(_studentId, _paidAmount, record.fullyPaid);
    }

    /**
     * @dev Admin: Issue graduation certificate
     */
    function issueCertificate(uint256 _studentId, string memory _degree) external onlyAdmin {
        require(students[_studentId].id != 0, "Student does not exist");
        require(!certificates[_studentId].issued, "Certificate already issued");
        require(financialRecords[_studentId].fullyPaid, "Fees not fully paid");

        students[_studentId].isGraduated = true;
        students[_studentId].isActive = false;

        // Generate certificate hash (in production, this would be IPFS hash)
        string memory certificateHash = string(abi.encodePacked(
            "CERT_", 
            toString(_studentId), 
            "_", 
            _degree, 
            "_", 
            toString(block.timestamp)
        ));

        certificates[_studentId] = Certificate({
            studentId: _studentId,
            degree: _degree,
            graduationDate: block.timestamp,
            issued: true,
            certificateHash: certificateHash
        });

        emit CertificateIssued(_studentId, _degree, block.timestamp);
    }

    /**
     * @dev Admin: Add professor
     */
    function addProfessor(address _walletAddress) external onlyAdmin {
        require(_walletAddress != address(0), "Invalid wallet address");
        require(!professors[_walletAddress], "Professor already exists");

        professors[_walletAddress] = true;
        _grantRole(_walletAddress, PROFESSOR_ROLE);

        emit ProfessorAdded(_walletAddress);
    }

    /**
     * @dev Professor: Submit grade for student
     */
    function submitGrade(
        uint256 _studentId,
        uint256 _year,
        uint256 _semester,
        string memory _subject,
        string memory _grade
    ) external onlyProfessor {
        require(students[_studentId].id != 0, "Student does not exist");
        require(students[_studentId].isActive, "Student is not active");
        require(_year >= 1 && _year <= 4, "Year must be between 1-4");
        require(_semester >= 1 && _semester <= 2, "Semester must be 1 or 2");
        
        studentGrades[_studentId].push(Grade({
            year: _year,
            semester: _semester,
            subject: _subject,
            grade: _grade,
            professorAddress: msg.sender,
            timestamp: block.timestamp
        }));

        emit GradeSubmitted(_studentId, msg.sender, _subject, _grade);
    }

    /**
     * @dev Professor: Get grades for a specific student
     */
    function getStudentGrades(uint256 _studentId) external view returns (Grade[] memory) {
        require(hasRole(PROFESSOR_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender), 
            "Only professors or admin can view student grades");
        require(students[_studentId].id != 0, "Student does not exist");
        
        return studentGrades[_studentId];
    }

    /**
     * @dev Student: Get their own grades
     */
    function getMyGrades() external view onlyStudent returns (Grade[] memory) {
        uint256 studentId = studentByWallet[msg.sender];
        require(studentId != 0, "Student not found");
        
        return studentGrades[studentId];
    }

    /**
     * @dev Student: Get their financial status
     */
    function getMyFinancialStatus() external view onlyStudent returns (FinancialRecord memory) {
        uint256 studentId = studentByWallet[msg.sender];
        require(studentId != 0, "Student not found");
        
        return financialRecords[studentId];
    }

    /**
     * @dev Student: Get their certificate
     */
    function getMyCertificate() external view onlyStudent returns (Certificate memory) {
        uint256 studentId = studentByWallet[msg.sender];
        require(studentId != 0, "Student not found");
        require(certificates[studentId].issued, "Certificate not issued");
        
        return certificates[studentId];
    }

    /**
     * @dev Public: Verify certificate for employer verification
     */
    function verifyCertificate(uint256 _studentId) external view returns (bool, Certificate memory) {
        Certificate memory cert = certificates[_studentId];
        if (!cert.issued) {
            return (false, cert);
        }
        return (true, cert);
    }

    /**
     * @dev Public: Get student information
     */
    function getStudentInfo(uint256 _studentId) external view returns (Student memory, FinancialRecord memory) {
        require(students[_studentId].id != 0, "Student does not exist");
        
        return (students[_studentId], financialRecords[_studentId]);
    }

    /**
     * @dev Get grades by year and semester for a student
     */
    function getGradesBySemester(uint256 _studentId, uint256 _year, uint256 _semester) 
        external view returns (Grade[] memory) {
        require(students[_studentId].id != 0, "Student does not exist");
        
        Grade[] memory allGrades = studentGrades[_studentId];
        uint256 count = 0;
        
        // Count matching grades
        for (uint256 i = 0; i < allGrades.length; i++) {
            if (allGrades[i].year == _year && allGrades[i].semester == _semester) {
                count++;
            }
        }
        
        // Create result array
        Grade[] memory result = new Grade[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allGrades.length; i++) {
            if (allGrades[i].year == _year && allGrades[i].semester == _semester) {
                result[index] = allGrades[i];
                index++;
            }
        }
        
        return result;
    }

    /**
     * @dev Get total student count
     */
    function getStudentCount() external view returns (uint256) {
        return studentCounter;
    }

    /**
     * @dev Internal helper to convert uint to string
     */
    function toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
}