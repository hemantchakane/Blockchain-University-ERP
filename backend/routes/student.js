const express = require("express");
const router = express.Router();

const {
  createStudent,
  addYear,
  addSemester,
  addSubject,
  getStudentData,
  getFullRecord
} = require("../controllers/studentController");


router.post("/", createStudent);
router.post("/year", addYear);
router.post("/semester", addSemester);
router.post("/subject", addSubject);
router.get("/records/:wallet", getFullRecord);
router.get("/:address", getStudentData);

module.exports = router;