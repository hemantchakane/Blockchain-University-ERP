const hre = require("hardhat");

async function main() {
  const contractAddress = "0x5fbdb2315678afecb367f032d93f642f64180aa3";

  const [admin, faculty, student] = await hre.ethers.getSigners();

  const erp = await hre.ethers.getContractAt(
    "UniversityERP",
    contractAddress
  );

  console.log("Admin:", admin.address);
  console.log("Faculty:", faculty.address);
  console.log("Student:", student.address);

  // Add Faculty
  let tx = await erp.addFaculty(faculty.address);
  await tx.wait();
  console.log("✅ Faculty added");

  // Register Student
  tx = await erp.registerStudent(student.address);
  await tx.wait();
  console.log("✅ Student registered");

  // Set Student Name
  tx = await erp.setStudentName(student.address, "John Doe");
  await tx.wait();
  console.log("✅ Student name set");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});