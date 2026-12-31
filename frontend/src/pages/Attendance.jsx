
import { useState, useEffect } from "react";
import { getAllEmployees } from "../services/employeeService";
import {
  markAttendance,
  getAllAttendance,
  getEmployeeAttendance,
  updateAttendance,
  deleteAttendance,
} from "../services/attendanceService";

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

// Date ko YYYY-MM-DD format mein convert karne ke liye
const getDateKey = (value) => {
  return new Date(value).toISOString().slice(0, 10);
};

const Attendance = () => {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [employeeId, setEmployeeId] = useState("");
  const [selectedChartEmployee, setSelectedChartEmployee] = useState("");

  const [date, setDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );

  const [filterDate, setFilterDate] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  const [editingAttendanceId, setEditingAttendanceId] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [status, setStatus] = useState("Present");
  const [loading, setLoading] = useState(false);

  const [selectedReportEmployee, setSelectedReportEmployee] = useState("");
  const [individualAttendance, setIndividualAttendance] = useState([]);

  const [individualMonth, setIndividualMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  // Attendance Calendar States
  const [calendarMonth, setCalendarMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [selectedCalendarEmployee, setSelectedCalendarEmployee] =
    useState("");

    const [selectedCalendarDate, setSelectedCalendarDate] = useState("");


  const role = localStorage.getItem("role");

  const loggedInEmployeeId = localStorage.getItem("employeeId");

  // Today's Attendance
  const todayDate = new Date().toISOString().slice(0, 10);

  const todayAttendance = attendance.filter(
    (record) => getDateKey(record.date) === todayDate
  );

  const todayTotal = todayAttendance.length;

  const todayPresent = todayAttendance.filter(
    (record) => record.status === "Present"
  ).length;

  const todayAbsent = todayAttendance.filter(
    (record) => record.status === "Absent"
  ).length;

  const todayLeave = todayAttendance.filter(
    (record) => record.status === "Leave"
  ).length;

  // Attendance Summary
  const totalAttendance = attendance.length;

  const presentCount = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const leaveCount = attendance.filter(
    (item) => item.status === "Leave"
  ).length;

  // Monthly Attendance
  const monthlyAttendance = attendance.filter((record) => {
    const recordMonth = getDateKey(record.date).slice(0, 7);
    return recordMonth === selectedMonth;
  });

  // Employee Wise Monthly Report
  const employeeAttendanceReport = employees.map((employee) => {
    const records = monthlyAttendance.filter(
      (record) =>
        String(record.employee?._id) === String(employee._id)
    );

    const total = records.length;

    const present = records.filter(
      (record) => record.status === "Present"
    ).length;

    const absent = records.filter(
      (record) => record.status === "Absent"
    ).length;

    const leave = records.filter(
      (record) => record.status === "Leave"
    ).length;

    const percentage =
      total > 0 ? ((present / total) * 100).toFixed(1) : "0.0";

    const lowAttendance = total > 0 && Number(percentage) < 75;

    return {
      ...employee,
      total,
      present,
      absent,
      leave,
      percentage,
      lowAttendance,
    };
  });

  // Monthly Attendance Ranking
  const monthlyAttendanceRanking = [...employeeAttendanceReport]
    .filter((employee) => employee.total > 0)
    .sort(
      (a, b) => Number(b.percentage) - Number(a.percentage)
    );

  // Individual Monthly Attendance
  const individualMonthlyAttendance = individualAttendance.filter(
    (record) =>
      getDateKey(record.date).slice(0, 7) === individualMonth
  );

  const individualTotal = individualMonthlyAttendance.length;

  const individualPresent = individualMonthlyAttendance.filter(
    (item) => item.status === "Present"
  ).length;

  const individualAbsent = individualMonthlyAttendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const individualLeave = individualMonthlyAttendance.filter(
    (item) => item.status === "Leave"
  ).length;

  const individualPercentage =
    individualTotal > 0
      ? ((individualPresent / individualTotal) * 100).toFixed(1)
      : "0.0";

  // Monthly Summary
  const monthlyTotal = monthlyAttendance.length;

  const monthlyPresent = monthlyAttendance.filter(
    (record) => record.status === "Present"
  ).length;

  const monthlyAbsent = monthlyAttendance.filter(
    (record) => record.status === "Absent"
  ).length;

  const monthlyLeave = monthlyAttendance.filter(
    (record) => record.status === "Leave"
  ).length;

  // Pie Chart Data
  const attendanceChartData = [
    { name: "Present", value: presentCount },
    { name: "Absent", value: absentCount },
    { name: "Leave", value: leaveCount },
  ];

  const COLORS = ["#198754", "#dc3545", "#ffc107"];

  // Monthly Chart Data
  const monthlyChartData = [
    { name: "Present", total: monthlyPresent },
    { name: "Absent", total: monthlyAbsent },
    { name: "Leave", total: monthlyLeave },
  ];

  // Employee Chart Data
  const employeeChartData = employeeAttendanceReport.map((employee) => ({
    name: employee.name,
    Present: employee.present,
    Absent: employee.absent,
    Leave: employee.leave,
  }));

  const filteredEmployeeChartData = selectedChartEmployee
    ? employeeChartData.filter(
        (employee) => employee.name === selectedChartEmployee
      )
    : employeeChartData;

  // Attendance Filters
  const filteredAttendance = attendance.filter((record) => {
    const recordDate = getDateKey(record.date);

    const dateMatch = !filterDate || recordDate === filterDate;

    const employeeMatch =
      !filterEmployee ||
      String(record.employee?._id) === filterEmployee;

    const statusMatch =
      !filterStatus || record.status === filterStatus;

    return dateMatch && employeeMatch && statusMatch;
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredAttendance.length / recordsPerPage
  );

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const currentRecords = filteredAttendance.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filterDate, filterEmployee, filterStatus]);

  // Attendance Calendar Data
  const calendarEmployeeId =
    role === "admin"
      ? selectedCalendarEmployee
      : loggedInEmployeeId;

  const [calendarYear, calendarMonthNumber] = calendarMonth
    .split("-")
    .map(Number);

  const daysInCalendarMonth = new Date(
    calendarYear,
    calendarMonthNumber,
    0
  ).getDate();

  const firstDayOfCalendarMonth = new Date(
    calendarYear,
    calendarMonthNumber - 1,
    1
  ).getDay();

  const calendarAttendance = attendance.filter((record) => {
    const recordMonth = getDateKey(record.date).slice(0, 7);

    const recordEmployeeId = String(record.employee?._id || "");

    return (
      recordMonth === calendarMonth &&
      recordEmployeeId === String(calendarEmployeeId)
    );
  });

  const calendarDays = [
    ...Array(firstDayOfCalendarMonth).fill(null),
    ...Array.from({ length: daysInCalendarMonth }, (_, index) => {
      const day = index + 1;

      const dateKey = `${calendarMonth}-${String(day).padStart(2, "0")}`;

      const record = calendarAttendance.find(
        (item) => getDateKey(item.date) === dateKey
      );

      return {
        day,
        dateKey,
        status: record?.status || "",
      };
    }),
  ];

  // Selected Calendar Date Attendance
const selectedCalendarRecord = calendarAttendance.find(
  (record) =>
    getDateKey(record.date) === selectedCalendarDate
);

  // Load Employees and Attendance
  const fetchData = async () => {
    const currentRole = localStorage.getItem("role");
    const currentEmployeeId = localStorage.getItem("employeeId");

    console.log("USER ROLE:", currentRole);
    console.log("EMPLOYEE ID:", currentEmployeeId);

    try {
      if (currentRole === "admin") {
        const employeeResponse = await getAllEmployees();

        const employeeData =
          employeeResponse.data.employees || employeeResponse.data;

        setEmployees(Array.isArray(employeeData) ? employeeData : []);

        const attendanceResponse = await getAllAttendance();

        console.log(
          "ADMIN ATTENDANCE RESPONSE:",
          attendanceResponse.data
        );

        console.table(
          (attendanceResponse.data.attendance || []).map((item) => ({
            employeeId: item.employee?._id,
            employeeName: item.employee?.name,
            date: item.date,
            status: item.status,
          }))
        );

        setAttendance(attendanceResponse.data.attendance || []);
      } else if (currentRole === "employee") {
        if (!currentEmployeeId) {
          alert("Employee ID nahi mila. Please dobara login karein.");
          return;
        }

        const attendanceResponse =
          await getEmployeeAttendance(currentEmployeeId);

        console.log(
          "EMPLOYEE ATTENDANCE RESPONSE:",
          attendanceResponse.data
        );

        setAttendance(attendanceResponse.data.attendance || []);
      } else {
        console.log("Invalid user role:", currentRole);
      }
    } catch (error) {
      console.log("Attendance Load Error:", error);
      console.log("Backend Error:", error.response?.data);

      alert(
        error.response?.data?.message ||
          "Attendance data load nahi hua. Backend check karein."
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Individual Employee Attendance
  const fetchIndividualAttendance = async (id) => {
    try {
      const response = await getEmployeeAttendance(id);
      setIndividualAttendance(response.data.attendance || []);
    } catch (error) {
      console.log("Employee Attendance Error:", error);
      alert("Employee attendance load nahi hui");
    }
  };

  // Edit Attendance
  const handleEdit = (record) => {
    setEditingAttendanceId(record._id);
    setEmployeeId(record.employee?._id || "");
    setDate(getDateKey(record.date));
    setStatus(record.status);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel Edit
  const handleCancelEdit = () => {
    setEditingAttendanceId(null);
    setEmployeeId("");
    setDate(new Date().toLocaleDateString("en-CA"));
    setStatus("Present");
  };

  // Delete Attendance
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this attendance?"
    );

    if (!confirmDelete) return;

    try {
      await deleteAttendance(id);

      alert("Attendance deleted successfully!");

      await fetchData();

      if (selectedReportEmployee) {
        await fetchIndividualAttendance(selectedReportEmployee);
      }
    } catch (error) {
      console.log("Delete Attendance Error:", error);
      alert(
        error.response?.data?.message || "Failed to delete attendance"
      );
    }
  };

  // Mark / Update Attendance
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!employeeId || !date || !status) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      if (editingAttendanceId) {
        await updateAttendance(editingAttendanceId, {
          status,
        });

        alert("Attendance updated successfully!");
      } else {
        await markAttendance({
          employeeId,
          date,
          status,
        });

        alert("Attendance marked successfully!");
      }

      setEditingAttendanceId(null);
      setEmployeeId("");
      setDate(new Date().toLocaleDateString("en-CA"));
      setStatus("Present");

      await fetchData();

      if (selectedReportEmployee) {
        await fetchIndividualAttendance(selectedReportEmployee);
      }
    } catch (error) {
      console.log("Attendance Save Error:", error);
      alert(
        error.response?.data?.message || "Attendance save failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Export Monthly CSV
  const handleExportCSV = () => {
    if (monthlyAttendance.length === 0) {
      alert("No attendance records available for this month!");
      return;
    }

    const csvData = monthlyAttendance.map((record) => ({
      Employee: record.employee?.name || "Employee Deleted",
      Email: record.employee?.email || "-",
      Date: new Date(record.date).toLocaleDateString("en-IN"),
      Status: record.status,
    }));

    const headers = ["Employee", "Email", "Date", "Status"];

    const csvRows = [
      headers.join(","),
      ...csvData.map((row) =>
        headers.map((header) => `"${row[header] || ""}"`).join(",")
      ),
    ];

    const csvContent = csvRows.join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `Attendance-${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Export Individual Employee CSV
  const handleIndividualExportCSV = () => {
    if (!selectedReportEmployee) {
      alert("Please select an employee first!");
      return;
    }

    if (individualMonthlyAttendance.length === 0) {
      alert("No attendance records available!");
      return;
    }

    const csvRows = [
      ["Date", "Status"].join(","),
      ...individualMonthlyAttendance.map((record) =>
        [
          new Date(record.date).toLocaleDateString("en-IN"),
          record.status,
        ].join(",")
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Individual-Attendance-${individualMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div style={pageStyle}>
      <h1>Employee Attendance</h1>

      <p>
        {role === "admin"
          ? "Manage daily employee attendance"
          : "View your personal attendance"}
      </p>

      {/* Attendance Statistics */}
      <div style={statsGridStyle}>
        <div className="stat-card">
          <h3>Total Attendance</h3>
          <h1>{totalAttendance}</h1>
        </div>

        <div className="stat-card">
          <h3>Present</h3>
          <h1>{presentCount}</h1>
        </div>

        <div className="stat-card">
          <h3>Absent</h3>
          <h1>{absentCount}</h1>
        </div>

        <div className="stat-card">
          <h3>Leave</h3>
          <h1>{leaveCount}</h1>
        </div>
      </div>

      {/* Today's Attendance Status */}
      <h2>Today's Attendance Status</h2>

      <div style={statsGridStyle}>
        <div className="stat-card">
          <h3>Today's Total</h3>
          <h1>{todayTotal}</h1>
        </div>

        <div className="stat-card">
          <h3>Today's Present</h3>
          <h1 style={{ color: "#198754" }}>{todayPresent}</h1>
        </div>

        <div className="stat-card">
          <h3>Today's Absent</h3>
          <h1 style={{ color: "#dc3545" }}>{todayAbsent}</h1>
        </div>

        <div className="stat-card">
          <h3>Today's Leave</h3>
          <h1 style={{ color: "#d39e00" }}>{todayLeave}</h1>
        </div>
      </div>

      {/* Attendance Calendar View */}
      <div style={calendarContainerStyle}>
        <h2>Attendance Calendar</h2>

        {role === "admin" && (
          <div style={{ marginBottom: "15px" }}>
            <label>
              <strong>Select Employee: </strong>
            </label>

            <select
              value={selectedCalendarEmployee}
              onChange={(e) =>
                setSelectedCalendarEmployee(e.target.value)
              }
              style={selectStyle}
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div style={reportContainerStyle}>
          <label>
            <strong>Select Month: </strong>
          </label>

          <input
            type="month"
            value={calendarMonth}
            onChange={(e) => setCalendarMonth(e.target.value)}
            style={smallInputStyle}
          />
        </div>

        {calendarEmployeeId ? (
          <>
            <div style={calendarGridStyle}>
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div key={day} style={calendarWeekdayStyle}>
                    {day}
                  </div>
                )
              )}

              
{calendarDays.map((item, index) => (
  <div
    key={item ? item.dateKey : `empty-${index}`}
    onClick={() => {
      if (item) {
        setSelectedCalendarDate(item.dateKey);
      }
    }}
    style={{
      ...calendarDayStyle,
      cursor: item ? "pointer" : "default",
      border:
        item && selectedCalendarDate === item.dateKey
          ? "2px solid #007bff"
          : "1px solid #ddd",
      backgroundColor: !item
        ? "transparent"
        : item.status === "Present"
        ? "#d4edda"
        : item.status === "Absent"
        ? "#f8d7da"
        : item.status === "Leave"
        ? "#fff3cd"
        : "#f1f3f5",
      color: !item
        ? "transparent"
        : item.status === "Present"
        ? "#155724"
        : item.status === "Absent"
        ? "#721c24"
        : item.status === "Leave"
        ? "#856404"
        : "#333",
    }}
  >
    {item && (
      <>
        <strong>{item.day}</strong>

        {item.status && (
          <span style={calendarStatusStyle}>
            {item.status}
          </span>
        )}
      </>
    )}
  </div>
))}
</div>

            <div style={calendarLegendStyle}>
              <span>🟢 Present</span>
              <span>🔴 Absent</span>
              <span>🟡 Leave</span>
              <span>⚪ No Record</span>
            </div>
          </>
        ) : (
          <p>
            {role === "admin"
              ? "Please select an employee to view attendance calendar."
              : "Attendance calendar loading..."}
          </p>
        )}
      </div>

      {/* Attendance Pie Chart */}
      <h2>Attendance Overview Chart</h2>

      <div style={chartContainerStyle}>
        <ResponsiveContainer width="100%" height="100%">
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
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Attendance Chart */}
      <h2>Monthly Attendance Chart</h2>

      <div style={chartContainerStyle}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#0d6efd" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Employee Wise Attendance Chart - Admin Only */}
      {role === "admin" && (
        <>
          <h2>Employee-wise Attendance Comparison</h2>

          <select
            value={selectedChartEmployee}
            onChange={(e) => setSelectedChartEmployee(e.target.value)}
            style={selectStyle}
          >
            <option value="">All Employees</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee.name}>
                {employee.name}
              </option>
            ))}
          </select>

          <div style={chartContainerStyle}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredEmployeeChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />

                <Bar dataKey="Present" fill="#198754" />
                <Bar dataKey="Absent" fill="#dc3545" />
                <Bar dataKey="Leave" fill="#ffc107" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {/* Attendance Form - Admin Only */}
      {role === "admin" && (
        <form onSubmit={handleSubmit} style={formContainerStyle}>
          <h2>
            {editingAttendanceId ? "Edit Attendance" : "Mark Attendance"}
          </h2>

          <label>Select Employee</label>

          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            required
            disabled={!!editingAttendanceId}
            style={formInputStyle}
          >
            <option value="">Select Employee</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.name} — {employee.email}
              </option>
            ))}
          </select>

          <label>Select Date</label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            disabled={!!editingAttendanceId}
            style={formInputStyle}
          />

          <label>Attendance Status</label>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={formInputStyle}
          >
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Leave">Leave</option>
          </select>

          <div style={actionButtonsStyle}>
            <button
              type="submit"
              disabled={loading}
              style={primaryButtonStyle}
            >
              {loading
                ? "Saving..."
                : editingAttendanceId
                ? "Update Attendance"
                : "Mark Attendance"}
            </button>

            {editingAttendanceId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                style={secondaryButtonStyle}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* Monthly Attendance Report */}
      {role === "admin" && (
        <>
          <h2>Monthly Attendance Report</h2>

          <div style={reportContainerStyle}>
            <label>
              <strong>Select Month: </strong>
            </label>

            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={smallInputStyle}
            />
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            style={exportButtonStyle}
          >
            📥 Export Attendance CSV
          </button>

          <div style={statsGridStyle}>
            <div className="stat-card">
              <h3>Monthly Total</h3>
              <h1>{monthlyTotal}</h1>
            </div>

            <div className="stat-card">
              <h3>Monthly Present</h3>
              <h1>{monthlyPresent}</h1>
            </div>

            <div className="stat-card">
              <h3>Monthly Absent</h3>
              <h1>{monthlyAbsent}</h1>
            </div>

            <div className="stat-card">
              <h3>Monthly Leave</h3>
              <h1>{monthlyLeave}</h1>
            </div>
          </div>

          {/* Employee Attendance Report */}
          <h2>Employee Attendance Report</h2>

          <div style={{ margin: "15px 0" }}>
            <h3>View Individual Employee Attendance</h3>

            <select
              value={selectedReportEmployee}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedReportEmployee(id);

                if (id) {
                  fetchIndividualAttendance(id);
                } else {
                  setIndividualAttendance([]);
                }
              }}
              style={selectStyle}
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name} — {employee.email}
                </option>
              ))}
            </select>
          </div>

          {selectedReportEmployee && (
            <>
              <div style={reportContainerStyle}>
                <label>
                  <strong>Select Individual Report Month: </strong>
                </label>

                <input
                  type="month"
                  value={individualMonth}
                  onChange={(e) => setIndividualMonth(e.target.value)}
                  style={smallInputStyle}
                />
              </div>

              <button
                type="button"
                onClick={handleIndividualExportCSV}
                style={exportButtonStyle}
              >
                📥 Export Individual Attendance CSV
              </button>

              <div style={statsGridStyle}>
                <div className="stat-card">
                  <h3>Total Attendance</h3>
                  <h1>{individualTotal}</h1>
                </div>

                <div className="stat-card">
                  <h3>Present</h3>
                  <h1>{individualPresent}</h1>
                </div>

                <div className="stat-card">
                  <h3>Absent</h3>
                  <h1>{individualAbsent}</h1>
                </div>

                <div className="stat-card">
                  <h3>Leave</h3>
                  <h1>{individualLeave}</h1>
                </div>

                <div className="stat-card">
                  <h3>Present Percentage</h3>
                  <h1>{individualPercentage}%</h1>
                </div>
              </div>
            </>
          )}

          {/* Individual Employee Attendance History */}
          {selectedReportEmployee && (
            <div style={{ marginBottom: "30px" }}>
              <h3>Individual Attendance History</h3>

              <div style={tableWrapperStyle}>
                <table style={reportTableStyle}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {individualMonthlyAttendance.length > 0 ? (
                      individualMonthlyAttendance.map((record) => (
                        <tr key={record._id}>
                          <td>
                            {new Date(record.date).toLocaleDateString("en-IN")}
                          </td>

                          <td>
                            <strong
                              style={{
                                color:
                                  record.status === "Present"
                                    ? "#198754"
                                    : record.status === "Absent"
                                    ? "#dc3545"
                                    : "#d39e00",
                              }}
                            >
                              {record.status}
                            </strong>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" style={{ textAlign: "center" }}>
                          No attendance history found for this month
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Monthly Employee Attendance Ranking Table */}
          <h2>Monthly Employee Attendance Ranking</h2>

          <div style={tableWrapperStyle}>
            <table style={reportTableStyle}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Employee Name</th>
                  <th>Total</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Leave</th>
                  <th>Present Percentage</th>
                  <th>Performance Status</th>
                </tr>
              </thead>

              <tbody>
                {monthlyAttendanceRanking.length > 0 ? (
                  monthlyAttendanceRanking.map((employee, index) => (
                    <tr
                      key={employee._id}
                      style={{
                        backgroundColor:
                          index === 0
                            ? "#fff3cd"
                            : index === 1
                            ? "#e9ecef"
                            : index === 2
                            ? "#fce4d6"
                            : "white",
                      }}
                    >
                      <td>
                        <strong>
                          {index === 0
                            ? "🥇 1"
                            : index === 1
                            ? "🥈 2"
                            : index === 2
                            ? "🥉 3"
                            : index + 1}
                        </strong>
                      </td>

                      <td>{employee.name}</td>
                      <td>{employee.total}</td>
                      <td>{employee.present}</td>
                      <td>{employee.absent}</td>
                      <td>{employee.leave}</td>

                      <td>
                        <strong style={{ color: "#198754" }}>
                          {employee.percentage}%
                        </strong>
                      </td>

                      <td>
                        <strong
                          style={{
                            color:
                              Number(employee.percentage) >= 90
                                ? "#198754"
                                : Number(employee.percentage) >= 75
                                ? "#0d6efd"
                                : Number(employee.percentage) >= 60
                                ? "#d39e00"
                                : "#dc3545",
                          }}
                        >
                          {Number(employee.percentage) >= 90
                            ? "Excellent"
                            : Number(employee.percentage) >= 75
                            ? "Good"
                            : Number(employee.percentage) >= 60
                            ? "Average"
                            : "Poor"}
                        </strong>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: "center" }}>
                      No employees found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Attendance Records */}
      <h2>Attendance Records</h2>

      <div style={filterContainerStyle}>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          style={filterInputStyle}
        />

        {role === "admin" && (
          <select
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            style={filterInputStyle}
          >
            <option value="">All Employees</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={filterInputStyle}
        >
          <option value="">All Status</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Leave">Leave</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setFilterDate("");
            setFilterEmployee("");
            setFilterStatus("");
          }}
          style={secondaryButtonStyle}
        >
          Clear Filter
        </button>
      </div>

      {/* Attendance Table */}
      <div style={tableWrapperStyle}>
        <table style={attendanceTableStyle}>
          <thead>
            <tr>
              {role === "admin" && <th>Employee Name</th>}
              {role === "admin" && <th>Email</th>}
              <th>Date</th>
              <th>Status</th>
              {role === "admin" && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {currentRecords.length > 0 ? (
              currentRecords.map((record) => (
                <tr key={record._id}>
                  {role === "admin" && (
                    <td>
                      {record.employee?.name || "Employee Deleted"}
                    </td>
                  )}

                  {role === "admin" && (
                    <td>{record.employee?.email || "-"}</td>
                  )}

                  <td>
                    {new Date(record.date).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        backgroundColor:
                          record.status === "Present"
                            ? "#d4edda"
                            : record.status === "Absent"
                            ? "#f8d7da"
                            : "#fff3cd",
                        color:
                          record.status === "Present"
                            ? "#155724"
                            : record.status === "Absent"
                            ? "#721c24"
                            : "#856404",
                      }}
                    >
                      {record.status}
                    </span>
                  </td>

                  {role === "admin" && (
                    <td style={actionCellStyle}>
                      <div style={tableActionButtonsStyle}>
                        <button
                          type="button"
                          onClick={() => handleEdit(record)}
                          style={editButtonStyle}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(record._id)}
                          style={deleteButtonStyle}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={role === "admin" ? 5 : 2}
                  style={{ textAlign: "center" }}
                >
                  No attendance records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Attendance Pagination */}
      {totalPages > 1 && (
        <div style={paginationStyle}>
          <button
            type="button"
            onClick={() =>
              setCurrentPage((prev) => Math.max(prev - 1, 1))
            }
            disabled={currentPage === 1}
            style={secondaryButtonStyle}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            style={secondaryButtonStyle}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// ================= CSS STYLES =================

const pageStyle = {
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  padding: "25px",
  boxSizing: "border-box",
  overflowX: "hidden",
};

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "20px",
  margin: "25px 0",
};

const chartContainerStyle = {
  width: "100%",
  minWidth: 0,
  height: "350px",
  background: "#fff",
  padding: "15px",
  boxSizing: "border-box",
  borderRadius: "10px",
  marginBottom: "30px",
};

const formContainerStyle = {
  width: "100%",
  background: "#fff",
  padding: "20px",
  boxSizing: "border-box",
  borderRadius: "10px",
  marginBottom: "30px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
};

const formInputStyle = {
  display: "block",
  width: "100%",
  maxWidth: "100%",
  padding: "10px",
  margin: "10px 0 18px",
  boxSizing: "border-box",
};

const selectStyle = {
  display: "block",
  width: "100%",
  maxWidth: "400px",
  padding: "10px",
  marginBottom: "15px",
  boxSizing: "border-box",
};

const reportContainerStyle = {
  margin: "15px 0",
  padding: "15px",
  background: "#fff",
  borderRadius: "10px",
};

const smallInputStyle = {
  maxWidth: "100%",
  padding: "10px",
  marginLeft: "10px",
  boxSizing: "border-box",
};

const exportButtonStyle = {
  display: "inline-block",
  width: "auto",
  padding: "10px 20px",
  background: "#198754",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  marginBottom: "20px",
};

const filterContainerStyle = {
  margin: "15px 0",
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
  alignItems: "center",
};

const filterInputStyle = {
  flex: "1 1 160px",
  minWidth: "0",
  maxWidth: "100%",
  padding: "10px",
  boxSizing: "border-box",
};

const tableWrapperStyle = {
  width: "100%",
  maxWidth: "100%",
  overflowX: "auto",
  marginBottom: "30px",
  WebkitOverflowScrolling: "touch",
};

const reportTableStyle = {
  width: "100%",
  minWidth: "550px",
  borderCollapse: "collapse",
  background: "#fff",
  textAlign: "center",
};

const attendanceTableStyle = {
  width: "100%",
  minWidth: "680px",
  borderCollapse: "collapse",
  background: "#fff",
  textAlign: "center",
};

const actionCellStyle = {
  textAlign: "center",
  whiteSpace: "nowrap",
  padding: "8px",
};

const tableActionButtonsStyle = {
  display: "flex",
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  gap: "6px",
  whiteSpace: "nowrap",
};

const editButtonStyle = {
  display: "inline-block",
  flex: "0 0 auto",
  width: "auto",
  minWidth: "65px",
  padding: "7px 14px",
  background: "#0d6efd",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  fontSize: "14px",
};

const deleteButtonStyle = {
  display: "inline-block",
  flex: "0 0 auto",
  width: "auto",
  minWidth: "65px",
  padding: "7px 14px",
  background: "red",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
  fontSize: "14px",
};

const actionButtonsStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px",
  alignItems: "center",
};

const primaryButtonStyle = {
  display: "inline-block",
  width: "auto",
  padding: "10px 18px",
  background: "#0d6efd",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};

const secondaryButtonStyle = {
  display: "inline-block",
  width: "auto",
  padding: "10px 18px",
  background: "#6c757d",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};

const paginationStyle = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",
  margin: "20px 0",
};

// Attendance Calendar CSS
const calendarContainerStyle = {
  background: "#fff",
  padding: "20px",
  borderRadius: "10px",
  marginBottom: "30px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  width: "100%",
  boxSizing: "border-box",
};

const calendarGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
  gap: "8px",
  marginTop: "20px",
};

const calendarWeekdayStyle = {
  textAlign: "center",
  fontWeight: "bold",
  padding: "10px 2px",
  background: "#e9ecef",
  borderRadius: "5px",
};

const calendarDayStyle = {
  minHeight: "75px",
  padding: "8px 4px",
  borderRadius: "6px",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  boxSizing: "border-box",
  overflowWrap: "anywhere",
};

const calendarStatusStyle = {
  fontSize: "11px",
  fontWeight: "bold",
  marginTop: "5px",
};

const calendarLegendStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "15px",
  marginTop: "20px",
  fontSize: "14px",
};

export default Attendance;
