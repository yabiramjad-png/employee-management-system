
const adminMiddleware = (req, res, next) => {
  console.log("Employee Data:", req.employee);

  if (!req.employee || req.employee.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin only.",
    });
  }

  next();
};

module.exports = adminMiddleware;
