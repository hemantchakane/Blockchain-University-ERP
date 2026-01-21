const { ethers } = require("hardhat");

async function main() {
  console.log("🔧 Setting up roles for University ERP System...");

  const CONTRACT_ADDRESS = "0xa404817D56d9299a604E1edDC666E6272674E68D"; // Replace with your deployed contract address

  const universityERP = await ethers.getContractAt("UniversityERP", CONTRACT_ADDRESS);
  const accounts = await ethers.getSigners();
  const admin = accounts[0];

  console.log("Setting up roles with admin:", admin.address);
  console.log("Available accounts:", accounts.length);

  // Add professors
  const professors = accounts.slice(1, 3); // accounts[1] & accounts[2]

  for (let i = 0; i < professors.length; i++) {
    const professor = professors[i];
    try {
      console.log(`Adding professor ${i + 1}: ${professor.address}`);
      const tx = await universityERP.connect(admin).addProfessor(professor.address);
      await tx.wait(); // ensure mined

      const role = await universityERP.getRole(professor.address);
      console.log(`✅ Professor ${i + 1} added successfully. Role: ${role}`);
    } catch (error) {
      console.log(`❌ Failed to add professor ${i + 1}:`, error.message);
    }
  }

  // Register a sample student
  try {
    console.log("\nRegistering a sample student...");
    const student = accounts[3];
    const tx = await universityERP.connect(admin).registerStudent(
      "John Doe",
      "john.doe@university.edu",
      student.address
    );
    await tx.wait();

    const studentRole = await universityERP.getRole(student.address);
    console.log(`✅ Sample student registered: ${student.address}`);
    console.log(`Student role: ${studentRole}`);
  } catch (error) {
    console.log("❌ Failed to register student:", error.message);
  }

  console.log("\n🎉 Role setup completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
