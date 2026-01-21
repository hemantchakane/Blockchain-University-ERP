const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying University ERP System...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Get account balance (Ethers v5 syntax)
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.utils.formatEther(balance), "ETH");

  // Deploy contract
  const UniversityERP = await ethers.getContractFactory("UniversityERP");
  const universityERP = await UniversityERP.deploy();
  await universityERP.deployed();

  console.log("✅ UniversityERP deployed to:", universityERP.address);
  console.log("Deployer set as initial ADMIN");

  // Verify deployer role
  const deployerRole = await universityERP.getRole(deployer.address);
  console.log("Deployer role:", deployerRole);

  console.log("\n🎉 Deployment completed successfully!");
  return universityERP.address;
}

main()
  .then((address) => {
    console.log("Contract address:", address);
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
