import { useState } from "react";
import { api } from "../api";

export default function AddSubject({ user }) {
  const [form, setForm] = useState({
    yearId: "",
    semesterId: "",
    name: "",
    grade: "",
  });

  const handleSubmit = async () => {
    const res = await api.addSubject(
      user,
      form.yearId,
      form.semesterId,
      form.name,
      form.grade
    );

    alert(res.message || "Subject Added");

    setForm({
      yearId: "",
      semesterId: "",
      name: "",
      grade: "",
    });
  };

  return (
    <div className="bg-slate-50 p-6 rounded-2xl shadow">
      <h2 className="text-xl font-bold mb-4">
        Add Subject
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <input
          className="border p-3 rounded-xl"
          placeholder="Year ID"
          value={form.yearId}
          onChange={(e) =>
            setForm({ ...form, yearId: e.target.value })
          }
        />

        <input
          className="border p-3 rounded-xl"
          placeholder="Semester ID"
          value={form.semesterId}
          onChange={(e) =>
            setForm({ ...form, semesterId: e.target.value })
          }
        />

        <input
          className="border p-3 rounded-xl"
          placeholder="Subject Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          className="border p-3 rounded-xl"
          placeholder="Grade"
          value={form.grade}
          onChange={(e) =>
            setForm({ ...form, grade: e.target.value })
          }
        />
      </div>

      <button
        onClick={handleSubmit}
        className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl"
      >
        Add Subject
      </button>
    </div>
  );
}