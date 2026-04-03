const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UniversityERP", function () {
  let universityERP;
  let admin, professor, student, other;

  beforeEach(async function () {
    [admin, professor, student, other] = await ethers.getSigners();

    const UniversityERP = await ethers.getContractFactory("UniversityERP");
    universityERP = await UniversityERP.deploy();
    await universityERP.deployed();

    const PROFESSOR_ROLE = await universityERP.PROFESSOR_ROLE();
    await universityERP.grantRole(PROFESSOR_ROLE, professor.address);
  });

  // -----------------------------
  // Role Management
  // -----------------------------

  describe("Role Management", function () {
    it("Should set deployer as admin", async function () {
      const ADMIN_ROLE = await universityERP.ADMIN_ROLE();
      expect(await universityERP.hasRole(ADMIN_ROLE, admin.address)).to.equal(
        true,
      );
    });

    it("Should add professor correctly", async function () {
      const PROFESSOR_ROLE = await universityERP.PROFESSOR_ROLE();

      expect(
        await universityERP.hasRole(PROFESSOR_ROLE, professor.address),
      ).to.equal(true);
    });
  });

  // -----------------------------
  // Student Registration
  // -----------------------------

  describe("Student Registration", function () {
    it("Should register student", async function () {
      await universityERP.registerStudent(
        student.address,
        "John Doe",
        "john@uni.com",
        ethers.utils.parseEther("10"),
      );

      const studentData = await universityERP.getStudent(student.address);

      expect(studentData.name).to.equal("John Doe");
    });
  });

  // -----------------------------
  // Grade Management
  // -----------------------------

  describe("Grade Management", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        student.address,
        "John Doe",
        "john@uni.com",
        ethers.utils.parseEther("10"),
      );
    });

    it("Professor should submit grade", async function () {
      await universityERP
        .connect(professor)
        .submitGrade(student.address, "Math", "A");

      const grades = await universityERP.getGrades(student.address);

      expect(grades.length).to.equal(1);
      expect(grades[0].grade).to.equal("A");
    });

    it("Non professor should not submit grade", async function () {
      await expect(
        universityERP.connect(other).submitGrade(student.address, "Math", "A"),
      ).to.be.reverted;
    });
  });

  // -----------------------------
  // Fee Payment
  // -----------------------------

  describe("Fee Payment", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        student.address,
        "John Doe",
        "john@uni.com",
        ethers.utils.parseEther("10"),
      );
    });

    it("Student should pay fees", async function () {
      await universityERP.connect(student).payFees({
        value: ethers.utils.parseEther("1"),
      });

      const studentData = await universityERP.getStudent(student.address);

      expect(studentData.paidFees).to.equal(ethers.utils.parseEther("1"));
    });
  });

  // -----------------------------
  // Certificate
  // -----------------------------

  describe("Certificate", function () {
    beforeEach(async function () {
      await universityERP.registerStudent(
        student.address,
        "John Doe",
        "john@uni.com",
        ethers.utils.parseEther("10"),
      );
    });

    it("Admin should issue certificate", async function () {
      // Pay fees first
      await universityERP.connect(student).payFees({
        value: ethers.utils.parseEther("10"),
      });

      await universityERP.issueCertificate(student.address, "B.Tech");

      const certificates = await universityERP.getCertificates(student.address);

      expect(certificates.length).to.equal(1);
      expect(certificates[0].degree).to.equal("B.Tech");
    });
  });

  // -----------------------------
  // Access Control
  // -----------------------------

  describe("Access Control", function () {
    it("Non admin cannot register student", async function () {
      await expect(
        universityERP
          .connect(other)
          .registerStudent(
            student.address,
            "John",
            "john@uni.com",
            ethers.utils.parseEther("10"),
          ),
      ).to.be.reverted;
    });
  });
});
