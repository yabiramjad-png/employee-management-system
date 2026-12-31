
import Sidebar from "../components/Sidebar";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllEmployees,
  updateEmployee,
  deleteEmployee,
  addEmployee,
} from "../services/employeeService";

import { getAllAttendance } from "../services/attendanceService";

import "./Dashboard.css";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// Frontend Employee Form Validation
const validateEmployeeForm = (form, includePassword = false) => {
  const name = form.name.trim();
  const email = form.email.trim();
  const mobile = String(form.mobile).trim();
  const department = form.department.trim();
  const password = form.password || "";

  if (
    !name ||
    !email ||
    !mobile ||
    !department ||
    (includePassword && !password)
  ) {
    return "Please fill in all required fields.";
  }

  if (name.length < 2 || name.length > 50) {
    return "Name must be between 2 and 50 characters.";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return "Please enter a valid email address.";
  }

  if (!/^\d{10}$/.test(mobile)) {
    return "Mobile number must contain exactly 10 digits.";
  }

  if (includePassword && password.length < 6) {
    return "Password must be at least 6 characters long.";
  }

  if (department.length < 2 || department.length > 50) {
    return "Department must be between 2 and 50 characters.";
  }

  return "";
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [notification, setNotification] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editEmployee, setEditEmployee] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Edit Employee States
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    mobile: "",
    department: "",
    status: "Active",
  });

  const [editMessage, setEditMessage] = useState("");
  const [editProfileImage, setEditProfileImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Add Employee States
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    department: "",
    status: "Active",
  });

  const [addMessage, setAddMessage] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [adding, setAdding] = useState(false);

  // Fetch Employees
  const fetchEmployees = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getAllEmployees();

      const employeeData =
        response.data.employees || response.data;

      setEmployees(
        Array.isArray(employeeData) ? employeeData : []
      );

      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Employees fetch failed"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch Attendance
  const fetchAttendance = async () => {
    try {
      setAttendanceError("");

      const response = await getAllAttendance();

      setAttendance(response.data.attendance || []);
    } catch (err) {
      setAttendanceError(
        err.response?.data?.message ||
          "Attendance fetch failed"
      );
    }
  };

  // Initial Fetch + Automatic Refresh
  useEffect(() => {
    fetchEmployees();
    fetchAttendance();

    const refreshInterval = setInterval(() => {
      fetchEmployees(true);
      fetchAttendance();
    }, 30000);

    return () => clearInterval(refreshInterval);
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, departmentFilter, rowsPerPage]);

  // Employee Statistics
  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (emp) => emp.status === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    (emp) => emp.status === "Inactive"
  ).length;

  const departments = [
    ...new Set(
      employees.map((emp) => emp.department).filter(Boolean)
    ),
  ];

  const totalDepartments = departments.length;

  // Department-wise Employee Chart Data
  const departmentChartData = departments.map((department) => ({
    department,
    employees: employees.filter(
      (emp) => emp.department === department
    ).length,
  }));

  // Employee Status Chart Data
  const statusChartData = [
    { name: "Active", value: activeEmployees },
    { name: "Inactive", value: inactiveEmployees },
  ];

  // Chart Colors
  const chartColors = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#9333ea",
    "#0f766e",
    "#e11d48",
  ];

  // Today's Date
  const today = new Date();

  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Today's Attendance
  const todayAttendance = attendance.filter((record) => {
    if (!record.date) return false;

    return (
      new Date(record.date).toISOString().slice(0, 10) ===
      todayDate
    );
  });

  // Attendance Statistics
  const presentEmployees = todayAttendance.filter(
    (record) => record.status === "Present"
  ).length;

  const absentEmployees = todayAttendance.filter(
    (record) => record.status === "Absent"
  ).length;

  const leaveEmployees = todayAttendance.filter(
    (record) => record.status === "Leave"
  ).length;

  const attendancePercentage =
    totalEmployees > 0
      ? Math.round(
          (presentEmployees / totalEmployees) * 100
        )
      : 0;

  // Attendance Chart Data
  const attendanceChartData = [
    { name: "Present", value: presentEmployees },
    { name: "Absent", value: absentEmployees },
    { name: "Leave", value: leaveEmployees },
  ];

  // Search and Filters
  const filteredEmployees = employees.filter((emp) => {
    const searchMatch = `
      ${emp.name || ""}
      ${emp.email || ""}
      ${emp.mobile || ""}
    `
      .toLowerCase()
      .includes(searchTerm.toLowerCase().trim());

    const statusMatch =
      statusFilter === "All" ||
      emp.status === statusFilter;

    const departmentMatch =
      departmentFilter === "All" ||
      emp.department === departmentFilter;

    return searchMatch && statusMatch && departmentMatch;
  });

  // Sorting
  const sortedEmployees = [...filteredEmployees].sort(
    (a, b) => {
      if (sortOrder === "name-asc") {
        return (a.name || "").localeCompare(b.name || "");
      }

      if (sortOrder === "name-desc") {
        return (b.name || "").localeCompare(a.name || "");
      }

      if (sortOrder === "oldest") {
        return (
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
        );
      }

      return (
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
      );
    }
  );

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(sortedEmployees.length / rowsPerPage)
  );

  const startIndex = (currentPage - 1) * rowsPerPage;

  const paginatedEmployees = sortedEmployees.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  // Edit Employee
  const handleEditClick = (emp) => {
    setEditEmployee(emp);

    setEditProfileImage(null);
    setEditImagePreview(emp.profileImage || "");
    setRemoveProfileImage(false);

    setEditForm({
      name: emp.name || "",
      email: emp.email || "",
      mobile: emp.mobile || "",
      department: emp.department || "",
      status: emp.status || "Active",
    });

    setEditMessage("");
  };

  const handleEditChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "mobile") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Edit Profile Image
  const handleEditImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setEditMessage("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setEditProfileImage(file);
    setRemoveProfileImage(false);
    setEditImagePreview(URL.createObjectURL(file));
    setEditMessage("");
  };

  // Update Employee
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();

    const validationError = validateEmployeeForm(editForm);

    if (validationError) {
      setEditMessage(validationError);
      return;
    }

    try {
      setUpdating(true);
      setEditMessage("");

      const formData = new FormData();

      formData.append("name", editForm.name);
      formData.append("email", editForm.email);
      formData.append("mobile", editForm.mobile);
      formData.append("department", editForm.department);
      formData.append("status", editForm.status);

      if (editProfileImage) {
        formData.append("profileImage", editProfileImage);
      } else if (removeProfileImage) {
        formData.append("removeProfileImage", "true");
      }

      await updateEmployee(editEmployee._id, formData);

      setEditEmployee(null);
      setEditProfileImage(null);
      setEditImagePreview("");
      setRemoveProfileImage(false);

      await fetchEmployees();

      setNotification("Employee updated successfully!");
    } catch (err) {
      setEditMessage(
        err.response?.data?.message ||
          "Employee update failed"
      );
    } finally {
      setUpdating(false);
    }
  };

  // Close Edit Modal
  const closeEditModal = () => {
    setEditEmployee(null);
    setEditProfileImage(null);
    setEditImagePreview("");
    setRemoveProfileImage(false);
    setEditMessage("");
  };

  // Delete Employee
  const handleDeleteEmployee = async (employeeId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {
      await deleteEmployee(employeeId);

      await fetchEmployees();

      setNotification("Employee deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Employee delete failed"
      );
    }
  };

  // Add Employee Input
  const handleAddChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "mobile") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setAddForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add Profile Image
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAddMessage("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setProfileImage(file);
    setImagePreview(URL.createObjectURL(file));
    setAddMessage("");
  };

  // Add New Employee
  const handleAddEmployee = async (e) => {
    e.preventDefault();

    const validationError = validateEmployeeForm(addForm, true);

    if (validationError) {
      setAddMessage(validationError);
      return;
    }

    try {
      setAdding(true);
      setAddMessage("");

      const formData = new FormData();

      formData.append("name", addForm.name);
      formData.append("email", addForm.email);
      formData.append("mobile", addForm.mobile);
      formData.append("password", addForm.password);
      formData.append("department", addForm.department);
      formData.append("status", addForm.status);

      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      await addEmployee(formData);

      setAddForm({
        name: "",
        email: "",
        mobile: "",
        password: "",
        department: "",
        status: "Active",
      });

      setProfileImage(null);
      setImagePreview("");
      setShowAddForm(false);

      await fetchEmployees();

      setNotification("Employee added successfully!");
    } catch (err) {
      setAddMessage(
        err.response?.data?.message ||
          "Employee add failed"
      );
    } finally {
      setAdding(false);
    }
  };

  // Close Add Modal
  const closeAddModal = () => {
    setShowAddForm(false);
    setAddMessage("");
    setProfileImage(null);
    setImagePreview("");

    setAddForm({
      name: "",
      email: "",
      mobile: "",
      password: "",
      department: "",
      status: "Active",
    });
  };

  // Export CSV
  const handleExportCSV = () => {
    if (filteredEmployees.length === 0) {
      alert("No employees available to export.");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Mobile",
      "Department",
      "Status",
    ];

    const rows = filteredEmployees.map((emp) => [
      emp.name || "",
      emp.email || "",
      emp.mobile || "",
      emp.department || "",
      emp.status || "",
    ]);

    const escapeCSV = (value) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "employees.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Loading Block
  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  // Error Block
  if (error) {
    return (
      <div className="dashboard">
        <h2 className="error-message">{error}</h2>

        <button
          className="refresh-btn"
          type="button"
          onClick={() => fetchEmployees()}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="admin-main">
        <div className="dashboard">

          {/* Dashboard Header */}
          <div className="dashboard-header">
            <h1>Admin Dashboard</h1>

            <p>
              Welcome, Admin! You have full control over
              the Employee Management System.
            </p>
          </div>

          {/* Dashboard Notification */}
          {notification && (
            <div className="dashboard-notification">
              <span>{notification}</span>

              <button
                type="button"
                onClick={() => setNotification("")}
              >
                ×
              </button>
            </div>
          )}

          {/* Last Updated Time */}
          {lastUpdated && (
            <p className="last-updated">
              <span>Last Updated:</span>{" "}
              {lastUpdated.toLocaleTimeString()}
            </p>
          )}

          {/* Employee Statistics Cards */}
          <div className="stats-container">
            <div className="stat-card">
              <h3>Total Employees</h3>
              <h1>{totalEmployees}</h1>
            </div>

            <div className="stat-card">
              <h3>Active Employees</h3>
              <h1>{activeEmployees}</h1>
            </div>

            <div className="stat-card">
              <h3>Inactive Employees</h3>
              <h1>{inactiveEmployees}</h1>
            </div>

            <div className="stat-card">
              <h3>Total Departments</h3>
              <h1>{totalDepartments}</h1>
            </div>
          </div>

          {/* Attendance Overview */}
          <div className="attendance-overview">
            <h2>Today's Attendance Overview</h2>

            {attendanceError && (
              <p className="error-message">
                {attendanceError}
              </p>
            )}

            <div className="stats-container">
              <div className="stat-card attendance-present">
                <h3>Present Today</h3>
                <h1>{presentEmployees}</h1>
              </div>

              <div className="stat-card attendance-absent">
                <h3>Absent Today</h3>
                <h1>{absentEmployees}</h1>
              </div>

              <div className="stat-card attendance-leave">
                <h3>On Leave Today</h3>
                <h1>{leaveEmployees}</h1>
              </div>

              <div className="stat-card attendance-percentage">
                <h3>Attendance Percentage</h3>
                <h1>{attendancePercentage}%</h1>
              </div>
            </div>

            <div className="chart-card attendance-chart">
              <h2>Today's Attendance Status</h2>

              {todayAttendance.length === 0 ? (
                <p className="no-employees">
                  No attendance records found for today.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={attendanceChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {attendanceChartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            ["#16a34a", "#e11d48", "#f59e0b"][index]
                          }
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Dashboard Charts */}
          <div className="charts-container">
            <div className="chart-card">
              <h2>Department-wise Employees</h2>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="employees"
                    name="Employees"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h2>Employee Status</h2>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Employees Section */}
          <div className="recent-employees">
            <h2>Recently Added Employees</h2>

            {employees.length === 0 ? (
              <p>No employees found.</p>
            ) : (
              <div className="recent-employees-list">
                {[...employees]
                  .sort(
                    (a, b) =>
                      new Date(b.createdAt || 0) -
                      new Date(a.createdAt || 0)
                  )
                  .slice(0, 5)
                  .map((emp) => (
                    <div
                      className="recent-employee-card"
                      key={emp._id}
                    >
                      <div>
                        <h4>{emp.name}</h4>
                        <p>{emp.email}</p>
                      </div>

                      <span>
                        {emp.department || "No Department"}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Employee Section */}
          <div className="employee-section">
            <h2>All Employees</h2>

            {/* Top Actions */}
            <div className="top-actions">
              <button
                type="button"
                className="add-employee-btn"
                onClick={() => {
                  setShowAddForm(true);
                  setAddMessage("");
                }}
              >
                + Add New Employee
              </button>

              <button
                type="button"
                className="refresh-btn"
                onClick={() => {
                  fetchEmployees(true);
                  fetchAttendance();
                }}
                disabled={refreshing}
              >
                {refreshing ? "Refreshing..." : "Refresh"}
              </button>

              <button
                type="button"
                className="export-btn"
                onClick={handleExportCSV}
              >
                Export CSV
              </button>
            </div>

            {/* Search and Filters */}
            <div className="filter-container">
              <input
                type="text"
                className="search-input"
                placeholder="Search by name, email or mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                className="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                className="department-filter"
                value={departmentFilter}
                onChange={(e) =>
                  setDepartmentFilter(e.target.value)
                }
              >
                <option value="All">All Departments</option>

                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>

              <select
                className="sort-filter"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
              </select>

              <select
                className="rows-per-page"
                value={rowsPerPage}
                onChange={(e) =>
                  setRowsPerPage(Number(e.target.value))
                }
              >
                <option value={5}>5 Rows</option>
                <option value={10}>10 Rows</option>
                <option value={20}>20 Rows</option>
                <option value={50}>50 Rows</option>
              </select>
            </div>

            {/* Employee Table */}
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Profile</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Mobile</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedEmployees.length > 0 ? (
                    paginatedEmployees.map((emp) => (
                      <tr key={emp._id}>
                        <td>
                          {emp.profileImage ? (
                            <img
                              src={emp.profileImage}
                              alt={emp.name || "Employee"}
                            />
                          ) : (
                            <span className="no-image">
                              No Image
                            </span>
                          )}
                        </td>

                        <td>{emp.name}</td>
                        <td>{emp.email}</td>
                        <td>{emp.mobile}</td>
                        <td>{emp.department}</td>

                        <td>
                          <span
                            className={
                              emp.status === "Active"
                                ? "status-active"
                                : "status-inactive"
                            }
                          >
                            {emp.status || "Inactive"}
                          </span>
                        </td>

                        <td className="action-buttons">
                          <button
                            type="button"
                            className="view-btn"
                            onClick={() =>
                              setSelectedEmployee(emp)
                            }
                          >
                            View Details
                          </button>

                          <button
                            type="button"
                            className="profile-btn"
                            onClick={() =>
                              navigate(
                                `/employee-profile/${emp._id}`
                              )
                            }
                          >
                            View Profile
                          </button>

                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() => handleEditClick(emp)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              handleDeleteEmployee(emp._id)
                            }
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-employees">
                        No Employees Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Employee Count */}
            <p className="employee-count">
              Showing{" "}
              {filteredEmployees.length === 0 ? 0 : startIndex + 1}
              {" - "}
              {Math.min(
                startIndex + rowsPerPage,
                sortedEmployees.length
              )}
              {" of "}
              {filteredEmployees.length} employees
            </p>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => prev - 1)
                  }
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={
                      currentPage === page ? "active" : ""
                    }
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((prev) => prev + 1)
                  }
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Employee Details Modal */}
          {selectedEmployee && (
            <div
              className="modal-overlay"
              onClick={() => setSelectedEmployee(null)}
            >
              <div
                className="modal-content"
                onClick={(e) => e.stopPropagation()}
              >
                <h2>Employee Details</h2>

                {selectedEmployee.profileImage && (
                  <img
                    className="modal-profile-image"
                    src={selectedEmployee.profileImage}
                    alt={selectedEmployee.name}
                  />
                )}

                <div className="employee-details">
                  <p>
                    <strong>Name:</strong>{" "}
                    {selectedEmployee.name}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {selectedEmployee.email}
                  </p>

                  <p>
                    <strong>Mobile:</strong>{" "}
                    {selectedEmployee.mobile}
                  </p>

                  <p>
                    <strong>Department:</strong>{" "}
                    {selectedEmployee.department}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    {selectedEmployee.status}
                  </p>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setSelectedEmployee(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Employee Modal */}
          {editEmployee && (
            <div
              className="modal-overlay"
              onClick={closeEditModal}
            >
              <form
                className="modal-content"
                onSubmit={handleUpdateEmployee}
                onClick={(e) => e.stopPropagation()}
              >
                <h2>Edit Employee</h2>

                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                />

                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  required
                />

                <label>Mobile</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  name="mobile"
                  value={editForm.mobile}
                  onChange={handleEditChange}
                  required
                />

                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={editForm.department}
                  onChange={handleEditChange}
                  required
                />

                <label>Profile Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditImageChange}
                />

                {editImagePreview && (
                  <div className="image-preview">
                    <img
                      src={editImagePreview}
                      alt="Employee Preview"
                    />
                  </div>
                )}

                {editImagePreview && (
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => {
                      setEditProfileImage(null);
                      setEditImagePreview("");
                      setRemoveProfileImage(true);
                    }}
                  >
                    Remove Image
                  </button>
                )}

                <label>Status</label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

                {editMessage && (
                  <p className="form-message error-message">
                    {editMessage}
                  </p>
                )}

                <div className="modal-actions">
                  <button
                    type="submit"
                    className="update-btn"
                    disabled={updating}
                  >
                    {updating ? "Updating..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeEditModal}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Add Employee Modal */}
          {showAddForm && (
            <div
              className="modal-overlay"
              onClick={closeAddModal}
            >
              <form
                className="modal-content"
                onSubmit={handleAddEmployee}
                onClick={(e) => e.stopPropagation()}
              >
                <h2>Add New Employee</h2>

                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={addForm.name}
                  onChange={handleAddChange}
                  required
                />

                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={addForm.email}
                  onChange={handleAddChange}
                  required
                />

                <label>Mobile</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  name="mobile"
                  value={addForm.mobile}
                  onChange={handleAddChange}
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={addForm.password}
                  onChange={handleAddChange}
                  required
                />

                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={addForm.department}
                  onChange={handleAddChange}
                  required
                />

                <label>Profile Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {imagePreview && (
                  <div className="image-preview">
                    <img
                      src={imagePreview}
                      alt="Profile Preview"
                    />
                  </div>
                )}

                <label>Status</label>
                <select
                  name="status"
                  value={addForm.status}
                  onChange={handleAddChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

                {addMessage && (
                  <p className="form-message error-message">
                    {addMessage}
                  </p>
                )}

                <div className="modal-actions">
                  <button
                    type="submit"
                    className="update-btn"
                    disabled={adding}
                  >
                    {adding ? "Adding..." : "Add Employee"}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={closeAddModal}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
