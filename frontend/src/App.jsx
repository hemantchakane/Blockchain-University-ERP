import { useEffect, useState } from "react";
import WalletConnect from "./components/WalletConnect";
import Dashboard from "./components/Dashboard";
import CreateStudent from "./components/CreateStudent";
import { api } from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [needsProfile, setNeedsProfile] = useState(false);

  const handleLogin = async (address) => {
    const res = await api.checkStudent(address.toLowerCase());

    if (res.exists) {
      setUser(address);
      setRole(res.user.role);

      if (res.user.role === "student" && !res.user.name) {
        setNeedsProfile(true);
      } else {
        setNeedsProfile(false);
      }
    } else {
      setUser(address);
      setRole("student");
      setNeedsProfile(true);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => {
        window.location.reload();
      });
    }
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-[420px] text-center">
          <h1 className="text-3xl font-bold mb-3">
            Blockchain University ERP
          </h1>
          <p className="text-slate-300 mb-6">
            Secure Academic Records with MetaMask Verification
          </p>

          <WalletConnect setUser={handleLogin} />
        </div>
      </div>
    );
  }

  if (needsProfile) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-[450px]">
          <CreateStudent
            wallet={user}
            onCreated={() => setNeedsProfile(false)}
          />
        </div>
      </div>
    );
  }

  return <Dashboard user={user} role={role} />;
}

export default App;