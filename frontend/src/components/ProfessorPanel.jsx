// src/components/ProfessorPanel.jsx
import { useState } from "react";
import { useBlockchain } from "../context/BlockchainContext";

export default function ProfessorPanel() {
  const { contract } = useBlockchain();
  const [data, setData] = useState({ studentId: "", year: "", semester: "", subject: "", grade: "" });
  const [status, setStatus] = useState("");

  const submitGrade = async () => {
    try {
      const tx = await contract.submitGrade(
        data.studentId,
        data.year,
        data.semester,
        data.subject,
        data.grade
      );
      await tx.wait();
      setStatus("Grade submitted!");
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="p-6 bg-gray-100 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Professor Panel</h2>

      <div className="grid gap-2">
        <input className="input" placeholder="Student ID" onChange={(e) => setData({ ...data, studentId: e.target.value })} />
        <input className="input" placeholder="Year (1-4)" onChange={(e) => setData({ ...data, year: e.target.value })} />
        <input className="input" placeholder="Semester (1-2)" onChange={(e) => setData({ ...data, semester: e.target.value })} />
        <input className="input" placeholder="Subject" onChange={(e) => setData({ ...data, subject: e.target.value })} />
        <input className="input" placeholder="Grade (A/B/C)" onChange={(e) => setData({ ...data, grade: e.target.value })} />
        <button onClick={submitGrade} className="btn">Submit</button>
      </div>

      {status && <p className="mt-3 text-gray-700">{status}</p>}
    </div>
  );
}
