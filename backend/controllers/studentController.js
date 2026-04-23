const pool = require("../db");
const { ethers } = require("ethers");
const contract = require("../blockchain/contract");

// ================= CREATE STUDENT =================
exports.createStudent = async (req, res) => {
  const { wallet, name } = req.body;

  try {
    let user = await pool.query(
      `
      SELECT *
      FROM users
      WHERE LOWER(wallet_address) = LOWER($1)
      `,
      [wallet]
    );

    if (user.rows.length === 0) {
      user = await pool.query(
        `
        INSERT INTO users (wallet_address, role)
        VALUES ($1,'student')
        RETURNING *
        `,
        [wallet.toLowerCase()]
      );
    }

    const userId = user.rows[0].id;

    const existingStudent = await pool.query(
      `
      SELECT *
      FROM students
      WHERE user_id = $1
      `,
      [userId]
    );

    if (existingStudent.rows.length > 0) {
      return res.json(existingStudent.rows[0]);
    }

    const result = await pool.query(
      `
      INSERT INTO students (user_id, name)
      VALUES ($1,$2)
      RETURNING *
      `,
      [userId, name]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error("createStudent error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= ADD YEAR =================
exports.addYear = async (req, res) => {
  const { wallet } = req.body;

  try {
    const studentRes = await pool.query(
      `
      SELECT s.id
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE LOWER(u.wallet_address) = LOWER($1)
      `,
      [wallet]
    );

    if (studentRes.rows.length === 0) {
      return res.status(400).json({
        error: "Student not found"
      });
    }

    const studentId = studentRes.rows[0].id;

    const lastYear = await pool.query(
      `
      SELECT MAX(year_number) AS max
      FROM academic_years
      WHERE student_id = $1
      `,
      [studentId]
    );

    const nextYear = (lastYear.rows[0].max || 0) + 1;

    const result = await pool.query(
      `
      INSERT INTO academic_years (student_id, year_number)
      VALUES ($1,$2)
      RETURNING *
      `,
      [studentId, nextYear]
    );

    res.json({
      success: true,
      message: "Year Added Successfully",
      data: result.rows[0]
    });

  } catch (err) {
    console.error("addYear error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= ADD SEMESTER =================
exports.addSemester = async (req, res) => {
  const { yearId } = req.body;

  try {
    const yearCheck = await pool.query(
      `
      SELECT *
      FROM academic_years
      WHERE id = $1
      `,
      [yearId]
    );

    if (yearCheck.rows.length === 0) {
      return res.status(403).json({
        error: "Invalid year"
      });
    }

    const lastSem = await pool.query(
      `
      SELECT MAX(semester_number) AS max
      FROM semesters
      WHERE year_id = $1
      `,
      [yearId]
    );

    const nextSem = (lastSem.rows[0].max || 0) + 1;

    const result = await pool.query(
      `
      INSERT INTO semesters (year_id, semester_number)
      VALUES ($1,$2)
      RETURNING *
      `,
      [yearId, nextSem]
    );

    res.json({
      success: true,
      message: "Semester Added Successfully",
      data: result.rows[0]
    });

  } catch (err) {
    console.error("addSemester error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= ADD SUBJECT =================
exports.addSubject = async (req, res) => {
  const { yearId, semesterId, name, grade } = req.body;

  try {
    const check = await pool.query(
      `
      SELECT *
      FROM semesters
      WHERE id = $1
      AND year_id = $2
      `,
      [semesterId, yearId]
    );

    if (check.rows.length === 0) {
      return res.status(403).json({
        error: "Invalid semester"
      });
    }

    const result = await pool.query(
      `
      INSERT INTO subjects (semester_id, name, grade)
      VALUES ($1,$2,$3)
      RETURNING *
      `,
      [semesterId, name, grade]
    );

    const subject = result.rows[0];

    const dataToHash = {
      id: subject.id,
      semester_id: subject.semester_id,
      name: subject.name,
      grade: subject.grade
    };

    const hash = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes(JSON.stringify(dataToHash))
    );

    await pool.query(
      `
      UPDATE subjects
      SET hash = $1
      WHERE id = $2
      `,
      [hash, subject.id]
    );

    await contract.storeSubjectHash(subject.id, hash);

    res.json({
      success: true,
      message: "Subject Added Successfully + Blockchain Stored",
      data: subject
    });

  } catch (err) {
    console.error("addSubject error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= GET STUDENT DATA =================
exports.getStudentData = async (req, res) => {
  const { address } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT u.id, u.wallet_address, u.role, s.name
      FROM users u
      LEFT JOIN students s ON u.id = s.user_id
      WHERE LOWER(u.wallet_address) = LOWER($1)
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
    console.error("getStudentData error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= GET FULL RECORD =================
exports.getFullRecord = async (req, res) => {
  const { wallet } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT
        sub.id,
        s.name,
        ay.year_number,
        sem.semester_number,
        sub.name AS subject,
        sub.grade,
        sub.hash
      FROM users u
      JOIN students s ON u.id = s.user_id
      JOIN academic_years ay ON s.id = ay.student_id
      JOIN semesters sem ON ay.id = sem.year_id
      JOIN subjects sub ON sem.id = sub.semester_id
      WHERE LOWER(u.wallet_address) = LOWER($1)
      ORDER BY ay.year_number, sem.semester_number
      `,
      [wallet]
    );

    res.json(result.rows);

  } catch (err) {
    console.error("getFullRecord error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ================= VERIFY SUBJECT =================
exports.verifySubject = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(`
      SELECT *
      FROM subjects
      WHERE id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: "Record not found"
      });
    }

    const row = result.rows[0];

    const dataToVerify = {
      id: row.id,
      semester_id: row.semester_id,
      name: row.name,
      grade: row.grade
    };

    const recalculatedHash =
      ethers.utils.keccak256(
        ethers.utils.toUtf8Bytes(
          JSON.stringify(dataToVerify)
        )
      ).toLowerCase();

    const dbHash =
      (row.hash || "").toLowerCase();

    const blockchainHash =
      (
        await contract.getSubjectHash(row.id)
      ).toLowerCase();

    const verified =
      recalculatedHash === dbHash &&
      dbHash === blockchainHash;

    res.json({
      success: true,
      verified,
      recalculatedHash,
      dbHash,
      blockchainHash
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ================= ADMIN : GET ALL USERS =================
exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id,
        u.wallet_address,
        u.role,
        f.full_name,
        f.department,
        f.assigned_year,
        f.assigned_semester,
        sm.subject_name
      FROM users u
      LEFT JOIN faculties f
      ON u.id = f.user_id
      LEFT JOIN subjects_master sm
      ON f.id = sm.faculty_id
      ORDER BY u.id
    `);

    res.json(result.rows);

  } catch (err) {
    console.error("getAllUsers error:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ================= ADMIN : MAKE FACULTY =================
exports.makeFaculty = async (req, res) => {
  const { wallet } = req.body;

  try {
    const check = await pool.query(
      `
      SELECT *
      FROM users
      WHERE LOWER(wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    if (check.rows.length === 0) {
      await pool.query(
        `
        INSERT INTO users(wallet_address, role)
        VALUES($1,'faculty')
        `,
        [wallet.toLowerCase()]
      );
    } else {
      await pool.query(
        `
        UPDATE users
        SET role='faculty'
        WHERE LOWER(wallet_address)=LOWER($1)
        `,
        [wallet]
      );
    }

    res.json({
      success: true,
      message: "Faculty Added Successfully"
    });

  } catch (err) {
    console.error("makeFaculty error:", err);
    res.status(500).json({
      error: err.message
    });
  }
};

// ================= ADMIN : REGISTER FACULTY FULL =================
exports.registerFaculty = async (req, res) => {
  const {
    wallet,
    full_name,
    department,
    assigned_year,
    assigned_semester,
    subject_name
  } = req.body;

  try {
    let user = await pool.query(
      `
      SELECT *
      FROM users
      WHERE LOWER(wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    // Create user if not exists
    if (user.rows.length === 0) {
      user = await pool.query(
        `
        INSERT INTO users(wallet_address, role)
        VALUES($1,'faculty')
        RETURNING *
        `,
        [wallet.toLowerCase()]
      );
    } else {
      user = await pool.query(
        `
        UPDATE users
        SET role='faculty'
        WHERE LOWER(wallet_address)=LOWER($1)
        RETURNING *
        `,
        [wallet]
      );
    }

    const userId = user.rows[0].id;

    // Insert faculty profile
    const faculty = await pool.query(
      `
      INSERT INTO faculties
      (
        user_id,
        full_name,
        department,
        assigned_year,
        assigned_semester
      )
      VALUES($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        userId,
        full_name,
        department,
        assigned_year,
        assigned_semester
      ]
    );

    const facultyId = faculty.rows[0].id;

    // Insert subject assignment
    await pool.query(
      `
      INSERT INTO subjects_master
      (
        subject_name,
        department,
        year,
        semester,
        faculty_id
      )
      VALUES($1,$2,$3,$4,$5)
      `,
      [
        subject_name,
        department,
        assigned_year,
        assigned_semester,
        facultyId
      ]
    );

    // ✅ Give faculty permission on blockchain
    await contract.addFaculty(wallet.toLowerCase());

    res.json({
      success: true,
      message:
        "Faculty Registered Successfully + Blockchain Access Granted",
      faculty: faculty.rows[0]
    });

  } catch (err) {
    console.error("registerFaculty error:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// ================= FACULTY : GET OWN STUDENTS =================
exports.getFacultyStudents = async (req, res) => {
  const { wallet } = req.params;

  try {
    const facultyRes = await pool.query(`
      SELECT
        f.department,
        f.assigned_year,
        f.assigned_semester
      FROM users u
      JOIN faculties f
      ON u.id = f.user_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
    `, [wallet]);

    if (facultyRes.rows.length === 0) {
      return res.status(400).json({
        error: "Faculty not found"
      });
    }

    const faculty = facultyRes.rows[0];

    const studentsRes = await pool.query(`
      SELECT
        s.id,
        s.name,
        u.wallet_address
      FROM students s
      JOIN users u
      ON s.user_id = u.id
      WHERE s.department = $1
      AND s.year = $2
      AND s.semester = $3
      ORDER BY s.id
    `, [
      faculty.department,
      faculty.assigned_year,
      faculty.assigned_semester
    ]);

    res.json({
      success: true,
      students: studentsRes.rows
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
};

exports.assignGrade = async (req, res) => {
  const { facultyWallet, studentWallet, grade } = req.body;

  try {
    const facultyRes = await pool.query(`
      SELECT
        f.*,
        sm.subject_name
      FROM users u
      JOIN faculties f ON u.id = f.user_id
      JOIN subjects_master sm ON f.id = sm.faculty_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
    `, [facultyWallet]);

    if (facultyRes.rows.length === 0) {
      return res.status(400).json({
        error: "Faculty not found"
      });
    }

    const faculty = facultyRes.rows[0];

    const studentRes = await pool.query(`
      SELECT s.id
      FROM users u
      JOIN students s ON u.id = s.user_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
    `, [studentWallet]);

    if (studentRes.rows.length === 0) {
      return res.status(400).json({
        error: "Student not found"
      });
    }

    const studentId = studentRes.rows[0].id;

    let yearRes = await pool.query(`
      SELECT *
      FROM academic_years
      WHERE student_id=$1
      AND year_number=$2
    `, [studentId, faculty.assigned_year]);

    let yearId;

    if (yearRes.rows.length === 0) {
      const newYear = await pool.query(`
        INSERT INTO academic_years(student_id, year_number)
        VALUES($1,$2)
        RETURNING *
      `, [studentId, faculty.assigned_year]);

      yearId = newYear.rows[0].id;
    } else {
      yearId = yearRes.rows[0].id;
    }

    let semRes = await pool.query(`
      SELECT *
      FROM semesters
      WHERE year_id=$1
      AND semester_number=$2
    `, [yearId, faculty.assigned_semester]);

    let semId;

    if (semRes.rows.length === 0) {
      const newSem = await pool.query(`
        INSERT INTO semesters(year_id, semester_number)
        VALUES($1,$2)
        RETURNING *
      `, [yearId, faculty.assigned_semester]);

      semId = newSem.rows[0].id;
    } else {
      semId = semRes.rows[0].id;
    }

    const insertRes = await pool.query(`
      INSERT INTO subjects
      (semester_id, name, grade)
      VALUES($1,$2,$3)
      RETURNING *
    `, [
      semId,
      faculty.subject_name,
      grade
    ]);

    const subject = insertRes.rows[0];

    const dataToHash = {
      id: subject.id,
      semester_id: subject.semester_id,
      name: subject.name,
      grade: subject.grade
    };

    const hash = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes(
        JSON.stringify(dataToHash)
      )
    );

    await pool.query(`
      UPDATE subjects
      SET hash=$1
      WHERE id=$2
    `, [hash, subject.id]);

    await contract.storeSubjectHash(
      subject.id,
      hash
    );

    res.json({
      success: true,
      message: "Grade Assigned + Blockchain Stored"
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
};


// ================= FACULTY PROFILE =================
exports.getFacultyProfile = async (req, res) => {
  const { wallet } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT
        u.wallet_address,
        u.role,
        f.full_name,
        f.department,
        f.assigned_year,
        f.assigned_semester,
        sm.subject_name
      FROM users u
      JOIN faculties f
      ON u.id = f.user_id
      LEFT JOIN subjects_master sm
      ON f.id = sm.faculty_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Faculty not found"
      });
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message
    });
  }
};