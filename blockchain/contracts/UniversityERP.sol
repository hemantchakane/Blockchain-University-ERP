// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AccessControl.sol";

contract UniversityERP is AccessControl {

    // ---------------- DATA STRUCTURES ----------------

    struct Subject {
        uint id;
        string name;
        string grade;
    }

    struct Semester {
        uint id;
        uint subjectCount;
        mapping(uint => Subject) subjects;
    }

    struct Year {
        uint id;
        uint semesterCount;
        mapping(uint => Semester) semesters;
    }

    struct Student {
        string name;
        uint yearCount;
        mapping(uint => Year) academicYears;
    }

    mapping(address => Student) private students;

    // NEW HASH STORAGE
    mapping(uint => string) public subjectHashes;

    // ---------------- EVENTS ----------------

    event StudentNameSet(address indexed student, string name);
    event YearAdded(address indexed student, uint yearId);
    event SemesterAdded(address indexed student, uint yearId, uint semesterId);
    event SubjectAdded(address indexed student, uint yearId, uint semesterId, string subject, string grade);

    event HashStored(uint subjectId, string hash);

    // ---------------- STUDENT MANAGEMENT ----------------

    function setStudentName(address _student, string memory _name) public onlyAdmin {
        require(isStudent[_student], "Not registered student");

        students[_student].name = _name;

        emit StudentNameSet(_student, _name);
    }

    // ---------------- ACADEMIC STRUCTURE ----------------

    function addYear(address _student) public onlyFaculty {
        require(isStudent[_student], "Invalid student");

        Student storage s = students[_student];

        s.yearCount++;

        Year storage y = s.academicYears[s.yearCount];
        y.id = s.yearCount;

        emit YearAdded(_student, y.id);
    }

    function addSemester(address _student, uint _yearId) public onlyFaculty {
        require(isStudent[_student], "Invalid student");

        Year storage y = students[_student].academicYears[_yearId];

        require(y.id != 0, "Year does not exist");

        y.semesterCount++;

        Semester storage sem = y.semesters[y.semesterCount];
        sem.id = y.semesterCount;

        emit SemesterAdded(_student, _yearId, sem.id);
    }

    function addSubject(
        address _student,
        uint _yearId,
        uint _semesterId,
        string memory _name,
        string memory _grade
    ) public onlyFaculty {

        Semester storage sem = students[_student]
            .academicYears[_yearId]
            .semesters[_semesterId];

        require(sem.id != 0, "Semester does not exist");

        sem.subjectCount++;

        sem.subjects[sem.subjectCount] = Subject({
            id: sem.subjectCount,
            name: _name,
            grade: _grade
        });

        emit SubjectAdded(_student, _yearId, _semesterId, _name, _grade);
    }

    // ---------------- BLOCKCHAIN HASH ----------------

    function storeSubjectHash(
        uint _subjectId,
        string memory _hash
    ) public onlyFaculty {

        subjectHashes[_subjectId] = _hash;

        emit HashStored(_subjectId, _hash);
    }

    function getSubjectHash(
        uint _subjectId
    ) public view returns (string memory) {

        return subjectHashes[_subjectId];
    }

    // ---------------- VIEW FUNCTIONS ----------------

    function getStudentName(address _student) public view returns (string memory) {
        return students[_student].name;
    }

    function getYearCount(address _student) public view returns (uint) {
        return students[_student].yearCount;
    }

    function getSemesterCount(address _student, uint _yearId) public view returns (uint) {
        return students[_student].academicYears[_yearId].semesterCount;
    }

    function getSubject(
        address _student,
        uint _yearId,
        uint _semesterId,
        uint _subjectId
    ) public view returns (string memory, string memory) {

        Subject storage sub = students[_student]
            .academicYears[_yearId]
            .semesters[_semesterId]
            .subjects[_subjectId];

        return (sub.name, sub.grade);
    }
}