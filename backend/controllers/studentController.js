const contract = require("../blockchain/contract");
const pool = require("../db");
const { ethers } = require("ethers");

// ================= ADD YEAR =================
exports.addYear = async (req, res) => {
  const { wallet } = req.body;

  try {
    const studentRes = await pool.query(
      `
      SELECT s.id FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE u.wallet_address = $1
    `,
      [wallet]
    );

    if (studentRes.rows.length === 0) {
      return res.status(400).json({
        error: "Student not found. Create profile first.",
      });
    }

    const studentId = studentRes.rows[0].id;

    // 🔥 get next year number
    const lastYear = await pool.query(
      "SELECT MAX(year_number) as max FROM academic_years WHERE student_id=$1",
      [studentId]
    );

    const nextYear = (lastYear.rows[0].max || 0) + 1;

    const yearRes = await pool.query(
      "INSERT INTO academic_years (student_id, year_number) VALUES ($1, $2) RETURNING *",
      [studentId, nextYear]
    );

    // blockchain
    const tx = await contract.addYear(wallet);
    await tx.wait();

    res.json(yearRes.rows[0]);

  } catch (err) {
    console.error("addYear error:", err);
    res.status(500).json({ error: err.message });
  }
};


// ================= ADD SEMESTER =================
exports.addSemester = async (req, res) => {
  const { wallet, yearId } = req.body;

  try {
    // 🔥 ownership check
    const check = await pool.query(
      `
      SELECT s.id FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN academic_years ay ON s.id = ay.student_id
      WHERE u.wallet_address = $1 AND ay.id = $2
    `,
      [wallet, yearId]
    );

    if (check.rows.length === 0) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    // 🔥 get next semester number
    const lastSem = await pool.query(
      "SELECT MAX(semester_number) as max FROM semesters WHERE year_id=$1",
      [yearId]
    );

    const nextSem = (lastSem.rows[0].max || 0) + 1;

    const result = await pool.query(
      "INSERT INTO semesters (year_id, semester_number) VALUES ($1, $2) RETURNING *",
      [yearId, nextSem]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error("addSemester error:", err);
    res.status(500).json({ error: err.message });
  }
};


// ================= ADD SUBJECT =================
exports.addSubject = async (req, res) => {
  const { wallet, yearId, semesterId, name, grade } = req.body;

  if (!semesterId || !yearId) {
    return res.status(400).json({ error: "Missing IDs" });
  }

  try {
    // 🔥 ownership validation
    const check = await pool.query(
      `
      SELECT s.id FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN academic_years ay ON s.id = ay.student_id
      JOIN semesters sem ON ay.id = sem.year_id
      WHERE u.wallet_address = $1 AND sem.id = $2
    `,
      [wallet, semesterId]
    );

    if (check.rows.length === 0) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const result = await pool.query(
      "INSERT INTO subjects (semester_id, name, grade) VALUES ($1, $2, $3) RETURNING *",
      [semesterId, name, grade]
    );

    const subject = result.rows[0];

    const hash = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes(JSON.stringify(subject))
    );

    await pool.query(
      "UPDATE subjects SET hash=$1 WHERE id=$2",
      [hash, subject.id]
    );

    const tx = await contract.addSubject(
      wallet,
      yearId,
      semesterId,
      name,
      grade
    );
    await tx.wait();

    res.json({ subject, hash });

  } catch (err) {
    console.error("addSubject error:", err);
    res.status(500).json({ error: err.message });
  }
};


// ================= CREATE STUDENT =================
exports.createStudent = async (req, res) => {
  const { wallet, name } = req.body;

  try {
    let user = await pool.query(
      "SELECT * FROM users WHERE wallet_address=$1",
      [wallet]
    );

    if (user.rows.length === 0) {
      user = await pool.query(
        "INSERT INTO users (wallet_address, role) VALUES ($1, $2) RETURNING *",
        [wallet, "student"]
      );
    }

    const userId = user.rows[0].id;

    const existingStudent = await pool.query(
      "SELECT * FROM students WHERE user_id=$1",
      [userId]
    );

    if (existingStudent.rows.length > 0) {
      return res.json(existingStudent.rows[0]);
    }

    const result = await pool.query(
      "INSERT INTO students (user_id, name) VALUES ($1, $2) RETURNING *",
      [userId, name]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error("createStudent error:", err);
    res.status(500).json({ error: err.message });
  }
};


// ================= GET STUDENT =================
exports.getStudentData = async (req, res) => {
  const { address } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT u.id, u.role, s.name
      FROM users u
      LEFT JOIN students s ON u.id = s.user_id
      WHERE u.wallet_address = $1
    `,
      [address]
    );

    if (result.rows.length === 0) {
      return res.json({ exists: false });
    }

    res.json({
      exists: true,
      user: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= GET FULL RECORD =================
exports.getFullRecord = async (req, res) => {
  const { wallet } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT s.name, ay.year_number, sem.semester_number, sub.name AS subject, sub.grade
      FROM users u
      JOIN students s ON u.id = s.user_id
      JOIN academic_years ay ON s.id = ay.student_id
      JOIN semesters sem ON ay.id = sem.year_id
      JOIN subjects sub ON sem.id = sub.semester_id
      WHERE u.wallet_address = $1
    `,
      [wallet]
    );

    res.json(result.rows);

  } catch (err) {
    console.error("getFullRecord error:", err);
    res.status(500).json({ error: err.message });
  }
};