import { useEffect, useState } from "react";
import { api } from "../api";

export default function Records({ user }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.getRecords(user).then((res) => {
      if (Array.isArray(res)) {
        setData(res);
      }
    });
  }, [user]);

  const verify = async (id) => {
    const res = await api.verifySubject(id);

    if (res.verified) {
      alert("✅ Record Verified on Blockchain");
    } else {
      alert("❌ Tampered Record Detected");
    }
  };

  return (
    <div>
      <div className="grid gap-5">
        {data.map((row) => (
          <div
            key={row.id}
            className="bg-white border rounded-2xl shadow p-5"
          >
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-bold">
                {row.subject}
              </h2>

              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-xl text-sm">
                Grade {row.grade}
              </span>
            </div>

            <p><strong>Name:</strong> {row.name}</p>
            <p><strong>Year:</strong> {row.year_number}</p>
            <p><strong>Semester:</strong> {row.semester_number}</p>

            <button
              onClick={() => verify(row.id)}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl"
            >
              Verify Record
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}