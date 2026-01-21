const { ethers } = require("hardhat");

async function main() {
  const CONTRACT_ADDRESS = "0xYourContractAddress";
  const ADDRESS_TO_CHECK = "0xYourWalletAddress";

  const UniversityERP = await ethers.getContractFactory("UniversityERP");
  const uni = UniversityERP.attach(CONTRACT_ADDRESS);

  const role = await uni.getRole(ADDRESS_TO_CHECK);
  console.log("Role for", ADDRESS_TO_CHECK, "is:", role);
}

main().catch(console.error);
