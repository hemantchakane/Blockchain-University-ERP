const express = require("express");
const router = express.Router();

const controller = require("../controllers/studentController");

const auth = require("../middleware/auth");
const role = require("../middleware/role");

// ================= PUBLIC =================
router.post("/create", controller.createStudent);

// ================= FACULTY ONLY =================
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

router.post(
  "/assign-grade",
  auth,
  role("faculty"),
  controller.assignGrade
);

router.get(
  "/faculty/students/:wallet",
  auth,
  role("faculty"),
  controller.getFacultyStudents
);

// ✅ NEW ROUTE
router.get(
  "/faculty/profile/:wallet",
  auth,
  role("faculty"),
  controller.getFacultyProfile
);

// ================= ADMIN ONLY =================
router.get(
  "/admin/users",
  auth,
  role("admin"),
  controller.getAllUsers
);

router.post(
  "/admin/make-faculty",
  auth,
  role("admin"),
  controller.makeFaculty
);

router.post(
  "/admin/register-faculty",
  auth,
  role("admin"),
  controller.registerFaculty
);

// ================= AUTHENTICATED USERS =================
router.get(
  "/records/:wallet",
  auth,
  role("admin", "faculty", "student"),
  controller.getFullRecord
);

router.get(
  "/verify/:id",
  auth,
  role("admin", "faculty", "student"),
  controller.verifySubject
);

router.get(
  "/:address",
  auth,
  role("admin", "faculty", "student"),
  controller.getStudentData
);

module.exports = router;