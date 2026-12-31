
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/employees",
});

// JWT Token Automatically Send
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Register Employee
export const registerEmployee = (employeeData) => {
  return API.post("/register", employeeData);
};

 // Add Employee By Admin
export const addEmployee = (employeeData) => {
  return API.post("/admin/add-employee", employeeData);
};

// Login Employee
export const loginEmployee = (loginData) => {
  return API.post("/login", loginData);
};

// Get All Employees
export const getAllEmployees = () => {
  return API.get("/");
};

// Get Single Employee
export const getEmployeeById = (id) => {
  return API.get(`/${id}`);
};

// Update Employee
export const updateEmployee = (id, employeeData) => {
  return API.put(`/${id}`, employeeData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Delete Employee
export const deleteEmployee = (id) => {
  return API.delete(`/${id}`);
};

export default API;
