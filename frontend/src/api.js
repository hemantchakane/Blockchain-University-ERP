const BASE_URL = "http://localhost:5000";

export const api = {
  // ================= CHECK USER =================
  checkStudent: async (address) => {
    const res = await fetch(`${BASE_URL}/student/${address}`);
    return await res.json();
  },

  // ================= CREATE PROFILE =================
  createStudent: async (wallet, name) => {
    const res = await fetch(`${BASE_URL}/student/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ wallet, name }),
    });

    return await res.json();
  },

  // ================= ADD YEAR =================
  addYear: async (wallet) => {
    const res = await fetch(`${BASE_URL}/student/year`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ wallet }),
    });

    return await res.json();
  },

  // ================= ADD SEMESTER =================
  addSemester: async (wallet, yearId) => {
    const res = await fetch(`${BASE_URL}/student/semester`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ wallet, yearId }),
    });

    return await res.json();
  },

  // ================= ADD SUBJECT =================
  addSubject: async (
    wallet,
    yearId,
    semesterId,
    name,
    grade
  ) => {
    const res = await fetch(`${BASE_URL}/student/subject`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        wallet,
        yearId,
        semesterId,
        name,
        grade,
      }),
    });

    return await res.json();
  },

  // ================= GET RECORDS =================
  getRecords: async (wallet) => {
    const res = await fetch(
      `${BASE_URL}/student/records/${wallet}`
    );
    return await res.json();
  },

  // ================= VERIFY SUBJECT =================
  verifySubject: async (id) => {
    const res = await fetch(
      `${BASE_URL}/student/verify/${id}`
    );
    return await res.json();
  },

  // ================= ADMIN =================
  getUsers: async () => {
    const res = await fetch(
      `${BASE_URL}/student/admin/users`
    );
    return await res.json();
  },

  makeFaculty: async (wallet) => {
    const res = await fetch(
      `${BASE_URL}/student/admin/make-faculty`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ wallet }),
      }
    );

    return await res.json();
  },

  makeStudent: async (wallet) => {
    const res = await fetch(
      `${BASE_URL}/student/admin/make-student`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ wallet }),
      }
    );

    return await res.json();
  },
};