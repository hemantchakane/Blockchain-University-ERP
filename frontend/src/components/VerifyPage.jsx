import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";

export default function VerifyPage() {
  const { wallet } = useParams();

  const [records, setRecords] = useState([]);
  const [name, setName] = useState("Loading...");
  const [cgpa, setCgpa] = useState("0.00");
  const [loading, setLoading] = useState(true);

  const gradeMap = {
    O: 10,
    "A+": 9,
    A: 8,
    "B+": 7,
    B: 6,
    C: 5,
    P: 4,
    F: 0
  };

  useEffect(() => {
    if (wallet) {
      loadData();
    }
  }, [wallet]);

  const loadData = async () => {
    try {
      setLoading(true);

      const cleanWallet =
        decodeURIComponent(wallet).trim();

      const data =
        await api.getRecords(cleanWallet);

      console.log("VERIFY DATA:", data);

      if (
        !Array.isArray(data) ||
        data.length === 0
      ) {
        setName("No Record Found");
        setRecords([]);
        setCgpa("0.00");
        setLoading(false);
        return;
      }

      setRecords(data);

      setName(
        data[0].name || "Student"
      );

      let total = 0;

      data.forEach((row) => {
        total +=
          gradeMap[row.grade] || 0;
      });

      const finalCgpa =
        (
          total / data.length
        ).toFixed(2);

      setCgpa(finalCgpa);

    } catch (err) {
      console.error(err);
      setName("Load Failed");
      setRecords([]);
      setCgpa("0.00");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 px-3 py-6">

      <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-6">

        <h1 className="text-3xl md:text-4xl font-bold text-green-600 leading-tight mb-6">
          Blockchain Verified Marksheet
        </h1>

        <div className="space-y-2 text-base md:text-lg">

          <p>
            <strong>Name:</strong>{" "}
            {name}
          </p>

          <p className="break-all">
            <strong>Wallet:</strong>{" "}
            {wallet}
          </p>

          <p>
            <strong>CGPA:</strong>{" "}
            {cgpa}
          </p>

        </div>

        <div className="mt-5 mb-6">

          <span className="bg-green-100 text-green-700 px-5 py-3 rounded-xl font-bold text-lg inline-block">
            VERIFIED ✅
          </span>

        </div>

        {loading ? (
          <p className="text-gray-500">
            Loading records...
          </p>
        ) : records.length === 0 ? (
          <p className="text-red-500 font-semibold">
            No academic records found.
          </p>
        ) : (
          <div className="space-y-4">

            {records.map((r, i) => (
              <div
                key={i}
                className="border rounded-2xl p-4 shadow-sm"
              >
                <h2 className="text-xl md:text-2xl font-bold mb-2">
                  {r.subject}
                </h2>

                <p>
                  Year:{" "}
                  {r.year_number}
                </p>

                <p>
                  Semester:{" "}
                  {r.semester_number}
                </p>

                <p>
                  Grade:{" "}
                  {r.grade}
                </p>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}