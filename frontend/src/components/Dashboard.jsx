import AddAcademic from "./AddAcademic";
import AddSubject from "./AddSubject";
import Records from "./Records";

export default function Dashboard({ user, role }) {
  return (
    <div className="p-6">
      <h1 className="text-xl mb-4">Dashboard</h1>

      <p className="mb-4">Role: {role}</p>

      {role === "student" && (
        <>
          <AddAcademic user={user} />
          <AddSubject user={user} />
          <Records user={user} />
        </>
      )}

      {role === "admin" && (
        <p className="text-red-500">Admin panel coming soon</p>
      )}
    </div>
  );
}