const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {

    console.log("🚀 Deploying University ERP System...");

    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying with account:", deployer.address);

    const UniversityERP = await hre.ethers.getContractFactory("UniversityERP");

    const universityERP = await UniversityERP.deploy();

    await universityERP.deployed();

    const address = universityERP.address;

    console.log("✅ UniversityERP deployed to:", address);

    // Save to deployed.json
    const deployedPath = path.join(__dirname, "../deployed.json");

    const data = {
        network: "localhost",
        UniversityERP: {
            address: address
        }
    };

    fs.writeFileSync(deployedPath, JSON.stringify(data, null, 2));

    console.log("📄 Contract address saved to deployed.json");

}

main().catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exitCode = 1;
});