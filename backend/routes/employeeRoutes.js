
const express = require("express");
const router = express.Router();

const {
  registerEmployee,
  addEmployeeByAdmin,
  loginEmployee,
  getAllEmployees,
  getEmployeeById,
  deleteEmployee,
  updateEmployee,
  addDummyEmployees,
  forgotPassword,
  resetPassword,
} = require("../controllers/employeeControllers");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Cloudinary Upload Middleware
const {
  upload,
  uploadToCloudinary,
} = require("../middleware/uploadMiddleware");

// Public Routes
router.post(
  "/register",
  upload.single("profileImage"),
  uploadToCloudinary,
  registerEmployee
);

router.post("/login", loginEmployee);

// Admin Add Employee With Profile Image
router.post(
  "/admin/add-employee",
  authMiddleware,
  adminMiddleware,
  upload.single("profileImage"),
  uploadToCloudinary,
  addEmployeeByAdmin
);

// Forgot Password Route
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Protected Routes

// Get All Employees - Admin Only
router.get("/", authMiddleware, adminMiddleware, getAllEmployees);

// Get Single Employee Details
router.get("/:id", authMiddleware, getEmployeeById);

// Update Employee with Profile Image
router.put(
  "/:id",
  authMiddleware,
  upload.single("profileImage"),
  uploadToCloudinary,
  updateEmployee
);

// Delete Employee - Admin Only
router.delete("/:id", authMiddleware, adminMiddleware, deleteEmployee);

// Testing Route
router.post(
  "/add-dummy",
  authMiddleware,
  adminMiddleware,
  addDummyEmployees
);

module.exports = router;
