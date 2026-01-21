const { expect } = require("chai");
const { ethers } = require("hardhat");
const { BigNumber } = ethers;

describe("UniversityERP", function () {
  let universityERP;
  let admin, professor, student, other;
  let studentId;

  beforeEach(async function () {
    [admin, professor, student, other] = await ethers.getSigners();

    const UniversityERP = await ethers.getContractFactory("UniversityERP");
    universityERP = await UniversityERP.deploy();

    // Add professor role
    await universityERP.addProfessor(professor.address);
  });

  describe("Role Management", function () {
    it("Should set deployer as admin", async function () {
      expect(await universityERP.getRole(admin.address)).to.equal("ADMIN");
    });

    it("Should add professor correctly", async function () {
      expect(await universityERP.getRole(professor.address)).to.equal("PROFESSOR");
    });

    it("Should prevent non-admin from adding professors", async function () {
      await expect(
        universityERP.connect(other).addProfessor(other.address)
      ).to.be.revertedWith("AccessControl: caller is not admin");
    });
  });

  describe("Student Registration", function () {
    it("Should register a new student", async function () {
      const tx = await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      await tx.wait();

      studentId = 1;
      const studentInfo = await universityERP.students(studentId);

      expect(studentInfo.id).to.equal(studentId);
      expect(studentInfo.name).to.equal("John Doe");
      expect(await universityERP.getRole(student.address)).to.equal("STUDENT");
      expect(studentInfo.isActive).to.be.true;
    });

    it("Should prevent duplicate student registration", async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );

      await expect(
        universityERP.registerStudent(
          "Jane Doe",
          "jane.doe@university.edu",
          student.address
        )
      ).to.be.revertedWith("Student already registered with this wallet");
    });
  });

  describe("Grade Management", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      studentId = 1;
    });

    it("Should allow professor to submit grades", async function () {
      await universityERP.connect(professor).submitGrade(
        studentId,
        1,
        1,
        "Mathematics",
        "A"
      );

      const grades = await universityERP.connect(student).getMyGrades();
      expect(grades.length).to.equal(1);
      expect(grades[0].subject).to.equal("Mathematics");
      expect(grades[0].grade).to.equal("A");
    });

    it("Should prevent non-professor from submitting grades", async function () {
      await expect(
        universityERP.connect(other).submitGrade(studentId, 1, 1, "Math", "A")
      ).to.be.revertedWith("AccessControl: caller is not professor");
    });

    it("Should get grades by semester", async function () {
      await universityERP.connect(professor).submitGrade(studentId, 1, 1, "Math", "A");
      await universityERP.connect(professor).submitGrade(studentId, 1, 1, "Physics", "B");
      await universityERP.connect(professor).submitGrade(studentId, 1, 2, "Chemistry", "A");

      const semesterGrades = await universityERP.getGradesBySemester(studentId, 1, 1);
      expect(semesterGrades.length).to.equal(2);
    });
  });

  describe("Fee Management", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      studentId = 1;
    });

    it("Should update fee status correctly", async function () {
      const financialRecordBefore = await universityERP.financialRecords(studentId);
      const totalFees = financialRecordBefore.totalFees; // BigNumber

      console.log("Total fees:", totalFees.toString());

      // ✅ Use BigNumber math
      const halfFees = totalFees.div(BigNumber.from(2));
      await universityERP.updateFeeStatus(studentId, halfFees);

      const financialRecord = await universityERP.financialRecords(studentId);
      expect(financialRecord.paidAmount).to.equal(halfFees);
      expect(financialRecord.fullyPaid).to.be.false;

      const remainingFees = totalFees.sub(halfFees);
      await universityERP.updateFeeStatus(studentId, remainingFees);

      const updatedRecord = await universityERP.financialRecords(studentId);
      expect(updatedRecord.fullyPaid).to.be.true;
    });

    it("Should allow students to view their financial status", async function () {
      const smallAmount = ethers.utils.parseEther("0.3"); // 0.3 ETH
      await universityERP.updateFeeStatus(studentId, smallAmount);

      const myFinancialStatus = await universityERP.connect(student).getMyFinancialStatus();
      expect(myFinancialStatus.paidAmount).to.equal(smallAmount);
    });
  });

  describe("Certificate Management", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      studentId = 1;

      const financialRecord = await universityERP.financialRecords(studentId);
      const totalFees = financialRecord.totalFees;
      await universityERP.updateFeeStatus(studentId, totalFees);
    });

    it("Should issue certificate when requirements are met", async function () {
      await universityERP.issueCertificate(studentId, "Bachelor of Science");

      const certificate = await universityERP.certificates(studentId);
      expect(certificate.issued).to.be.true;
      expect(certificate.degree).to.equal("Bachelor of Science");

      const studentInfo = await universityERP.students(studentId);
      expect(studentInfo.isGraduated).to.be.true;
    });

    it("Should prevent certificate issuance if fees not paid", async function () {
      await universityERP.registerStudent(
        "Jane Doe",
        "jane.doe@university.edu",
        other.address
      );
      const newStudentId = 2;

      await expect(
        universityERP.issueCertificate(newStudentId, "Bachelor of Science")
      ).to.be.revertedWith("Fees not fully paid");
    });

    it("Should verify certificate publicly", async function () {
      await universityERP.issueCertificate(studentId, "Bachelor of Science");

      const [isValid, certificate] = await universityERP.verifyCertificate(studentId);
      expect(isValid).to.be.true;
      expect(certificate.degree).to.equal("Bachelor of Science");
    });
  });

  describe("Access Control", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      studentId = 1;
    });

    it("Should allow students to view only their own grades", async function () {
      await universityERP.connect(professor).submitGrade(studentId, 1, 1, "Math", "A");

      const grades = await universityERP.connect(student).getMyGrades();
      expect(grades.length).to.equal(1);

      await expect(
        universityERP.connect(other).getMyGrades()
      ).to.be.revertedWith("AccessControl: caller is not student");
    });

    it("Should allow professors to view any student's grades", async function () {
      await universityERP.connect(professor).submitGrade(studentId, 1, 1, "Math", "A");

      const grades = await universityERP.connect(professor).getStudentGrades(studentId);
      expect(grades.length).to.equal(1);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple students correctly", async function () {
      await universityERP.registerStudent("Student1", "s1@uni.edu", student.address);
      await universityERP.registerStudent("Student2", "s2@uni.edu", other.address);

      const student1Info = await universityERP.students(1);
      const student2Info = await universityERP.students(2);

      expect(student1Info.name).to.equal("Student1");
      expect(student2Info.name).to.equal("Student2");
    });

    it("Should not allow invalid year/semester in grade submission", async function () {
      await universityERP.registerStudent("Test", "test@uni.edu", student.address);
      studentId = 1;

      await expect(
        universityERP.connect(professor).submitGrade(studentId, 5, 1, "Math", "A")
      ).to.be.revertedWith("Year must be between 1-4");

      await expect(
        universityERP.connect(professor).submitGrade(studentId, 1, 3, "Math", "A")
      ).to.be.revertedWith("Semester must be 1 or 2");
    });

    it("Should not allow accessing non-existent student data", async function () {
      const nonExistentStudent = await universityERP.students(999);
      expect(nonExistentStudent.id).to.equal(0);
    });
  });

  describe("Financial Records", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        "John Doe",
        "john.doe@university.edu",
        student.address
      );
      studentId = 1;
    });

    it("Should have initial financial record", async function () {
      const financialRecord = await universityERP.financialRecords(studentId);
      expect(financialRecord.totalFees).to.be.gt(0);
      expect(financialRecord.paidAmount).to.equal(0);
      expect(financialRecord.fullyPaid).to.be.false;
    });

    it("Should show exact total fees amount", async function () {
      const financialRecord = await universityERP.financialRecords(studentId);
      console.log("Total fees:", financialRecord.totalFees.toString());
    });
  });
});
