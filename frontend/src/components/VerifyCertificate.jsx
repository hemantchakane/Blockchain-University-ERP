// src/components/VerifyCertificate.jsx
import { useState } from "react";
import { useBlockchain } from "../context/BlockchainContext";

export default function VerifyCertificate() {
  const { contract } = useBlockchain();
  const [studentId, setStudentId] = useState("");
  const [certificate, setCertificate] = useState(null);
  const [status, setStatus] = useState("");

  const verify = async () => {
    try {
      const [valid, cert] = await contract.verifyCertificate(studentId);
      setCertificate(cert);
      setStatus(valid ? "✅ Valid Certificate" : "❌ Not Issued");
    } catch (err) {
      setStatus("Error verifying certificate");
    }
  };

  return (
    <div className="p-6 bg-gray-100 rounded-2xl shadow-lg space-y-2">
      <h2 className="text-2xl font-bold">Verify Certificate</h2>
      <input
        type="number"
        placeholder="Student ID"
        className="input"
        onChange={(e) => setStudentId(e.target.value)}
      />
      <button onClick={verify} className="btn">Verify</button>

      {status && <p className="mt-2">{status}</p>}
      {certificate && certificate.issued && (
        <div className="bg-white p-3 rounded-lg mt-2">
          <p>Degree: {certificate.degree}</p>
          <p>Certificate Hash: {certificate.certificateHash}</p>
        </div>
      )}
    </div>
  );
}
