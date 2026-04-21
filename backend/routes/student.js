const express = require("express");
const router = express.Router();

const controller = require("../controllers/studentController");

// Student / Faculty Actions
router.post("/create", controller.createStudent);
router.post("/year", controller.addYear);
router.post("/semester", controller.addSemester);
router.post("/subject", controller.addSubject);

// Admin Routes
router.get("/admin/users", controller.getAllUsers);
router.post("/admin/make-faculty", controller.makeFaculty);

// Records
router.get("/records/:wallet", controller.getFullRecord);

// Verify
router.get("/verify/:id", controller.verifySubject);

// Keep Last
router.get("/:address", controller.getStudentData);

module.exports = router;