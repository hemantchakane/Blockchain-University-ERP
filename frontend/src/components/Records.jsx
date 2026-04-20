import { useEffect, useState } from "react";
import { api } from "../api";

export default function Records({ user }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    api.getRecords(user).then(res => {
      if (Array.isArray(res)) setData(res);
    });
  }, [user]);

  return (
    <div>
      <h2 className="mt-4 mb-2">Records</h2>

      {data.map((row, i) => (
        <div key={i} className="border p-2 mb-2">
          <p>{row.name}</p>
          <p>Year: {row.year_number}</p>
          <p>Semester: {row.semester_number}</p>
          <p>{row.subject} - {row.grade}</p>
        </div>
      ))}
    </div>
  );
}