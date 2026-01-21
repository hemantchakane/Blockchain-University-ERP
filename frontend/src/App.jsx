// src/App.jsx
import ConnectWallet from "./components/ConnectWallet";
import AdminPanel from "./components/AdminPanel";
import ProfessorPanel from "./components/ProfessorPanel";
import StudentPanel from "./components/StudentPanel";
import VerifyCertificate from "./components/VerifyCertificate";
import { useBlockchain } from "./context/BlockchainContext";

export default function App() {
  const { role } = useBlockchain();

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      <ConnectWallet />

      {role === "ADMIN" && <AdminPanel />}
      {role === "PROFESSOR" && <ProfessorPanel />}
      {role === "STUDENT" && <StudentPanel />}
      {role === "NONE" && <VerifyCertificate />}
    </div>
  );
}
