import { useEffect, useState } from "react";
import { api } from "../api";

export default function AdminPanel() {
  const [wallet, setWallet] = useState("");
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    const res = await api.getUsers();
    setUsers(res);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const makeFaculty = async () => {
    const res = await api.makeFaculty(wallet);
    alert(res.message);
    setWallet("");
    loadUsers();
  };

  const makeStudent = async (wallet) => {
    const res = await api.makeStudent(wallet);
    alert(res.message);
    loadUsers();
  };

  return (
    <div>
      <h2 className="text-xl mb-4">Admin Panel</h2>

      <input
        placeholder="Wallet Address"
        value={wallet}
        onChange={(e) => setWallet(e.target.value)}
        className="border p-2"
      />

      <button
        onClick={makeFaculty}
        className="bg-blue-500 text-white px-3 py-2 ml-2"
      >
        Make Faculty
      </button>

      <div className="mt-4">
        {users.map((u) => (
          <div
            key={u.id}
            className="border p-3 mb-2"
          >
            <p>{u.wallet_address}</p>
            <p>{u.role}</p>

            {u.role === "faculty" && (
              <button
                onClick={() =>
                  makeStudent(u.wallet_address)
                }
                className="bg-red-500 text-white px-3 py-1 mt-2"
              >
                Remove Faculty
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}