import AddAcademic from "./AddAcademic";
import AddSubject from "./AddSubject";
import Records from "./Records";
import AdminPanel from "./AdminPanel";

export default function Dashboard({ user, role }) {
  const shortWallet =
    user.slice(0, 6) + "..." + user.slice(-4);

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">

      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white p-6">
        <h1 className="text-2xl font-bold mb-8">
          University ERP
        </h1>

        <ul className="space-y-4 text-slate-300">
          <li className="hover:text-white cursor-pointer">
            Dashboard
          </li>

          <li className="hover:text-white cursor-pointer">
            Records
          </li>

          {(role === "faculty" || role === "admin") && (
            <li className="hover:text-white cursor-pointer">
              Management
            </li>
          )}
        </ul>
      </div>

      {/* Main */}
      <div className="flex-1 p-8">

        {/* Topbar */}
        <div className="bg-white rounded-2xl shadow p-5 mb-6 flex justify-between items-center">

          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Welcome {role}
            </h2>

            <p className="text-slate-500">
              Wallet: {shortWallet}
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="px-4 py-2 bg-green-100 text-green-700 rounded-xl font-semibold capitalize">
              {role}
            </div>

            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-semibold"
            >
              Logout
            </button>

          </div>

        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-5 mb-8">

          <div className="bg-white p-5 rounded-2xl shadow">
            <h3 className="text-slate-500">
              System Status
            </h3>

            <p className="text-2xl font-bold text-green-600">
              Active
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow">
            <h3 className="text-slate-500">
              Blockchain
            </h3>

            <p className="text-2xl font-bold text-blue-600">
              Connected
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow">
            <h3 className="text-slate-500">
              Security
            </h3>

            <p className="text-2xl font-bold text-purple-600">
              Verified
            </p>
          </div>

        </div>

        {/* Panels */}
        <div className="bg-white rounded-2xl shadow p-6">

          {role === "faculty" && (
            <>
              <h2 className="text-xl font-bold mb-4">
                Faculty Panel
              </h2>

              <div className="space-y-6">
                <AddAcademic />
                <AddSubject user={user} />
              </div>
            </>
          )}

          {role === "student" && (
            <>
              <h2 className="text-xl font-bold mb-4">
                Student Records
              </h2>

              <Records user={user} />
            </>
          )}

          {role === "admin" && (
            <>
              <h2 className="text-xl font-bold mb-4">
                Admin Dashboard
              </h2>

              <AdminPanel />
            </>
          )}

        </div>

      </div>
    </div>
  );
}