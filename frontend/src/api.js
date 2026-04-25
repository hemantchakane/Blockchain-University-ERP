const HOST = window.location.hostname;

// Auto backend URL
const BASE_URL =
  HOST === "localhost" ||
  HOST === "127.0.0.1"
    ? "http://localhost:5000"
    : `http://${HOST}:5000`;

const getToken = () => {
  return localStorage.getItem("token");
};

const authHeaders = () => {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`
        }
      : {})
  };
};

export const api = {
  // ================= CHECK USER =================
  checkStudent: async (
    address
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/${address}`,
      {
        headers:
          authHeaders()
      }
    );

    return await res.json();
  },

  // ================= CREATE PROFILE =================
  createStudent: async (
    wallet,
    name
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/create`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet,
          name
        })
      }
    );

    return await res.json();
  },

  // ================= ADD YEAR =================
  addYear: async (
    wallet
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/year`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet
        })
      }
    );

    return await res.json();
  },

  // ================= ADD SEMESTER =================
  addSemester: async (
    wallet,
    yearId
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/semester`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet,
          yearId
        })
      }
    );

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
    const res = await fetch(
      `${BASE_URL}/student/subject`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet,
          yearId,
          semesterId,
          name,
          grade
        })
      }
    );

    return await res.json();
  },

  // ================= PUBLIC QR RECORDS =================
  getRecords: async (
    wallet
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/public-records/${wallet}`
    );

    return await res.json();
  },

  // ================= VERIFY SUBJECT =================
  verifySubject: async (
    id
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/verify/${id}`,
      {
        headers:
          authHeaders()
      }
    );

    return await res.json();
  },

  // ================= ADMIN =================
  getUsers: async () => {
    const res = await fetch(
      `${BASE_URL}/student/admin/users`,
      {
        headers:
          authHeaders()
      }
    );

    return await res.json();
  },

  makeFaculty: async (
    wallet
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/admin/make-faculty`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet
        })
      }
    );

    return await res.json();
  },

  makeStudent: async (
    wallet
  ) => {
    const res = await fetch(
      `${BASE_URL}/student/admin/make-student`,
      {
        method: "POST",
        headers:
          authHeaders(),
        body: JSON.stringify({
          wallet
        })
      }
    );

    return await res.json();
  }
};