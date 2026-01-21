// src/components/StudentPanel.jsx
import { useBlockchain } from "../context/BlockchainContext";
import { useState } from "react";

export default function StudentPanel() {
  const { contract } = useBlockchain();
  const [grades, setGrades] = useState([]);
  const [finance, setFinance] = useState(null);
  const [certificate, setCertificate] = useState(null);

  const loadMyData = async () => {
    const grades = await contract.getMyGrades();
    const finance = await contract.getMyFinancialStatus();
    let certificate;
    try {
      certificate = await contract.getMyCertificate();
    } catch {
      certificate = null;
    }
    setGrades(grades);
    setFinance(finance);
    setCertificate(certificate);
  };

  return (
    <div className="p-6 bg-gray-100 rounded-2xl shadow-lg space-y-4">
      <h2 className="text-2xl font-bold">Student Dashboard</h2>
      <button onClick={loadMyData} className="btn">Load My Data</button>

      {finance && (
        <div className="bg-white p-3 rounded-lg shadow">
          <h3 className="font-semibold">Financial Status</h3>
          <p>Total Fees: {finance.totalFees.toString()}</p>
          <p>Paid: {finance.paidAmount.toString()}</p>
          <p>Status: {finance.fullyPaid ? "✅ Fully Paid" : "❌ Pending"}</p>
        </div>
      )}

      {grades.length > 0 && (
        <div className="bg-white p-3 rounded-lg shadow">
          <h3 className="font-semibold">Grades</h3>
          <ul>
            {grades.map((g, i) => (
              <li key={i}>{g.subject} - {g.grade}</li>
            ))}
          </ul>
        </div>
      )}

      {certificate && (
        <div className="bg-white p-3 rounded-lg shadow">
          <h3 className="font-semibold">Certificate</h3>
          <p>Degree: {certificate.degree}</p>
          <p>Graduation: {new Date(Number(certificate.graduationDate) * 1000).toLocaleDateString()}</p>
          <p>Hash: {certificate.certificateHash}</p>
        </div>
      )}
    </div>
  );
}
