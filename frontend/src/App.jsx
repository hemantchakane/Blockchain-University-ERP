import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import WalletConnect from "./components/WalletConnect";
import Dashboard from "./components/Dashboard";
import VerifyPage from "./components/VerifyPage";

function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const savedWallet =
      localStorage.getItem("wallet");

    const savedRole =
      localStorage.getItem("role");

    if (savedWallet && savedRole) {
      setUser(savedWallet);
      setRole(savedRole);
    }

    if (window.ethereum) {
      window.ethereum.on(
        "accountsChanged",
        () => {
          localStorage.clear();
          window.location.reload();
        }
      );
    }
  }, []);

  return (
    <BrowserRouter>

      <Routes>

        {/* QR Verification Route */}
        <Route
          path="/verify/:wallet"
          element={<VerifyPage />}
        />

        {/* Main App Route */}
        <Route
          path="/"
          element={
            !user ? (
              <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
                <div className="bg-slate-800 p-8 rounded-2xl shadow-xl w-[420px] text-center">

                  <h1 className="text-3xl font-bold mb-3">
                    Blockchain University ERP
                  </h1>

                  <p className="text-slate-300 mb-6">
                    Secure Academic Records
                  </p>

                  <WalletConnect
                    setUser={setUser}
                    setRole={setRole}
                  />

                </div>
              </div>
            ) : (
              <Dashboard
                user={user}
                role={role}
              />
            )
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;