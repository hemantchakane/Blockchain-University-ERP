const { ethers } = require("ethers");

const abi =
require("../../blockchain/artifacts/contracts/UniversityERP.sol/UniversityERP.json").abi;

const provider =
new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

const contractAddress =
"0x5FbDB2315678afecb367f032d93F642f64180aa3";

function getContract(privateKey) {
  const wallet = new ethers.Wallet(privateKey, provider);

  return new ethers.Contract(
    contractAddress,
    abi,
    wallet
  );
}

module.exports = { getContract };