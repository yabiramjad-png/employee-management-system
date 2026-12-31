
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllEmployees,
  getEmployeeById,
  deleteEmployee,
  updateEmployee,
} from "../services/employeeService";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  // Department Filter
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  // Status Filter
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Sorting
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage, setEmployeesPerPage] = useState(10);

  // Edit Popup
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    mobile: "",
    department: "",
    status: "Active",
  });

  const [saving, setSaving] = useState(false);

  // Profile Image States
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // View Popup
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Get All Employees
  const fetchEmployees = async () => {
    try {
      const response = await getAllEmployees();
      const data = response.data.employees || response.data;

      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Error:", error);

      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      alert("Employees load nahi ho paye. Backend check karein.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Refresh Employees
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchEmployees();
    } finally {
      setRefreshing(false);
    }
  };

  // View Employee
  const handleView = async (id) => {
    try {
      setViewLoading(true);
      setViewingEmployee(null);

      const response = await getEmployeeById(id);
      const employee = response.data.employee || response.data;

      setViewingEmployee(employee);
    } catch (error) {
      console.log("View Error:", error);
      alert("Employee details load nahi ho payi.");
    } finally {
      setViewLoading(false);
    }
  };

  // Delete Employee
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {
      await deleteEmployee(id);
      alert("Employee deleted successfully");
      await fetchEmployees();
    } catch (error) {
      console.log("Delete Error:", error);
      alert("Employee delete failed");
    }
  };

  // Open Edit Popup
  const handleEdit = (employee) => {
    setEditingEmployee(employee);

    setEditForm({
      name: employee.name || "",
      email: employee.email || "",
      mobile: employee.mobile || "",
      department: employee.department || "",
      status: employee.status || "Active",
    });

    setSelectedImage(null);
    setImagePreview(employee.profileImage || "");
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Profile Image Selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Update Employee
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (
      !editForm.name.trim() ||
      !editForm.email.trim() ||
      !editForm.mobile.trim() ||
      !editForm.department.trim()
    ) {
      alert("All fields are required");
      return;
    }

    try {
      setSaving(true);

      // Create FormData
      const formData = new FormData();

      formData.append("name", editForm.name);
      formData.append("email", editForm.email);
      formData.append("mobile", editForm.mobile);
      formData.append("department", editForm.department);
      formData.append("status", editForm.status);

      // Add Image Only If Selected
      if (selectedImage) {
        formData.append("profileImage", selectedImage);
      }

      await updateEmployee(editingEmployee._id, formData);

      alert("Employee updated successfully!");

      setEditingEmployee(null);
      setSelectedImage(null);
      setImagePreview("");

      await fetchEmployees();
    } catch (error) {
      console.log("Update Error:", error);
      alert(error.response?.data?.message || "Employee update failed");
    } finally {
      setSaving(false);
    }
  };

  // Department Count
  const departments = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  );

  // Department Wise Employee Count
  const departmentCounts = employees.reduce((acc, employee) => {
    const department = employee.department || "Other";

    acc[department] = (acc[department] || 0) + 1;

    return acc;
  }, {});

  // Active / Inactive Count
  const activeEmployees = employees.filter(
    (employee) => (employee.status || "Active") === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "Inactive"
  ).length;

  // Pie Chart Data
  const departmentChartData = Object.entries(departmentCounts).map(
    ([department, count]) => ({
      name: department,
      value: count,
    })
  );

  // Bar Chart Data
  const barChartData = Object.entries(departmentCounts).map(
    ([department, count]) => ({
      department,
      employees: count,
    })
  );

  // Chart Colors
  const chartColors = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#A855F7",
    "#EC4899",
    "#14B8A6",
    "#6366F1",
  ];

  // Search + Department + Status Filter
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch = `${employee.name || ""} ${
      employee.email || ""
    } ${employee.mobile || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDepartment =
      selectedDepartment === "All" ||
      employee.department === selectedDepartment;

    const employeeStatus = employee.status || "Active";

    const matchesStatus =
      selectedStatus === "All" || employeeStatus === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Sorting
  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    if (sortBy === "name-asc") {
      return (a.name || "").localeCompare(b.name || "");
    }

    if (sortBy === "name-desc") {
      return (b.name || "").localeCompare(a.name || "");
    }

    if (sortBy === "newest") {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    }

    return 0;
  });

  // Pagination
  const pageSize =
    employeesPerPage === "all"
      ? Math.max(sortedEmployees.length, 1)
      : employeesPerPage;

  const totalPages = Math.ceil(sortedEmployees.length / pageSize);

  const indexOfLastEmployee = currentPage * pageSize;
  const indexOfFirstEmployee = indexOfLastEmployee - pageSize;

  const currentEmployees = sortedEmployees.slice(
    indexOfFirstEmployee,
    indexOfLastEmployee
  );

  // Employee Count Information
  const startEmployee =
    sortedEmployees.length === 0 ? 0 : indexOfFirstEmployee + 1;

  const endEmployee = Math.min(
    indexOfLastEmployee,
    sortedEmployees.length
  );

  // Keep Current Page Valid
  useEffect(() => {
    if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    } else if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Search Change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  // Department Change
  const handleDepartmentChange = (e) => {
    setSelectedDepartment(e.target.value);
    setCurrentPage(1);
  };

  // Status Change
  const handleStatusChange = (e) => {
    setSelectedStatus(e.target.value);
    setCurrentPage(1);
  };

  // Sorting Change
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  // Rows Per Page Change
  const handleRowsPerPageChange = (e) => {
    const value = e.target.value;

    setEmployeesPerPage(value === "all" ? "all" : Number(value));
    setCurrentPage(1);
  };

  // Pagination
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (sortedEmployees.length === 0) {
      alert("No employees available to export");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Mobile",
      "Department",
      "Status",
    ];

    const rows = sortedEmployees.map((employee) => [
      employee.name,
      employee.email,
      employee.mobile,
      employee.department,
      employee.status || "Active",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "employees.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1>Employee Dashboard</h1>
        <p>Manage your employees in one place</p>

        <button
          type="button"
          onClick={() => navigate("/attendance")}
          style={{
            padding: "10px 20px",
            margin: "10px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Manage Attendance
        </button>

        <button
          type="button"
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      {loading ? (
        <h2>Loading employees...</h2>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="stats-container">
            <div className="stat-card">
              <h3>Total Employees</h3>
              <h1>{employees.length}</h1>
            </div>

            <div className="stat-card">
              <h3>Departments</h3>
              <h1>{departments.size}</h1>
            </div>

            <div className="stat-card">
              <h3>Active Employees</h3>
              <h1>{activeEmployees}</h1>
            </div>

            <div className="stat-card">
              <h3>Inactive Employees</h3>
              <h1>{inactiveEmployees}</h1>
            </div>

            {/* Department Wise Employee Count */}
            {Object.entries(departmentCounts).map(([department, count]) => (
              <div className="stat-card" key={department}>
                <h3>{department}</h3>
                <h1>{count}</h1>
                <p>Total Employees</p>
              </div>
            ))}
          </div>

          {/* Department Pie Chart */}
          <div
            className="chart-container"
            style={{
              width: "100%",
              maxWidth: "700px",
              margin: "30px auto",
              padding: "20px",
              background: "#ffffff",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
            }}
          >
            <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
              Department Distribution
            </h2>

            {departmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={departmentChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine
                  >
                    {departmentChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ textAlign: "center" }}>
                No department data available
              </p>
            )}
          </div>

          {/* Department Bar Chart */}
          <div
            className="chart-container"
            style={{
              width: "100%",
              maxWidth: "700px",
              margin: "30px auto",
              padding: "20px",
              background: "#ffffff",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
            }}
          >
            <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
              Department Wise Employees
            </h2>

            {barChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={barChartData}
                  margin={{
                    top: 20,
                    right: 20,
                    left: 0,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="employees"
                    name="Total Employees"
                    fill="#0088FE"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ textAlign: "center" }}>
                No department data available
              </p>
            )}
          </div>

          {/* Employee Section */}
          <div className="employee-section">
            <h2>Employee List</h2>

            {/* Search */}
            <input
              type="text"
              placeholder="Search by name, email or mobile..."
              value={search}
              onChange={handleSearchChange}
              className="search-input"
            />

            {/* Department Filter */}
            <select
              className="department-filter"
              value={selectedDepartment}
              onChange={handleDepartmentChange}
            >
              <option value="All">All Departments</option>

              {[...departments].sort().map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              className="status-filter"
              value={selectedStatus}
              onChange={handleStatusChange}
            >
              <option value="All">All Status</option>
              <option value="Active">Active Employees</option>
              <option value="Inactive">Inactive Employees</option>
            </select>

            {/* Sorting */}
            <select
              className="sort-filter"
              value={sortBy}
              onChange={handleSortChange}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
            </select>

            {/* Rows Per Page */}
            <select
              className="rows-per-page"
              value={employeesPerPage}
              onChange={handleRowsPerPageChange}
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
              <option value="all">All Employees</option>
            </select>

            {/* Export CSV */}
            <button
              type="button"
              className="export-btn"
              onClick={handleExportCSV}
            >
              Export CSV
            </button>

            {/* Refresh */}
            <button
              type="button"
              className="refresh-btn"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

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
                  {currentEmployees.length > 0 ? (
                    currentEmployees.map((employee) => (
                      <tr key={employee._id}>
                        <td>
                          {employee.profileImage ? (
                            <img
                              src={employee.profileImage}
                              alt={employee.name}
                              style={{
                                width: "45px",
                                height: "45px",
                                borderRadius: "50%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <span>
                              {employee.name?.charAt(0)?.toUpperCase()}
                            </span>
                          )}
                        </td>

                        <td>{employee.name}</td>
                        <td>{employee.email}</td>
                        <td>{employee.mobile}</td>
                        <td>{employee.department}</td>

                        <td>
                          <span
                            className={
                              (employee.status || "Active") === "Active"
                                ? "status-active"
                                : "status-inactive"
                            }
                          >
                            {employee.status || "Active"}
                          </span>
                        </td>

                        <td>
                          <button
                            onClick={() => handleView(employee._id)}
                            className="view-btn"
                          >
                            View
                          </button>

                          <button
                            onClick={() => handleEdit(employee)}
                            className="edit-btn"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(employee._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7">No employees found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Employee Count */}
            <div className="employee-count">
              Showing {startEmployee}–{endEmployee} of{" "}
              {sortedEmployees.length} employees
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index + 1}
                    onClick={() => handlePageChange(index + 1)}
                    className={
                      currentPage === index + 1 ? "active" : ""
                    }
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* View Employee Popup */}
      {(viewLoading || viewingEmployee) && (
        <div className="modal-overlay">
          <div className="modal-content">
            {viewLoading ? (
              <h2>Loading employee details...</h2>
            ) : (
              <>
                <h2>Employee Details</h2>

                <div className="employee-details">
                  {viewingEmployee.profileImage && (
                    <img
                      src={viewingEmployee.profileImage}
                      alt={viewingEmployee.name}
                      style={{
                        width: "100px",
                        height: "100px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        display: "block",
                        margin: "0 auto 20px",
                      }}
                    />
                  )}

                  <p>
                    <strong>Name:</strong> {viewingEmployee.name}
                  </p>

                  <p>
                    <strong>Email:</strong> {viewingEmployee.email}
                  </p>

                  <p>
                    <strong>Mobile:</strong> {viewingEmployee.mobile}
                  </p>

                  <p>
                    <strong>Department:</strong> {viewingEmployee.department}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      className={
                        (viewingEmployee.status || "Active") === "Active"
                          ? "status-active"
                          : "status-inactive"
                      }
                    >
                      {viewingEmployee.status || "Active"}
                    </span>
                  </p>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setViewingEmployee(null)}
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Edit Employee Popup */}
      {editingEmployee && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Edit Employee</h2>

            <form onSubmit={handleUpdate}>
              {/* Profile Image */}
              <label>Profile Image</label>

              {imagePreview && (
                <div style={{ margin: "10px 0", textAlign: "center" }}>
                  <img
                    src={imagePreview}
                    alt="Profile Preview"
                    style={{
                      width: "100px",
                      height: "100px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

              <label>Employee Name</label>
              <input
                type="text"
                name="name"
                value={editForm.name}
                onChange={handleChange}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={editForm.email}
                onChange={handleChange}
                required
              />

              <label>Mobile Number</label>
              <input
                type="text"
                name="mobile"
                value={editForm.mobile}
                onChange={handleChange}
                required
              />

              <label>Department</label>
              <input
                type="text"
                name="department"
                value={editForm.department}
                onChange={handleChange}
                required
              />

              {/* Status Dropdown */}
              <label>Employee Status</label>
              <select
                name="status"
                value={editForm.status}
                onChange={handleChange}
                required
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="modal-actions">
                <button
                  type="submit"
                  className="update-btn"
                  disabled={saving}
                >
                  {saving ? "Updating..." : "Update Employee"}
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setEditingEmployee(null);
                    setSelectedImage(null);
                    setImagePreview("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
