export default function WalletConnect({ setUser }) {
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert("Install MetaMask");
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const wallet = accounts[0].toLowerCase();

      setUser(wallet);

    } catch (err) {
      console.error(err);
      alert("Wallet connection failed");
    }
  };

  return (
    <div className="p-6">
      <button
        onClick={connectWallet}
        className="bg-blue-500 text-white px-4 py-2"
      >
        Connect Wallet
      </button>
    </div>
  );
}