// src/components/AdminPanel.jsx
import { useState } from "react";
import { useBlockchain } from "../context/BlockchainContext";

export default function AdminPanel() {
  const { contract } = useBlockchain();
  const [professor, setProfessor] = useState("");
  const [student, setStudent] = useState({ name: "", email: "", wallet: "" });
  const [feeUpdate, setFeeUpdate] = useState({ id: "", amount: "" });
  const [certificate, setCertificate] = useState({ id: "", degree: "" });
  const [status, setStatus] = useState("");

  const handleAddProfessor = async () => {
    try {
      const tx = await contract.addProfessor(professor);
      await tx.wait();
      setStatus("Professor added successfully!");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  const handleRegisterStudent = async () => {
    try {
      const tx = await contract.registerStudent(student.name, student.email, student.wallet);
      await tx.wait();
      setStatus("Student registered successfully!");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  const handleUpdateFee = async () => {
    try {
      const tx = await contract.updateFeeStatus(feeUpdate.id, feeUpdate.amount);
      await tx.wait();
      setStatus("Fee updated successfully!");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  const handleIssueCertificate = async () => {
    try {
      const tx = await contract.issueCertificate(certificate.id, certificate.degree);
      await tx.wait();
      setStatus("Certificate issued successfully!");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="p-6 bg-gray-100 rounded-2xl shadow-lg space-y-6">
      <h2 className="text-2xl font-bold">Admin Panel</h2>

      {/* Add Professor */}
      <div className="space-y-2">
        <h3 className="font-semibold">Add Professor</h3>
        <input
          type="text"
          placeholder="Professor Wallet Address"
          className="input"
          onChange={(e) => setProfessor(e.target.value)}
        />
        <button onClick={handleAddProfessor} className="btn">Add</button>
      </div>

      {/* Register Student */}
      <div className="space-y-2">
        <h3 className="font-semibold">Register Student</h3>
        <input type="text" placeholder="Name" className="input" onChange={(e) => setStudent({ ...student, name: e.target.value })} />
        <input type="email" placeholder="Email" className="input" onChange={(e) => setStudent({ ...student, email: e.target.value })} />
        <input type="text" placeholder="Wallet Address" className="input" onChange={(e) => setStudent({ ...student, wallet: e.target.value })} />
        <button onClick={handleRegisterStudent} className="btn">Register</button>
      </div>

      {/* Update Fees */}
      <div className="space-y-2">
        <h3 className="font-semibold">Update Fee Status</h3>
        <input type="number" placeholder="Student ID" className="input" onChange={(e) => setFeeUpdate({ ...feeUpdate, id: e.target.value })} />
        <input type="number" placeholder="Paid Amount (wei)" className="input" onChange={(e) => setFeeUpdate({ ...feeUpdate, amount: e.target.value })} />
        <button onClick={handleUpdateFee} className="btn">Update</button>
      </div>

      {/* Issue Certificate */}
      <div className="space-y-2">
        <h3 className="font-semibold">Issue Certificate</h3>
        <input type="number" placeholder="Student ID" className="input" onChange={(e) => setCertificate({ ...certificate, id: e.target.value })} />
        <input type="text" placeholder="Degree" className="input" onChange={(e) => setCertificate({ ...certificate, degree: e.target.value })} />
        <button onClick={handleIssueCertificate} className="btn">Issue</button>
      </div>

      {status && <p className="text-sm text-gray-700 mt-4">{status}</p>}
    </div>
  );
}
