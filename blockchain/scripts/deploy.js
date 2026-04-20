const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with:", deployer.address);

  const UniversityERP = await hre.ethers.getContractFactory("UniversityERP");

  const erp = await UniversityERP.deploy();
  await erp.deployed();
  const address = await erp.address;

  console.log("UniversityERP deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});