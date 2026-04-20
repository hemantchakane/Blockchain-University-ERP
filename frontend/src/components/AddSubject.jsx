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
    const res = await api.addSubject({
      wallet: user,
      ...form,
    });

    alert(JSON.stringify(res));
  };

  return (
    <div>
      <input placeholder="Year ID" onChange={e => setForm({...form, yearId: e.target.value})} />
      <input placeholder="Semester ID" onChange={e => setForm({...form, semesterId: e.target.value})} />
      <input placeholder="Subject" onChange={e => setForm({...form, name: e.target.value})} />
      <input placeholder="Grade" onChange={e => setForm({...form, grade: e.target.value})} />

      <button onClick={handleSubmit} className="bg-green-500 text-white px-3 py-2">
        Add Subject
      </button>
    </div>
  );
}