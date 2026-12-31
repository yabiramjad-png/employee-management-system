
import { useState } from "react";

function Register() {

  // Store employee form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    department: ""
  });

  // Profile Image State
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  // Handle Profile Image
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password validation
    if (formData.password !== formData.confirmPassword) {
      alert("Password does not match!");
      return;
    }

    try {
      // Create FormData
      const employeeData = new FormData();

      employeeData.append("name", formData.name);
      employeeData.append("email", formData.email);
      employeeData.append("mobile", formData.mobile);
      employeeData.append("password", formData.password);
      employeeData.append("department", formData.department);

      if (profileImage) {
        employeeData.append("profileImage", profileImage);
      }

      const response = await fetch(
        "http://localhost:5000/api/employees/register",
        {
          method: "POST",
          body: employeeData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      alert(data.message);

      console.log("Employee Registered:", data.employee);

      // Reset form
      setFormData({
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
        department: ""
      });

      setProfileImage(null);
      setImagePreview("");

    } catch (error) {
      console.error("Registration Error:", error.message);
      alert(error.message);
    }
  };

  return (
    <div className="register-container">

      <h1>Employee Registration</h1>
      <p>Create a new employee account</p>

      <form onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Employee Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter employee name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Mobile Number</label>
          <input
            type="tel"
            name="mobile"
            placeholder="Enter mobile number"
            value={formData.mobile}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Department</label>
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
            <option value="Marketing">Marketing</option>
          </select>
        </div>

        {/* Profile Image Upload */}
        <div className="form-group">
          <label>Profile Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Profile Preview"
              width="100"
              height="100"
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                marginTop: "10px"
              }}
            />
          )}
        </div>

        <button type="submit">
          Register Employee
        </button>

      </form>
    </div>
  );
}

// IMPORTANT: Default export
export default Register;
