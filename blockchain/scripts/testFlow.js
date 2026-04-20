const hre = require("hardhat");

async function main() {
  const contractAddress = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

  const [admin, faculty, student] = await hre.ethers.getSigners();

  const erp = await hre.ethers.getContractAt(
    "UniversityERP",
    contractAddress
  );

  // ---------------- ADD YEAR ----------------
  let tx = await erp.connect(faculty).addYear(student.address);
  await tx.wait();
  console.log("✅ Year added");

  // ---------------- ADD SEMESTER ----------------
  tx = await erp.connect(faculty).addSemester(student.address, 1);
  await tx.wait();
  console.log("✅ Semester added");

  // ---------------- ADD SUBJECT ----------------
  tx = await erp.connect(faculty).addSubject(
    student.address,
    1,
    1,
    "Math",
    "A"
  );
  await tx.wait();
  console.log("✅ Subject added");

  // ---------------- FETCH DATA ----------------
  const name = await erp.getStudentName(student.address);
  console.log("Student Name:", name);

  const yearCount = await erp.getYearCount(student.address);
  console.log("Years:", yearCount.toString());

  const semCount = await erp.getSemesterCount(student.address, 1);
  console.log("Semesters in Year 1:", semCount.toString());

  const subject = await erp.getSubject(student.address, 1, 1, 1);
  console.log("Subject:", subject);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});