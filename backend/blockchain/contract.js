const { ethers } = require("ethers");

const CONTRACT_ADDRESS = "contract address where blockchain is deployed";
const ABI = require("../../blockchain/artifacts/contracts/UniversityERP.sol/UniversityERP.json").abi;

// Hardhat local node
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

// Admin private key (from hardhat accounts)
const signer = new ethers.Wallet(
  "Account 0 private key",
  provider
);

const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

module.exports = contract;