const Employee = require("../models/Employee");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Gmail Configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Common validation for registration and admin employee creation
const validateEmployeeFields = ({
  name,
  email,
  mobile,
  password,
  department,
}) => {
  const cleanName = typeof name === "string" ? name.trim() : "";

  const cleanEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  const cleanMobile =
    mobile !== undefined && mobile !== null
      ? String(mobile).trim()
      : "";

  const cleanDepartment =
    typeof department === "string" ? department.trim() : "";

  if (
    !cleanName ||
    !cleanEmail ||
    !cleanMobile ||
    typeof password !== "string" ||
    !password.trim() ||
    !cleanDepartment
  ) {
    return { error: "All fields are required" };
  }

  if (cleanName.length < 2 || cleanName.length > 50) {
    return {
      error: "Name must be between 2 and 50 characters",
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(cleanEmail)) {
    return {
      error: "Please enter a valid email address",
    };
  }

  if (!/^\d{10}$/.test(cleanMobile)) {
    return {
      error: "Mobile number must be exactly 10 digits",
    };
  }

  if (password.length < 6) {
    return {
      error: "Password must be at least 6 characters",
    };
  }

  if (
    cleanDepartment.length < 2 ||
    cleanDepartment.length > 50
  ) {
    return {
      error: "Department must be between 2 and 50 characters",
    };
  }

  return {
    error: null,
    data: {
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password,
      department: cleanDepartment,
    },
  };
};

// 1. Register Employee
const registerEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      department,
      profileImage,
    } = req.body;

    const validation = validateEmployeeFields({
      name,
      email,
      mobile,
      password,
      department,
    });

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const cleanData = validation.data;

    const existingEmployee = await Employee.findOne({
      email: cleanData.email,
    });

    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(
      cleanData.password,
      10
    );

    const employee = await Employee.create({
      name: cleanData.name,
      email: cleanData.email,
      mobile: cleanData.mobile,
      password: hashedPassword,
      department: cleanData.department,
      profileImage: profileImage || req.file?.path || "",
    });

    return res.status(201).json({
      success: true,
      message: "Employee registered successfully",
      employee: {
        _id: employee._id,
        name: employee.name,
        email: employee.email,
        mobile: employee.mobile,
        department: employee.department,
        role: employee.role,
        profileImage: employee.profileImage,
        status: employee.status,
      },
    });
  } catch (error) {
    console.log("REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Add Employee By Admin
const addEmployeeByAdmin = async (req, res) => {
  try {
    console.log("ADMIN ADD BODY:", req.body);
    console.log("ADMIN ADD FILE:", req.file);

    const {
      name,
      email,
      mobile,
      password,
      department,
      status,
      profileImage,
    } = req.body;

    const validation = validateEmployeeFields({
      name,
      email,
      mobile,
      password,
      department,
    });

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    const cleanData = validation.data;

    const existingEmployee = await Employee.findOne({
      email: cleanData.email,
    });

    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee already exists",
      });
    }

    if (status && !["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive",
      });
    }

    const hashedPassword = await bcrypt.hash(
      cleanData.password,
      10
    );

    const employee = await Employee.create({
      name: cleanData.name,
      email: cleanData.email,
      mobile: cleanData.mobile,
      password: hashedPassword,
      department: cleanData.department,
      status: status || "Active",
      role: "employee",
      profileImage: profileImage || req.file?.path || "",
    });

    return res.status(201).json({
      success: true,
      message: "Employee added successfully",
      employee: {
        _id: employee._id,
        name: employee.name,
        email: employee.email,
        mobile: employee.mobile,
        department: employee.department,
        role: employee.role,
        status: employee.status,
        profileImage: employee.profileImage,
      },
    });
  } catch (error) {
    console.log("ADD EMPLOYEE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Login Employee
const loginEmployee = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const employee = await Employee.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!employee) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      employee.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: employee._id,
        email: employee.email,
        role: employee.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      employee: {
        _id: employee._id,
        name: employee.name,
        email: employee.email,
        mobile: employee.mobile,
        department: employee.department,
        role: employee.role,
        status: employee.status,
        profileImage: employee.profileImage,
      },
    });
  } catch (error) {
    console.log("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Get All Employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().select("-password");

    return res.status(200).json({
      success: true,
      employees,
    });
  } catch (error) {
    console.log("GET EMPLOYEES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Get Single Employee
const getEmployeeById = async (req, res) => {
  try {
    const isAdmin = req.employee.role === "admin";

    const isOwnProfile =
      String(req.employee.id) === String(req.params.id);

    if (!isAdmin && !isOwnProfile) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own profile",
      });
    }

    const employee = await Employee.findById(
      req.params.id
    ).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    console.log("GET SINGLE EMPLOYEE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. Delete Employee
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(
      req.params.id
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.log("DELETE EMPLOYEE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. Update Employee
const updateEmployee = async (req, res) => {
  try {
    const {
      name,
      email,
      mobile,
      department,
      status,
      profileImage,
      removeProfileImage,
    } = req.body;

    console.log("LOGIN ROLE:", req.employee.role);
    console.log("LOGIN ID:", req.employee.id);
    console.log("REQUESTED ID:", req.params.id);

    const isAdmin = req.employee.role === "admin";

    const isOwnProfile =
      String(req.employee.id) === String(req.params.id);

    if (!isAdmin && !isOwnProfile) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own profile",
      });
    }

    const cleanName =
      typeof name === "string" ? name.trim() : "";

    const cleanEmail =
      typeof email === "string"
        ? email.trim().toLowerCase()
        : "";

    const cleanMobile =
      mobile !== undefined && mobile !== null
        ? String(mobile).trim()
        : "";

    const cleanDepartment =
      typeof department === "string"
        ? department.trim()
        : "";

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanMobile ||
      !cleanDepartment
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (cleanName.length < 2 || cleanName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (!/^\d{10}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: "Mobile number must be exactly 10 digits",
      });
    }

    if (
      cleanDepartment.length < 2 ||
      cleanDepartment.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Department must be between 2 and 50 characters",
      });
    }

    if (
      isAdmin &&
      status &&
      !["Active", "Inactive"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive",
      });
    }

    const existingEmployee = await Employee.findOne({
      email: cleanEmail,
      _id: { $ne: req.params.id },
    });

    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Email already belongs to another employee",
      });
    }

    const updateData = {
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      department: cleanDepartment,
    };

    if (removeProfileImage === "true") {
      updateData.profileImage = "";
    } else if (profileImage) {
      updateData.profileImage = profileImage;
    } else if (req.file?.path) {
      updateData.profileImage = req.file.path;
    }

    if (isAdmin && status) {
      updateData.status = status;
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    console.log("UPDATE EMPLOYEE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 8. Add 20 Dummy Employees
const addDummyEmployees = async (req, res) => {
  try {
    const departments = [
      "IT",
      "HR",
      "Finance",
      "Sales",
      "Marketing",
    ];

    const dummyEmployees = [];

    const hashedPassword = await bcrypt.hash(
      "Employee@123",
      10
    );

    for (let i = 1; i <= 20; i++) {
      dummyEmployees.push({
        name: `Dummy Employee ${i}`,
        email: `dummy${i}_${Date.now()}@example.com`,
        mobile: `987654${String(i).padStart(4, "0")}`,
        password: hashedPassword,
        department: departments[(i - 1) % departments.length],
      });
    }

    const employees = await Employee.insertMany(
      dummyEmployees
    );

    return res.status(201).json({
      success: true,
      message: "20 Dummy Employees added successfully",
      totalEmployeesAdded: employees.length,
    });
  } catch (error) {
    console.log("DUMMY EMPLOYEE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 9. Forgot Password - Generate and Send OTP
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    console.log("FORGOT PASSWORD API CALLED");
    console.log("Email received:", email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email",
      });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("GMAIL ENV VARIABLES MISSING");

      return res.status(500).json({
        success: false,
        message: "Gmail configuration is missing in .env",
      });
    }

    const employee = await Employee.findOne({
      email: email.toLowerCase().trim(),
    });

    console.log("EMPLOYEE FOUND:", Boolean(employee));

    if (!employee) {
      console.log("EMPLOYEE NOT FOUND IN DATABASE");

      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    console.log("EMPLOYEE EMAIL:", employee.email);

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before saving
    const hashedOTP = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    employee.resetOTP = hashedOTP;

    employee.resetOTPExpire = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await employee.save();

    console.log("OTP SAVED IN DATABASE");

    // Send OTP through Gmail
    console.log("ABOUT TO SEND GMAIL OTP");

    try {
      const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: employee.email,
        subject: "Employee Management System - Password Reset OTP",
        text: `Your password reset OTP is ${otp}. It is valid for 10 minutes. Do not share this OTP with anyone.`,
        html: `
          <div style="font-family: Arial; padding: 20px;">
            <h2>Password Reset Request</h2>
            <p>Your Employee Management System OTP is:</p>
            <h1 style="color: #2563eb; letter-spacing: 5px;">
              ${otp}
            </h1>
            <p>This OTP is valid for 10 minutes.</p>
            <p>Do not share this OTP with anyone.</p>
          </div>
        `,
      });

      console.log("GMAIL SENDMAIL COMPLETED");
      console.log("EMAIL MESSAGE ID:", info.messageId);
      console.log("EMAIL RESPONSE:", info.response);

    } catch (emailError) {
      employee.resetOTP = null;
      employee.resetOTPExpire = null;

      await employee.save();

      console.log("GMAIL SENDING ERROR:", emailError);

      return res.status(500).json({
        success: false,
        message: "OTP email could not be sent. Please check Gmail configuration.",
      });
    }

    console.log("OTP EMAIL SENT SUCCESSFULLY");

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully to your registered email",
    });

  } catch (error) {
    console.log("FORGOT PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 10. Reset Password - Verify OTP and Update Password
const resetPassword = async (req, res) => {
  console.log("========== RESET PASSWORD START ==========");

  try {
    const { email, otp, newPassword } = req.body;

    console.log("RESET API CALLED");
    console.log("EMAIL RECEIVED:", email);
    console.log("OTP RECEIVED:", Boolean(otp));
    console.log("PASSWORD RECEIVED:", Boolean(newPassword));

    // Validate fields
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required",
      });
    }

    // Validate OTP
    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "OTP must be exactly 6 digits",
      });
    }

    // Validate password
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    console.log("VALIDATION COMPLETED");

    // Find employee
    const employee = await Employee.findOne({
      email: email.toLowerCase().trim(),
    });

    console.log("EMPLOYEE FOUND:", Boolean(employee));

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Check OTP expiry
    if (
      !employee.resetOTP ||
      !employee.resetOTPExpire ||
      employee.resetOTPExpire.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired",
      });
    }

    console.log("OTP EXPIRY VALID");

    // Hash entered OTP
    const hashedOTP = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    // Verify OTP
    if (hashedOTP !== employee.resetOTP) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    console.log("OTP VERIFIED SUCCESSFULLY");

    // Hash new password
    console.time("PASSWORD HASH TIME");

    const hashedPassword = await bcrypt.hash(
      newPassword,
      10
    );

    console.timeEnd("PASSWORD HASH TIME");

    console.log("PASSWORD HASHED SUCCESSFULLY");

    // Update employee password
    employee.password = hashedPassword;
    employee.resetOTP = null;
    employee.resetOTPExpire = null;

    console.time("DATABASE SAVE TIME");

    await employee.save();

    console.timeEnd("DATABASE SAVE TIME");

    console.log("PASSWORD UPDATED IN DATABASE");
    console.log("========== RESET PASSWORD SUCCESS ==========");

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });

  } catch (error) {
    console.log("RESET PASSWORD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while resetting password",
    });
  }
};

// Export All Controllers
module.exports = {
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
};