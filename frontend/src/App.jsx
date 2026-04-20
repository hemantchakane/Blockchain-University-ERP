import { useState } from "react";
import WalletConnect from "./components/WalletConnect";
import Dashboard from "./components/Dashboard";
import CreateStudent from "./components/CreateStudent";
import { api } from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [needsProfile, setNeedsProfile] = useState(false);

  const handleLogin = async (address) => {
    const res = await api.checkStudent(address);

    if (!res.exists) {
      setUser(address);
      setNeedsProfile(true);
    } else {
      setUser(address);
      setRole(res.user.role);
      setNeedsProfile(false);
    }
  };

  if (!user) return <WalletConnect setUser={handleLogin} />;

  if (needsProfile) {
    return (
      <CreateStudent
        wallet={user}
        onCreated={() => setNeedsProfile(false)}
      />
    );
  }

  return <Dashboard user={user} role={role} />;
}

export default App;