const pool = require("../db");
const { ethers } = require("ethers");
const { getContract } = require("../blockchain/contract");

/* ==================================================
   WALLET PRIVATE KEY MAP (Hardhat Demo Accounts)
================================================== */
const walletMap = {
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8":
    "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",

  "0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc":
    "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a"
};

const adminPrivateKey =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

/* ==================================================
   HELPERS
================================================== */
const hashSubject = (row) => {
  const data = {
    id: row.id,
    semester_id: row.semester_id,
    name: row.name,
    grade: row.grade
  };

  return ethers.utils.keccak256(
    ethers.utils.toUtf8Bytes(
      JSON.stringify(data)
    )
  );
};

/* ==================================================
   CREATE STUDENT (OLD ROUTE KEPT)
================================================== */
exports.createStudent = async (req, res) => {
  const { wallet, name } = req.body;

  try {
    let user = await pool.query(
      `
      SELECT * FROM users
      WHERE LOWER(wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    if (user.rows.length === 0) {
      user = await pool.query(
        `
        INSERT INTO users(wallet_address,role)
        VALUES($1,'student')
        RETURNING *
        `,
        [wallet.toLowerCase()]
      );
    }

    const userId = user.rows[0].id;

    const check = await pool.query(
      `
      SELECT * FROM students
      WHERE user_id=$1
      `,
      [userId]
    );

    if (check.rows.length > 0) {
      return res.json(check.rows[0]);
    }

    const result = await pool.query(
      `
      INSERT INTO students(user_id,name)
      VALUES($1,$2)
      RETURNING *
      `,
      [userId, name]
    );

    res.json(result.rows[0]);

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   ADMIN REGISTER STUDENT
================================================== */
exports.registerStudent = async (req, res) => {
  const {
    wallet,
    email,
    password,
    name,
    department,
    year,
    semester
  } = req.body;

  try {
    let user = await pool.query(
      `
      SELECT * FROM users
      WHERE LOWER(wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    if (user.rows.length === 0) {
      user = await pool.query(
        `
        INSERT INTO users(
          wallet_address,
          email,
          password,
          role,
          full_name
        )
        VALUES($1,$2,$3,'student',$4)
        RETURNING *
        `,
        [
          wallet.toLowerCase(),
          email,
          password,
          name
        ]
      );
    }

    const userId = user.rows[0].id;

    const exists = await pool.query(
      `
      SELECT * FROM students
      WHERE user_id=$1
      `,
      [userId]
    );

    if (exists.rows.length > 0) {
      return res.status(400).json({
        error: "Student already exists"
      });
    }

    await pool.query(
      `
      INSERT INTO students(
        user_id,
        name,
        department,
        year,
        semester,
        assigned_year,
        assigned_semester
      )
      VALUES($1,$2,$3,$4,$5,$4,$5)
      `,
      [
        userId,
        name,
        department,
        year,
        semester
      ]
    );

    res.json({
      success: true,
      message: "Student registered"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   UPDATE STUDENT
================================================== */
exports.updateStudent = async (req, res) => {
  const { id } = req.params;

  const {
    name,
    department,
    year,
    semester
  } = req.body;

  try {
    await pool.query(
      `
      UPDATE students
      SET
        name=$1,
        department=$2,
        year=$3,
        semester=$4,
        assigned_year=$3,
        assigned_semester=$4
      WHERE user_id=$5
      `,
      [
        name,
        department,
        year,
        semester,
        id
      ]
    );

    res.json({
      success: true,
      message: "Student updated"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};
/* ==================================================
   PROMOTE STUDENT
================================================== */
exports.promoteStudent = async (req, res) => {
  const { id } = req.params; // users.id coming from frontend

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM students
      WHERE user_id=$1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Student not found"
      });
    }

    const student = result.rows[0];

    let year = Number(student.year || 1);
    let semester = Number(student.semester || 1);

    if (semester === 1) {
      semester = 2;
    } else {
      semester = 1;
      year += 1;
    }

    await pool.query(
      `
      UPDATE students
      SET
        year=$1,
        semester=$2,
        assigned_year=$1,
        assigned_semester=$2
      WHERE user_id=$3
      `,
      [year, semester, id]
    );

    res.json({
      success: true,
      message: "Student promoted successfully"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};
/* ==================================================
   ADD YEAR
================================================== */
exports.addYear = async (req, res) => {
  res.json({
    success: true
  });
};

/* ==================================================
   ADD SEMESTER
================================================== */
exports.addSemester = async (req, res) => {
  res.json({
    success: true
  });
};

/* ==================================================
   ADD SUBJECT
================================================== */
exports.addSubject = async (req, res) => {
  res.json({
    success: true
  });
};

/* ==================================================
   GET STUDENT DATA
================================================== */
exports.getStudentData = async (req, res) => {
  const { address } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT u.*, s.*
      FROM users u
      LEFT JOIN students s
      ON u.id=s.user_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
      `,
      [address]
    );

    if (result.rows.length === 0) {
      return res.json({
        exists: false
      });
    }

    res.json({
      exists: true,
      user: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   GET FULL RECORD
================================================== */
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
      JOIN students s ON u.id=s.user_id
      JOIN academic_years ay ON s.id=ay.student_id
      JOIN semesters sem ON ay.id=sem.year_id
      JOIN subjects sub ON sem.id=sub.semester_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
      ORDER BY sub.id
      `,
      [wallet]
    );

    res.json(result.rows);

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   VERIFY SUBJECT
================================================== */
exports.verifySubject = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT *
      FROM subjects
      WHERE id=$1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.json({
        verified: false
      });
    }

    const row = result.rows[0];

    const newHash =
      hashSubject(row);

    const dbHash =
      row.hash || "";

    const adminContract =
      getContract(adminPrivateKey);

    let chainHash = "";

    try {
      chainHash =
        await adminContract.getSubjectHash(
          row.id
        );
    } catch {
      chainHash = "";
    }

    const verified =
      newHash.toLowerCase() ===
        dbHash.toLowerCase() &&
      dbHash.toLowerCase() ===
        chainHash.toLowerCase();

    res.json({
      verified
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   GET ALL USERS
================================================== */
exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.role,
        u.wallet_address,

        f.department,
        f.assigned_year,
        f.assigned_semester,

        s.name,
        s.year,
        s.semester

      FROM users u
      LEFT JOIN faculties f
        ON u.id = f.user_id
      LEFT JOIN students s
        ON u.id = s.user_id
      ORDER BY u.id DESC
    `);

    res.json(result.rows);

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   MAKE FACULTY (OLD)
================================================== */
exports.makeFaculty = async (req, res) => {
  const { wallet } = req.body;

  try {
    await pool.query(
      `
      UPDATE users
      SET role='faculty'
      WHERE LOWER(wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    res.json({
      success: true
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   REGISTER FACULTY
================================================== */
exports.registerFaculty = async (req, res) => {
  const {
    wallet,
    email,
    password,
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

    if (user.rows.length === 0) {
      user = await pool.query(
        `
        INSERT INTO users(
          wallet_address,
          email,
          password,
          role,
          full_name
        )
        VALUES($1,$2,$3,'faculty',$4)
        RETURNING *
        `,
        [
          wallet.toLowerCase(),
          email,
          password,
          full_name
        ]
      );
    }

    const userId =
      user.rows[0].id;

    const faculty =
      await pool.query(
        `
        INSERT INTO faculties(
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

    await pool.query(
      `
      INSERT INTO subjects_master(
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
        faculty.rows[0].id
      ]
    );

    const adminContract =
      getContract(adminPrivateKey);

    await adminContract.addFaculty(
      wallet.toLowerCase()
    );

    res.json({
      success: true,
      message: "Faculty registered"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   UPDATE FACULTY
================================================== */
exports.updateFaculty = async (req, res) => {
  const { id } = req.params;

  const {
    full_name,
    department,
    assigned_year,
    assigned_semester
  } = req.body;

  try {
    await pool.query(
      `
      UPDATE faculties
      SET
        full_name=$1,
        department=$2,
        assigned_year=$3,
        assigned_semester=$4
      WHERE user_id=$5
      `,
      [
        full_name,
        department,
        assigned_year,
        assigned_semester,
        id
      ]
    );

    res.json({
      success: true,
      message: "Faculty updated"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};
/* ==================================================
   ADD EXTRA SUBJECT TO FACULTY
================================================== */
exports.addFacultySubject =
async (req, res) => {
  const {
    faculty_id,
    subject_name,
    department,
    year,
    semester
  } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO subjects_master(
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
        year,
        semester,
        faculty_id
      ]
    );

    res.json({
      success: true,
      message: "Subject added"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   FACULTY PROFILE
================================================== */
exports.getFacultyProfile =
async (req, res) => {
  const { wallet } = req.params;

  try {
    const result = await pool.query(
      `
      SELECT
        u.wallet_address,
        f.*,
        sm.subject_name
      FROM users u
      JOIN faculties f
      ON u.id=f.user_id
      LEFT JOIN subjects_master sm
      ON f.id=sm.faculty_id
      WHERE LOWER(u.wallet_address)=LOWER($1)
      `,
      [wallet]
    );

    res.json(
      result.rows[0] || {}
    );

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   FACULTY STUDENTS
================================================== */
exports.getFacultyStudents = async (req, res) => {
  const { wallet } = req.params;

  try {
    const facultyRes =
      await pool.query(
        `
        SELECT f.*
        FROM users u
        JOIN faculties f
        ON u.id=f.user_id
        WHERE LOWER(u.wallet_address)=LOWER($1)
        `,
        [wallet]
      );

    if (
      facultyRes.rows.length === 0
    ) {
      return res.status(400).json({
        error: "Faculty not found"
      });
    }

    const f =
      facultyRes.rows[0];

    const students =
      await pool.query(
        `
        SELECT s.*,u.wallet_address
        FROM students s
        JOIN users u
        ON s.user_id=u.id
        WHERE s.department=$1
        AND s.year=$2
        AND s.semester=$3
        `,
        [
          f.department,
          f.assigned_year,
          f.assigned_semester
        ]
      );

    res.json({
      success: true,
      students:
        students.rows
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

/* ==================================================
   ASSIGN GRADE
================================================== */
exports.assignGrade = async (req, res) => {
  const {
    facultyWallet,
    studentWallet,
    grade
  } = req.body;

  try {
    const facultyRes =
      await pool.query(
        `
        SELECT f.*, sm.subject_name
        FROM users u
        JOIN faculties f
        ON u.id=f.user_id
        JOIN subjects_master sm
        ON f.id=sm.faculty_id
        WHERE LOWER(u.wallet_address)=LOWER($1)
        LIMIT 1
        `,
        [facultyWallet]
      );

    if (
      facultyRes.rows.length === 0
    ) {
      return res.status(400).json({
        error: "Faculty not found"
      });
    }

    const faculty =
      facultyRes.rows[0];

    const studentRes =
      await pool.query(
        `
        SELECT s.id
        FROM users u
        JOIN students s
        ON u.id=s.user_id
        WHERE LOWER(u.wallet_address)=LOWER($1)
        `,
        [studentWallet]
      );

    if (
      studentRes.rows.length === 0
    ) {
      return res.status(400).json({
        error: "Student not found"
      });
    }

    const studentId =
      studentRes.rows[0].id;

    let year =
      await pool.query(
        `
        SELECT *
        FROM academic_years
        WHERE student_id=$1
        AND year_number=$2
        `,
        [
          studentId,
          faculty.assigned_year
        ]
      );

    let yearId;

    if (
      year.rows.length === 0
    ) {
      const y =
        await pool.query(
          `
          INSERT INTO academic_years(
            student_id,
            year_number
          )
          VALUES($1,$2)
          RETURNING *
          `,
          [
            studentId,
            faculty.assigned_year
          ]
        );

      yearId =
        y.rows[0].id;
    } else {
      yearId =
        year.rows[0].id;
    }

    let sem =
      await pool.query(
        `
        SELECT *
        FROM semesters
        WHERE year_id=$1
        AND semester_number=$2
        `,
        [
          yearId,
          faculty.assigned_semester
        ]
      );

    let semId;

    if (
      sem.rows.length === 0
    ) {
      const s =
        await pool.query(
          `
          INSERT INTO semesters(
            year_id,
            semester_number
          )
          VALUES($1,$2)
          RETURNING *
          `,
          [
            yearId,
            faculty.assigned_semester
          ]
        );

      semId =
        s.rows[0].id;
    } else {
      semId =
        sem.rows[0].id;
    }

    const dup =
      await pool.query(
        `
        SELECT *
        FROM subjects
        WHERE semester_id=$1
        AND LOWER(name)=LOWER($2)
        `,
        [
          semId,
          faculty.subject_name
        ]
      );

    if (
      dup.rows.length > 0
    ) {
      return res.status(400).json({
        message:
          "Already assigned"
      });
    }

    const insert =
      await pool.query(
        `
        INSERT INTO subjects(
          semester_id,
          name,
          grade
        )
        VALUES($1,$2,$3)
        RETURNING *
        `,
        [
          semId,
          faculty.subject_name,
          grade
        ]
      );

    const row =
      insert.rows[0];

    const hash =
      hashSubject(row);

    await pool.query(
      `
      UPDATE subjects
      SET hash=$1
      WHERE id=$2
      `,
      [hash, row.id]
    );

    const pk =
      walletMap[
        facultyWallet.toLowerCase()
      ];

    if (!pk) {
      return res.status(400).json({
        error:
          "Faculty wallet not mapped"
      });
    }

    const contract =
      getContract(pk);

    await contract.storeSubjectHash(
      row.id,
      hash
    );

    res.json({
      success: true,
      message: "Grade assigned"
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};