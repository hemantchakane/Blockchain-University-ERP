import { useState } from "react";
import { api } from "../api";

export default function CreateStudent({ wallet, onCreated }) {
  const [name, setName] = useState("");

  const handleSubmit = async () => {
    if (!name) return alert("Enter name");

    const res = await api.createStudent(wallet, name);

    if (res.error) {
      alert(res.error);
      return;
    }

    onCreated();
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="bg-white p-6 shadow rounded">
        <h2 className="mb-4 text-lg">Create Profile</h2>

        <input
          className="border p-2 mb-3 w-full"
          placeholder="Enter name"
          onChange={(e) => setName(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white px-4 py-2"
        >
          Create
        </button>
      </div>
    </div>
  );
}