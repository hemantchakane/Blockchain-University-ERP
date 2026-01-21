// src/components/ConnectWallet.jsx
import { useBlockchain } from "../context/BlockchainContext";

export default function ConnectWallet() {
  const { account, connectWallet, role } = useBlockchain();

  return (
    <div className="flex items-center justify-between p-4 bg-gray-800 text-white rounded-2xl shadow-md">
      <div>
        {account ? (
          <p>
            Connected: <span className="text-green-400">{account.slice(0, 6)}...{account.slice(-4)}</span> ({role})
          </p>
        ) : (
          <p>Not connected</p>
        )}
      </div>
      <button
        onClick={connectWallet}
        className="bg-blue-500 hover:bg-blue-600 px-4 py-2 rounded-xl font-semibold"
      >
        {account ? "Connected" : "Connect Wallet"}
      </button>
    </div>
  );
}
