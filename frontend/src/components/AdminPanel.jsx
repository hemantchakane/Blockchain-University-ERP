import { useEffect, useState } from "react";

export default function AdminPanel() {
  const [tab, setTab] =
    useState("faculty");

  const [users, setUsers] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [editingUser, setEditingUser] =
    useState(null);

  const [editForm, setEditForm] =
    useState({});

  /* =====================================
     FORMS
  ===================================== */
  const [facultyForm, setFacultyForm] =
    useState({
      wallet: "",
      email: "",
      password: "",
      full_name: "",
      department: "",
      assigned_year: "",
      assigned_semester: "",
      subject_name: ""
    });

  const [studentForm, setStudentForm] =
    useState({
      wallet: "",
      email: "",
      password: "",
      name: "",
      department: "",
      year: "",
      semester: ""
    });

  const token =
    localStorage.getItem("token");

  const headers = {
    "Content-Type":
      "application/json",
    Authorization:
      `Bearer ${token}`
  };

  /* =====================================
     LOAD USERS
  ===================================== */
  const loadUsers = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/student/admin/users",
        { headers }
      );

      const data =
        await res.json();

      setUsers(
        Array.isArray(data)
          ? data
          : []
      );

    } catch {
      alert(
        "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  /* =====================================
     REGISTER FACULTY
  ===================================== */
  const registerFaculty =
    async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/student/admin/register-faculty",
          {
            method: "POST",
            headers,
            body: JSON.stringify(
              facultyForm
            )
          }
        );

        const data =
          await res.json();

        alert(
          data.message ||
            data.error
        );

        if (res.ok) {
          setFacultyForm({
            wallet: "",
            email: "",
            password: "",
            full_name: "",
            department: "",
            assigned_year: "",
            assigned_semester: "",
            subject_name: ""
          });

          loadUsers();
        }

      } catch {
        alert(
          "Faculty register failed"
        );
      }
    };

  /* =====================================
     REGISTER STUDENT
  ===================================== */
  const registerStudent =
    async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/student/admin/register-student",
          {
            method: "POST",
            headers,
            body: JSON.stringify(
              studentForm
            )
          }
        );

        const data =
          await res.json();

        alert(
          data.message ||
            data.error
        );

        if (res.ok) {
          setStudentForm({
            wallet: "",
            email: "",
            password: "",
            name: "",
            department: "",
            year: "",
            semester: ""
          });

          loadUsers();
        }

      } catch {
        alert(
          "Student register failed"
        );
      }
    };

  /* =====================================
     PROMOTE STUDENT
  ===================================== */
  const promoteStudent =
    async (id) => {
      try {
        const res = await fetch(
          `http://localhost:5000/student/admin/promote-student/${id}`,
          {
            method: "PUT",
            headers
          }
        );

        const data =
          await res.json();

        alert(
          data.message ||
            data.error
        );

        loadUsers();

      } catch {
        alert(
          "Promotion failed"
        );
      }
    };

  /* =====================================
     OPEN EDIT
  ===================================== */
  const openEdit = (u) => {
    setEditingUser(u);

    if (
      u.role === "faculty"
    ) {
      setEditForm({
        full_name:
          u.full_name || "",
        department:
          u.department || "",
        assigned_year:
          u.assigned_year || "",
        assigned_semester:
          u.assigned_semester ||
          ""
      });
    } else {
      setEditForm({
        name:
          u.full_name || "",
        department:
          u.department || "",
        year:
          u.year || "",
        semester:
          u.semester || ""
      });
    }
  };

  /* =====================================
     SAVE EDIT
  ===================================== */
  const saveEdit =
    async () => {
      try {
        let url = "";

        if (
          editingUser.role ===
          "faculty"
        ) {
          url =
            `http://localhost:5000/student/admin/update-faculty/${editingUser.id}`;
        } else {
          url =
            `http://localhost:5000/student/admin/update-student/${editingUser.id}`;
        }

        const res = await fetch(
          url,
          {
            method: "PUT",
            headers,
            body: JSON.stringify(
              editForm
            )
          }
        );

        const data =
          await res.json();

        alert(
          data.message ||
            data.error
        );

        if (res.ok) {
          setEditingUser(
            null
          );
          loadUsers();
        }

      } catch {
        alert(
          "Update failed"
        );
      }
    };

  /* =====================================
     UI
  ===================================== */
  return (
    <div className="p-6">

      <h2 className="text-3xl font-bold mb-6">
        Admin Master Panel
      </h2>

      {/* TABS */}
      <div className="flex gap-3 mb-6">

        <button
          onClick={() =>
            setTab("faculty")
          }
          className={`px-4 py-2 rounded-xl ${
            tab === "faculty"
              ? "bg-blue-600 text-white"
              : "bg-gray-200"
          }`}
        >
          Register Faculty
        </button>

        <button
          onClick={() =>
            setTab("student")
          }
          className={`px-4 py-2 rounded-xl ${
            tab === "student"
              ? "bg-blue-600 text-white"
              : "bg-gray-200"
          }`}
        >
          Register Student
        </button>

        <button
          onClick={() =>
            setTab("users")
          }
          className={`px-4 py-2 rounded-xl ${
            tab === "users"
              ? "bg-blue-600 text-white"
              : "bg-gray-200"
          }`}
        >
          Manage Users
        </button>

      </div>

      {/* ================= FACULTY ================= */}
      {tab === "faculty" && (
        <div className="grid grid-cols-2 gap-3 bg-white p-6 rounded-2xl shadow">

          {Object.keys(
            facultyForm
          ).map((key) => (
            <input
              key={key}
              className="border p-2"
              placeholder={key}
              value={
                facultyForm[
                  key
                ]
              }
              onChange={(e) =>
                setFacultyForm({
                  ...facultyForm,
                  [key]:
                    e.target
                      .value
                })
              }
            />
          ))}

          <button
            onClick={
              registerFaculty
            }
            className="col-span-2 bg-blue-600 text-white py-2 rounded-xl"
          >
            Register Faculty
          </button>

        </div>
      )}

      {/* ================= STUDENT ================= */}
      {tab === "student" && (
        <div className="grid grid-cols-2 gap-3 bg-white p-6 rounded-2xl shadow">

          {Object.keys(
            studentForm
          ).map((key) => (
            <input
              key={key}
              className="border p-2"
              placeholder={key}
              value={
                studentForm[
                  key
                ]
              }
              onChange={(e) =>
                setStudentForm({
                  ...studentForm,
                  [key]:
                    e.target
                      .value
                })
              }
            />
          ))}

          <button
            onClick={
              registerStudent
            }
            className="col-span-2 bg-green-600 text-white py-2 rounded-xl"
          >
            Register Student
          </button>

        </div>
      )}

      {/* ================= USERS ================= */}
      {tab === "users" && (
        <div className="bg-white p-6 rounded-2xl shadow">

          {loading ? (
            <p>
              Loading...
            </p>
          ) : (
            users.map((u) => (
              <div
                key={u.id}
                className="border p-4 rounded-xl mb-4"
              >
                <p>
                  <b>ID:</b>{" "}
                  {u.id}
                </p>

                <p>
                  <b>Name:</b>{" "}
                  {u.full_name}
                </p>

                <p>
                  <b>Email:</b>{" "}
                  {u.email}
                </p>

                <p>
                  <b>Role:</b>{" "}
                  {u.role}
                </p>

                <p>
                  <b>Wallet:</b>{" "}
                  {
                    u.wallet_address
                  }
                </p>

                <div className="flex gap-2 mt-3">

                  {u.role ===
                    "student" && (
                    <>
                      <button
                        onClick={() =>
                          promoteStudent(
                            u.id
                          )
                        }
                        className="bg-purple-600 text-white px-4 py-1 rounded-lg"
                      >
                        Promote
                      </button>

                      <button
                        onClick={() =>
                          openEdit(
                            u
                          )
                        }
                        className="bg-green-600 text-white px-4 py-1 rounded-lg"
                      >
                        Edit
                      </button>
                    </>
                  )}

                  {u.role ===
                    "faculty" && (
                    <button
                      onClick={() =>
                        openEdit(
                          u
                        )
                      }
                      className="bg-blue-600 text-white px-4 py-1 rounded-lg"
                    >
                      Edit Faculty
                    </button>
                  )}

                </div>
              </div>
            ))
          )}

        </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">

          <div className="bg-white p-6 rounded-2xl w-[500px]">

            <h3 className="text-2xl font-bold mb-4">
              Edit{" "}
              {
                editingUser.role
              }
            </h3>

            <div className="grid grid-cols-2 gap-3">

              {Object.keys(
                editForm
              ).map((key) => (
                <input
                  key={key}
                  className="border p-2"
                  placeholder={
                    key
                  }
                  value={
                    editForm[
                      key
                    ]
                  }
                  onChange={(
                    e
                  ) =>
                    setEditForm(
                      {
                        ...editForm,
                        [key]:
                          e
                            .target
                            .value
                      }
                    )
                  }
                />
              ))}

            </div>

            <div className="flex gap-3 mt-5">

              <button
                onClick={
                  saveEdit
                }
                className="bg-green-600 text-white px-5 py-2 rounded-xl"
              >
                Save
              </button>

              <button
                onClick={() =>
                  setEditingUser(
                    null
                  )
                }
                className="bg-gray-300 px-5 py-2 rounded-xl"
              >
                Cancel
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}