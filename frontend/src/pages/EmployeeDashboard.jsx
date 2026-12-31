
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEmployeeById } from "../services/employeeService";
import { getEmployeeAttendance } from "../services/attendanceService";

const EmployeeDashboard = () => {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [attendanceSummary, setAttendanceSummary] = useState({
    present: 0,
    absent: 0,
    leave: 0,
    total: 0,
    percentage: 0,
  });

  // Attendance History
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const employeeId = localStorage.getItem("employeeId");
        console.log("LOGGED IN EMPLOYEE ID:", employeeId);

        if (!employeeId) {
          setError("Employee ID not found. Please login again.");
          return;
        }

        // Employee Details
        const response = await getEmployeeById(employeeId);
        setEmployee(response.data.employee || response.data);

        // Employee Attendance
        try {
          const attendanceResponse =
            await getEmployeeAttendance(employeeId);

          const records = attendanceResponse.data.attendance || [];
          console.log("EMPLOYEE ATTENDANCE RECORDS:", records);

          // Save Attendance History
          setAttendanceHistory(records);

          const present = records.filter(
            (item) => item.status?.toLowerCase() === "present"
          ).length;

          const absent = records.filter(
            (item) => item.status?.toLowerCase() === "absent"
          ).length;

          const leave = records.filter(
            (item) => item.status?.toLowerCase() === "leave"
          ).length;

          const total = records.length;

          const percentage =
            total > 0 ? Math.round((present / total) * 100) : 0;

          setAttendanceSummary({
            present,
            absent,
            leave,
            total,
            percentage,
          });
        } catch (attendanceError) {
          console.log(
            "ATTENDANCE ERROR:",
            attendanceError.response?.data || attendanceError.message
          );
        }
      } catch (err) {
        console.log("EMPLOYEE FETCH ERROR:", err.response?.status);
        console.log("ERROR MESSAGE:", err.response?.data);

        setError(
          err.response?.data?.message ||
            "Unable to load employee details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, []);

  if (loading) return <h2>Loading Employee Details...</h2>;

  if (error) return <p style={{ color: "red" }}>{error}</p>;

  if (!employee) return <p>Employee details not found.</p>;

  const cardStyle = {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    textAlign: "center",
    minWidth: "140px",
    flex: "1",
  };

  const numberStyle = {
    fontSize: "28px",
    fontWeight: "bold",
    margin: "10px 0",
  };

  return (
    <div style={{ padding: "30px" }}>
      <h1>Employee Dashboard</h1>
      <h2>Welcome, {employee.name}!</h2>

      <div style={{ marginTop: "20px" }}>
        {employee.profileImage && (
          <img
            src={employee.profileImage}
            alt="Employee"
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
        )}

        <h3>My Details</h3>
        <p><strong>Name:</strong> {employee.name}</p>
        <p><strong>Email:</strong> {employee.email}</p>
        <p><strong>Mobile:</strong> {employee.mobile}</p>
        <p><strong>Department:</strong> {employee.department}</p>
        <p><strong>Status:</strong> {employee.status}</p>
      </div>

      {/* Attendance Summary */}
      <div style={{ marginTop: "35px" }}>
        <h2>My Attendance Summary</h2>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          <div style={cardStyle}>
            <h3>Total Present</h3>
            <p style={{ ...numberStyle, color: "green" }}>
              {attendanceSummary.present}
            </p>
          </div>

          <div style={cardStyle}>
            <h3>Total Absent</h3>
            <p style={{ ...numberStyle, color: "red" }}>
              {attendanceSummary.absent}
            </p>
          </div>

          <div style={cardStyle}>
            <h3>Total Leave</h3>
            <p style={{ ...numberStyle, color: "orange" }}>
              {attendanceSummary.leave}
            </p>
          </div>

          <div style={cardStyle}>
            <h3>Total Days</h3>
            <p style={numberStyle}>
              {attendanceSummary.total}
            </p>
          </div>

          <div style={cardStyle}>
            <h3>Attendance Percentage</h3>
            <p style={{ ...numberStyle, color: "blue" }}>
              {attendanceSummary.percentage}%
            </p>
          </div>
        </div>
      </div>

      {/* My Attendance History */}
      <div style={{ marginTop: "35px" }}>
        <h2>My Attendance History</h2>

        {attendanceHistory.length === 0 ? (
          <p>No attendance records found.</p>
        ) : (
          <div style={{ overflowX: "auto", marginTop: "15px" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "#ffffff",
              }}
            >
              <thead>
                <tr style={{ background: "#f2f2f2" }}>
                  <th style={tableCellStyle}>S.No.</th>
                  <th style={tableCellStyle}>Date</th>
                  <th style={tableCellStyle}>Status</th>
                </tr>
              </thead>

              <tbody>
                {attendanceHistory.map((item, index) => (
                  <tr key={item._id || index}>
                    <td style={tableCellStyle}>{index + 1}</td>

                    <td style={tableCellStyle}>
                      {item.date
                        ? new Date(item.date).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td
                      style={{
                        ...tableCellStyle,
                        fontWeight: "bold",
                        color:
                          item.status?.toLowerCase() === "present"
                            ? "green"
                            : item.status?.toLowerCase() === "absent"
                            ? "red"
                            : "orange",
                      }}
                    >
                      {item.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* My Features */}
      <div style={{ marginTop: "35px" }}>
        <h3>My Features</h3>

        <ul>
          <li>
            <Link to={`/employee-profile/${employee._id}`}>
              View My Profile
            </Link>
          </li>

          <li>
            <Link to="/attendance">
              View My Attendance
            </Link>
          </li>

          <li>View My Details</li>
        </ul>
      </div>
    </div>
  );
};

const tableCellStyle = {
  border: "1px solid #ddd",
  padding: "12px",
  textAlign: "center",
};

export default EmployeeDashboard;
