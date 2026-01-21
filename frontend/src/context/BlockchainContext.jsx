// // src/context/BlockchainContext.jsx
// import { createContext, useContext, useEffect, useState } from "react";
// import { ethers } from "ethers";
// import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config";

// const BlockchainContext = createContext();

// export const BlockchainProvider = ({ children }) => {
//   const [provider, setProvider] = useState(null);
//   const [signer, setSigner] = useState(null);
//   const [contract, setContract] = useState(null);
//   const [account, setAccount] = useState("");
//   const [role, setRole] = useState("");

//   // connect wallet
//   const connectWallet = async () => {
//     if (window.ethereum) {
//       const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
//       setAccount(accounts[0]);
//     } else {
//       alert("MetaMask not detected");
//     }
//   };

//   useEffect(() => {
//     const loadBlockchain = async () => {
//       if (!window.ethereum) return;
//       const prov = new ethers.BrowserProvider(window.ethereum);
//       const signer = await prov.getSigner();
//       const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

//       setProvider(prov);
//       setSigner(signer);
//       setContract(contract);

//       const accs = await prov.listAccounts();
//       if (accs.length > 0) setAccount(accs[0].address);
//     };
//     loadBlockchain();
//   }, []);

//   // Fetch role from contract
//   useEffect(() => {
//   const fetchRole = async () => {
//     if (contract && account) {
//       try {
//         const role = await contract.getRole(account);
//         console.log("Fetched role:", role);
//         setRole(role);
//       } catch (err) {
//         console.error("Error fetching role:", err);
//       }
//     }
//   };
//   fetchRole();
// }, [contract, account]);


//   return (
//     <BlockchainContext.Provider
//       value={{
//         provider,
//         signer,
//         contract,
//         account,
//         connectWallet,
//         role,
//       }}
//     >
//       {children}
//     </BlockchainContext.Provider>
//   );
// };

// export const useBlockchain = () => useContext(BlockchainContext);


import React, { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../config";

const BlockchainContext = createContext();

export const BlockchainProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not found!");
      return;
    }

    // ✅ Ethers v6 syntax
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    setAccount(address);

    const erpContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    setContract(erpContract);

    console.log("✅ Connected to contract:", CONTRACT_ADDRESS);

    try {
      const userRole = await erpContract.getRole(address);
      setRole(userRole);
      console.log("User role:", userRole);
    } catch (err) {
      console.error("❌ Failed to fetch role:", err);
    }

    setLoading(false);
  };

  useEffect(() => {
    connectWallet();
  }, []);

  return (
    <BlockchainContext.Provider value={{ account, contract, role, loading, connectWallet }}>
      {children}
    </BlockchainContext.Provider>
  );
};

export const useBlockchain = () => useContext(BlockchainContext);
