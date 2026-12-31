
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/attendance",
});

// JWT Token Automatically Send
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Mark Attendance
export const markAttendance = (attendanceData) => {
  return API.post("/", attendanceData);
};

// Get All Attendance
export const getAllAttendance = () => {
  return API.get("/");
};

// Get Employee Attendance
export const getEmployeeAttendance = (employeeId) => {
  return API.get(`/employee/${employeeId}`);
};

// Update Attendance
export const updateAttendance = (id, attendanceData) => {
  return API.put(`/${id}`, attendanceData);
};

// Delete Attendance
export const deleteAttendance = (id) => {
  return API.delete(`/${id}`);
};

export default API;
