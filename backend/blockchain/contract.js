const { ethers } = require("ethers");

const abi =
require("../../blockchain/artifacts/contracts/UniversityERP.sol/UniversityERP.json").abi;

const provider = new ethers.providers.JsonRpcProvider(
  "http://127.0.0.1:8545"
);

// ✅ FACULTY ACCOUNT #1 PRIVATE KEY
const privateKey =
"0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";

const wallet = new ethers.Wallet(
  privateKey,
  provider
);

// ✅ Your deployed contract address
const contractAddress =
"0x5FbDB2315678afecb367f032d93F642f64180aa3";

const contract = new ethers.Contract(
  contractAddress,
  abi,
  wallet
);

module.exports = contract;