import { useEffect, useState } from "react";

export default function AddSubject({ user }) {
  const [faculty, setFaculty] = useState(null);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});

  const getAuthHeaders = () => {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`
    };
  };

  useEffect(() => {
    if (user) {
      loadFaculty();
      loadStudents();
    }
  }, [user]);

  const loadFaculty = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/student/faculty/profile/${user}`,
        {
          headers: getAuthHeaders()
        }
      );

      const data = await res.json();

      if (res.ok) {
        setFaculty(data);
      }

    } catch (err) {
      console.error(err);
    }
  };

  const loadStudents = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/student/faculty/students/${user}`,
        {
          headers: getAuthHeaders()
        }
      );

      const data = await res.json();

      if (res.ok && data.success) {
        setStudents(data.students);
      }

    } catch (err) {
      console.error(err);
    }
  };

  const assignGrade = async (wallet) => {
    const grade = grades[wallet];

    if (!grade) {
      alert("Enter grade first");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/student/assign-grade",
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            facultyWallet: user,
            studentWallet: wallet,
            grade
          })
        }
      );

      const data = await res.json();

      alert(data.message || data.error);

    } catch (err) {
      alert("Failed");
    }
  };

  return (
    <div className="bg-slate-50 p-6 rounded-2xl shadow">

      <h2 className="text-2xl font-bold mb-5">
        Faculty Grade Panel
      </h2>

      {faculty && (
        <div className="mb-6 bg-white p-5 rounded-2xl border shadow-sm">

          <p><strong>Name:</strong> {faculty.full_name}</p>

          <p><strong>Department:</strong> {faculty.department}</p>

          <p><strong>Assigned Subject:</strong> {faculty.subject_name}</p>

          <p><strong>Year:</strong> {faculty.assigned_year}</p>

          <p><strong>Semester:</strong> {faculty.assigned_semester}</p>

        </div>
      )}

      <h3 className="text-xl font-semibold mb-4">
        Students List
      </h3>

      {students.map((student) => (
        <div
          key={student.id}
          className="bg-white border rounded-2xl p-4 shadow-sm mb-4"
        >
          <p><strong>Name:</strong> {student.name}</p>

          <p><strong>Wallet:</strong> {student.wallet_address}</p>

          <div className="flex gap-3 mt-3">

            <input
              className="border p-2 rounded-xl w-full"
              placeholder="Enter Grade"
              onChange={(e) =>
                setGrades({
                  ...grades,
                  [student.wallet_address]:
                    e.target.value
                })
              }
            />

            <button
              onClick={() =>
                assignGrade(student.wallet_address)
              }
              className="bg-blue-600 text-white px-4 rounded-xl"
            >
              Assign
            </button>

          </div>
        </div>
      ))}

    </div>
  );
}