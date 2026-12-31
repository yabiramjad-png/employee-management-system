
const express = require("express");
const router = express.Router();

const {
  markAttendance,
  getAllAttendance,
  getEmployeeAttendance,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendanceController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Mark Attendance - Admin Only
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  markAttendance
);

// Get All Attendance - Admin Only
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllAttendance
);

// Get Employee Attendance - Admin or Own Employee
router.get(
  "/employee/:employeeId",
  authMiddleware,
  getEmployeeAttendance
);

// Update Attendance - Admin Only
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateAttendance
);

// Delete Attendance - Admin Only
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteAttendance
);

module.exports = router;
