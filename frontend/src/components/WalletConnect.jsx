import { useState } from "react";
import { api } from "../api";
import { ethers } from "ethers";

export default function WalletConnect({ setUser }) {
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      await provider.send("eth_requestAccounts", []);

      const signer = provider.getSigner();
      const address = await signer.getAddress();

      const { nonce } = await api.getNonce(address);

      const signature = await signer.signMessage(nonce);

      const res = await api.verify(address, signature);

      if (res.success) {
        setUser(address);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <button
        onClick={connectWallet}
        disabled={loading}
        className="bg-blue-500 text-white px-6 py-3 rounded"
      >
        {loading ? "Connecting..." : "Connect Wallet"}
      </button>
    </div>
  );
}