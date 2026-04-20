const BASE_URL = "http://localhost:5000";

export const api = {
  getNonce: (address) =>
    fetch(`${BASE_URL}/auth/nonce`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address }),
    }).then(res => res.json()),

  verify: (address, signature) =>
    fetch(`${BASE_URL}/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, signature }),
    }).then(res => res.json()),

  checkStudent: (wallet) =>
    fetch(`${BASE_URL}/student/${wallet}`)
      .then(res => res.json()),

  createStudent: (wallet, name) =>
    fetch(`${BASE_URL}/student`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wallet, name }),
    }).then(res => res.json()),

  addYear: (wallet) =>
    fetch(`${BASE_URL}/student/year`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wallet }),
    }).then(res => res.json()),

  addSemester: (wallet, yearId) =>
    fetch(`${BASE_URL}/student/semester`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wallet, yearId }),
    }).then(res => res.json()),

  addSubject: (data) =>
    fetch(`${BASE_URL}/student/subject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(res => res.json()),

  getRecords: (wallet) =>
    fetch(`${BASE_URL}/student/records/${wallet}`)
      .then(res => res.json()),
};