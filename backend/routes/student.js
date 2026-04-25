const express = require("express");
const router = express.Router();

const controller = require("../controllers/studentController");

const auth = require("../middleware/auth");
const role = require("../middleware/role");

/* ==================================================
   PUBLIC ROUTES
================================================== */

// Old create student route (kept)
router.post(
  "/create",
  controller.createStudent
);

// Public QR verify record
router.get(
  "/public-records/:wallet",
  controller.getFullRecord
);

/* ==================================================
   FACULTY ROUTES
================================================== */

// Old academic routes (kept)
router.post(
  "/year",
  auth,
  role("faculty"),
  controller.addYear
);

router.post(
  "/semester",
  auth,
  role("faculty"),
  controller.addSemester
);

router.post(
  "/subject",
  auth,
  role("faculty"),
  controller.addSubject
);

// Assign grade
router.post(
  "/assign-grade",
  auth,
  role("faculty"),
  controller.assignGrade
);

// Faculty students
router.get(
  "/faculty/students/:wallet",
  auth,
  role("faculty"),
  controller.getFacultyStudents
);

// Faculty profile
router.get(
  "/faculty/profile/:wallet",
  auth,
  role("faculty"),
  controller.getFacultyProfile
);

/* ==================================================
   ADMIN ROUTES
================================================== */

// Get all users
router.get(
  "/admin/users",
  auth,
  role("admin"),
  controller.getAllUsers
);

// Old route kept
router.post(
  "/admin/make-faculty",
  auth,
  role("admin"),
  controller.makeFaculty
);

// Register faculty directly
router.post(
  "/admin/register-faculty",
  auth,
  role("admin"),
  controller.registerFaculty
);

// NEW: Register student directly
router.post(
  "/admin/register-student",
  auth,
  role("admin"),
  controller.registerStudent
);

// NEW: Update faculty details
router.put(
  "/admin/update-faculty/:id",
  auth,
  role("admin"),
  controller.updateFaculty
);

// NEW: Update student details
router.put(
  "/admin/update-student/:id",
  auth,
  role("admin"),
  controller.updateStudent
);

// NEW: Promote student semester/year
router.put(
  "/admin/promote-student/:id",
  auth,
  role("admin"),
  controller.promoteStudent
);

// NEW: Add extra subject to faculty
router.post(
  "/admin/add-faculty-subject",
  auth,
  role("admin"),
  controller.addFacultySubject
);

/* ==================================================
   AUTH USERS
================================================== */

// Full records
router.get(
  "/records/:wallet",
  auth,
  role(
    "admin",
    "faculty",
    "student"
  ),
  controller.getFullRecord
);

// Verify subject
router.get(
  "/verify/:id",
  auth,
  role(
    "admin",
    "faculty",
    "student"
  ),
  controller.verifySubject
);

// Wallet profile
router.get(
  "/:address",
  auth,
  role(
    "admin",
    "faculty",
    "student"
  ),
  controller.getStudentData
);

module.exports = router;