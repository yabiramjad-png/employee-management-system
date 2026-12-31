
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");

// Mark Attendance - Admin Only
const markAttendance = async (req, res) => {
  try {
    if (req.employee.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can mark attendance",
      });
    }

    const { employeeId, date, status } = req.body;

    if (!employeeId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: "Employee ID, date and status are required",
      });
    }

    if (!["Present", "Absent", "Leave"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const attendanceDate = new Date(date);

    if (isNaN(attendanceDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date",
      });
    }

    attendanceDate.setUTCHours(0, 0, 0, 0);

    const attendance = await Attendance.findOneAndUpdate(
      {
        employee: employeeId,
        date: attendanceDate,
      },
      {
        employee: employeeId,
        date: attendanceDate,
        status,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Attendance marked successfully",
      attendance,
    });
  } catch (error) {
    console.log("Mark Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to mark attendance",
      error: error.message,
    });
  }
};

// Get All Attendance - Admin Only
const getAllAttendance = async (req, res) => {
  try {
    if (req.employee.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can view all attendance",
      });
    }

    const attendance = await Attendance.find()
      .populate("employee", "name email department")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      totalRecords: attendance.length,
      attendance,
    });
  } catch (error) {
    console.log("Get Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get attendance",
      error: error.message,
    });
  }
};

// Get Employee Attendance - Admin or Own Employee
const getEmployeeAttendance = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const isAdmin = req.employee.role === "admin";
    const isOwnAttendance =
      String(req.employee.id) === String(employeeId);

    if (!isAdmin && !isOwnAttendance) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own attendance",
      });
    }

    const attendance = await Attendance.find({
      employee: employeeId,
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      totalRecords: attendance.length,
      attendance,
    });
  } catch (error) {
    console.log("Employee Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get employee attendance",
      error: error.message,
    });
  }
};

// Update Attendance - Admin Only
const updateAttendance = async (req, res) => {
  try {
    if (req.employee.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can update attendance",
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Attendance status is required",
      });
    }

    if (!["Present", "Absent", "Leave"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    const attendance = await Attendance.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      attendance,
    });
  } catch (error) {
    console.log("Update Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update attendance",
      error: error.message,
    });
  }
};

// Delete Attendance - Admin Only
const deleteAttendance = async (req, res) => {
  try {
    if (req.employee.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can delete attendance",
      });
    }

    const { id } = req.params;

    const attendance = await Attendance.findByIdAndDelete(id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    console.log("Delete Attendance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete attendance",
      error: error.message,
    });
  }
};

module.exports = {
  markAttendance,
  getAllAttendance,
  getEmployeeAttendance,
  updateAttendance,
  deleteAttendance,
};
