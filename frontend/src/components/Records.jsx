import { useEffect, useState } from "react";
import { api } from "../api";

export default function Records({ user }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadRecords();
    }
  }, [user]);

  const loadRecords = async () => {
    try {
      setLoading(true);

      const res = await api.getRecords(user);

      if (Array.isArray(res)) {
        setData(res);
      } else {
        setData([]);
      }

    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const verify = async (id) => {
    try {
      const res = await api.verifySubject(id);

      if (res.verified) {
        alert("✅ Record Verified on Blockchain");
      } else {
        alert("❌ Tampered Record Detected");
      }

    } catch (err) {
      alert("Verification failed");
    }
  };

  const getPoint = (grade) => {
    const map = {
      O: 10,
      "A+": 9,
      A: 8,
      "B+": 7,
      B: 6,
      C: 5,
      P: 4,
      F: 0
    };

    return map[grade] || 0;
  };

  const cgpa =
    data.length > 0
      ? (
          data.reduce(
            (sum, row) =>
              sum + getPoint(row.grade),
            0
          ) / data.length
        ).toFixed(2)
      : "0.00";

  return (
    <div className="space-y-6">

      {/* CGPA CARD */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-bold">
          Academic Performance
        </h2>

        <p className="text-4xl font-bold mt-2">
          CGPA: {cgpa}
        </p>

        <p className="mt-2 text-sm">
          Calculated using SPPU Grade Points
        </p>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="bg-white p-5 rounded-2xl shadow">
          Loading records...
        </div>
      ) : (
        <div className="grid gap-5">

          {data.length === 0 ? (
            <div className="bg-white p-5 rounded-2xl shadow">
              No records found.
            </div>
          ) : (
            data.map((row) => (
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

                <p>
                  <strong>Name:</strong>{" "}
                  {row.name}
                </p>

                <p>
                  <strong>Year:</strong>{" "}
                  {row.year_number}
                </p>

                <p>
                  <strong>Semester:</strong>{" "}
                  {row.semester_number}
                </p>

                <button
                  onClick={() =>
                    verify(row.id)
                  }
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl"
                >
                  Verify Record
                </button>
              </div>
            ))
          )}

        </div>
      )}

    </div>
  );
}