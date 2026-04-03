const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {

    console.log("⚙️ Setting up roles...");

    // Load deployed.json
    const deployedPath = path.join(__dirname, "../deployed.json");
    const deployed = JSON.parse(fs.readFileSync(deployedPath, "utf8"));

    const contractAddress = deployed.UniversityERP.address;

    console.log("Using contract:", contractAddress);

    const [admin, professor, student, student2] = await hre.ethers.getSigners();

    const universityERP = await hre.ethers.getContractAt(
        "UniversityERP",
        contractAddress
    );

    const PROFESSOR_ROLE = await universityERP.PROFESSOR_ROLE();

    console.log("Assigning professor role...");

    await universityERP.grantRole(PROFESSOR_ROLE, professor.address);

    console.log("Registering students...");

    await universityERP.registerStudent(
        student.address,
        "John Doe",
        "john@university.edu",
        hre.ethers.utils.parseEther("10")
    );

    await universityERP.registerStudent(
        student2.address,
        "Jane Doe",
        "jane@university.edu",
        hre.ethers.utils.parseEther("12")
    );

    console.log("✅ Setup complete");
}

main().catch((error) => {
    console.error("❌ Setup failed:", error);
    process.exitCode = 1;
});