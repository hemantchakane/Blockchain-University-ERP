import { useEffect, useState } from "react";
import { api } from "../api";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    wallet: "",
    full_name: "",
    department: "",
    assigned_year: "",
    assigned_semester: "",
    subject_name: ""
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    };
  };

  const loadUsers = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/student/admin/users",
        {
          headers: getAuthHeaders()
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to load users");
        setUsers([]);
        return;
      }

      setUsers(Array.isArray(data) ? data : []);

    } catch (err) {
      alert("Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const registerFaculty = async () => {
    try {
      const cleanForm = {
        ...form,
        wallet: form.wallet.trim().toLowerCase()
      };

      const res = await fetch(
        "http://localhost:5000/student/admin/register-faculty",
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(cleanForm)
        }
      );

      const data = await res.json();

      alert(data.message || data.error);

      if (res.ok) {
        setForm({
          wallet: "",
          full_name: "",
          department: "",
          assigned_year: "",
          assigned_semester: "",
          subject_name: ""
        });

        loadUsers();
      }

    } catch (err) {
      alert("Failed to register faculty");
    }
  };

  const makeStudent = async (wallet) => {
    const token = localStorage.getItem("token");

    const res = await api.makeStudent(wallet, token);

    alert(res.message || res.error);

    loadUsers();
  };

  return (
    <div className="p-6">

      <h2 className="text-2xl font-bold mb-4">
        Admin Panel
      </h2>

      <h3 className="text-lg mb-3">
        Register New Faculty
      </h3>

      <div className="grid grid-cols-2 gap-3">

        <input
          className="border p-2"
          placeholder="Wallet Address"
          value={form.wallet}
          onChange={(e) =>
            setForm({
              ...form,
              wallet: e.target.value
            })
          }
        />

        <input
          className="border p-2"
          placeholder="Faculty Name"
          value={form.full_name}
          onChange={(e) =>
            setForm({
              ...form,
              full_name: e.target.value
            })
          }
        />

        <input
          className="border p-2"
          placeholder="Department"
          value={form.department}
          onChange={(e) =>
            setForm({
              ...form,
              department: e.target.value
            })
          }
        />

        <input
          className="border p-2"
          placeholder="Year"
          value={form.assigned_year}
          onChange={(e) =>
            setForm({
              ...form,
              assigned_year: e.target.value
            })
          }
        />

        <input
          className="border p-2"
          placeholder="Semester"
          value={form.assigned_semester}
          onChange={(e) =>
            setForm({
              ...form,
              assigned_semester: e.target.value
            })
          }
        />

        <input
          className="border p-2"
          placeholder="Subject Name"
          value={form.subject_name}
          onChange={(e) =>
            setForm({
              ...form,
              subject_name: e.target.value
            })
          }
        />

      </div>

      <button
        onClick={registerFaculty}
        className="bg-blue-600 text-white px-4 py-2 mt-4"
      >
        Register Faculty
      </button>

      <h3 className="text-xl mt-8 mb-3">
        All Users
      </h3>

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div>
          {users.map((u, index) => (
            <div
              key={`${u.id}-${u.wallet_address}-${index}`}
              className="border p-4 mb-3 rounded bg-white"
            >
              <p>
                <strong>Wallet:</strong>{" "}
                {u.wallet_address}
              </p>

              <p>
                <strong>Role:</strong>{" "}
                {u.role}
              </p>

              {u.full_name && (
                <>
                  <p>
                    <strong>Name:</strong>{" "}
                    {u.full_name}
                  </p>

                  <p>
                    <strong>Department:</strong>{" "}
                    {u.department}
                  </p>

                  <p>
                    <strong>Year:</strong>{" "}
                    {u.assigned_year}
                  </p>

                  <p>
                    <strong>Semester:</strong>{" "}
                    {u.assigned_semester}
                  </p>

                  <p>
                    <strong>Subject:</strong>{" "}
                    {u.subject_name}
                  </p>
                </>
              )}

              {u.role === "faculty" && (
                <button
                  onClick={() =>
                    makeStudent(u.wallet_address)
                  }
                  className="bg-red-500 text-white px-3 py-1 mt-3"
                >
                  Remove Faculty
                </button>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}