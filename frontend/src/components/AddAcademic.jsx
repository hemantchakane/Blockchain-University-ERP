import { useState } from "react";
import { api } from "../api";

export default function AddAcademic({ user }) {
  const [yearId, setYearId] = useState("");

  const addYear = async () => {
    const res = await api.addYear(user);
    alert(JSON.stringify(res));
  };

  const addSemester = async () => {
    const res = await api.addSemester(user, yearId);
    alert(JSON.stringify(res));
  };

  return (
    <div className="mb-4">
      <button onClick={addYear} className="bg-blue-500 text-white px-3 py-2">
        Add Year
      </button>

      <input
        placeholder="Year ID"
        onChange={(e) => setYearId(e.target.value)}
        className="border p-2 ml-2"
      />

      <button
        onClick={addSemester}
        className="bg-green-500 text-white px-3 py-2 ml-2"
      >
        Add Semester
      </button>
    </div>
  );
}