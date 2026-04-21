import { useState } from "react";
import { api } from "../api";

export default function AddAcademic({ user }) {
  const [yearId, setYearId] = useState("");

  const addYear = async () => {
    const res = await api.addYear(user);
    alert(res.message || "Year Added");
  };

  const addSemester = async () => {
    const res = await api.addSemester(yearId);
    alert(res.message || "Semester Added");
    setYearId("");
  };

  return (
    <div className="bg-slate-50 p-6 rounded-2xl shadow mb-6">
      <h2 className="text-xl font-bold mb-4">
        Academic Management
      </h2>

      <div className="flex gap-4 flex-wrap">

        <button
          onClick={addYear}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl"
        >
          Add New Year
        </button>

        <input
          className="border p-3 rounded-xl"
          placeholder="Enter Year ID"
          value={yearId}
          onChange={(e) => setYearId(e.target.value)}
        />

        <button
          onClick={addSemester}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl"
        >
          Add Semester
        </button>

      </div>
    </div>
  );
}