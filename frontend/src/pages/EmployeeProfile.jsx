
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getEmployeeById,
  updateEmployee,
} from "../services/employeeService";

const EmployeeProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    mobile: "",
    department: "",
  });

  const [editProfileImage, setEditProfileImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch Employee Details
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getEmployeeById(id);
        setEmployee(response.data.employee || response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Employee not found"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id]);

  // Open Edit Form
  const handleEditClick = () => {
    setEditForm({
      name: employee.name || "",
      email: employee.email || "",
      mobile: employee.mobile || "",
      department: employee.department || "",
    });

    setEditImagePreview(employee.profileImage || "");
    setEditProfileImage(null);
    setRemoveProfileImage(false);
    setSuccess("");
    setError("");
    setIsEditing(true);
  };

  // Handle Input Changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle Profile Image Change
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setEditProfileImage(file);
      setEditImagePreview(URL.createObjectURL(file));
      setRemoveProfileImage(false);
    }
  };

  // Remove Profile Image
  const handleRemoveImage = () => {
    setEditProfileImage(null);
    setEditImagePreview("");
    setRemoveProfileImage(true);
  };

  // Update Employee Profile
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("name", editForm.name);
      formData.append("email", editForm.email);
      formData.append("mobile", editForm.mobile);
      formData.append("department", editForm.department);

      if (editProfileImage) {
        formData.append("profileImage", editProfileImage);
      } else if (removeProfileImage) {
        formData.append("removeProfileImage", "true");
      }

      const response = await updateEmployee(id, formData);

      setEmployee(response.data.employee);
      setIsEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (error) {
      setError(
        error.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading
  if (loading) {
    return <h3>Loading Employee Profile...</h3>;
  }

  // Error
  if (error && !employee) {
    return (
      <div style={pageStyle}>
        <h3>{error}</h3>
        <button
          style={buttonStyle}
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Employee Not Found
  if (!employee) {
    return <h3>Employee not found</h3>;
  }

  // Main Profile
  return (
    <div style={pageStyle}>
      <div style={profileCardStyle}>
        <h2 style={{ marginBottom: "25px" }}>
          Employee Profile Details
        </h2>

        {success && (
          <p style={{ color: "green", marginBottom: "15px" }}>
            {success}
          </p>
        )}

        {error && (
          <p style={{ color: "red", marginBottom: "15px" }}>
            {error}
          </p>
        )}

        {/* Edit Form */}
        {isEditing && (
          <form onSubmit={handleUpdate} style={formStyle}>
            <h3>Edit Employee Profile</h3>

            <label style={labelStyle}>Name</label>
            <input
              type="text"
              name="name"
              value={editForm.name}
              onChange={handleEditChange}
              required
              style={inputStyle}
            />

            <label style={labelStyle}>Email</label>
            <input
              type="email"
              name="email"
              value={editForm.email}
              onChange={handleEditChange}
              required
              style={inputStyle}
            />

            <label style={labelStyle}>Mobile</label>
            <input
              type="text"
              name="mobile"
              value={editForm.mobile}
              onChange={handleEditChange}
              required
              style={inputStyle}
            />

            <label style={labelStyle}>Department</label>
            <input
              type="text"
              name="department"
              value={editForm.department}
              onChange={handleEditChange}
              required
              style={inputStyle}
            />

            <label style={labelStyle}>Profile Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={inputStyle}
            />

            {editImagePreview && (
              <div style={{ margin: "15px 0" }}>
                <img
                  src={editImagePreview}
                  alt="Profile Preview"
                  style={imageStyle}
                />

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  style={{
                    ...buttonStyle,
                    background: "#dc3545",
                    marginTop: "10px",
                  }}
                >
                  Remove Image
                </button>
              </div>
            )}

            <div style={buttonContainerStyle}>
              <button
                type="submit"
                disabled={saving}
                style={buttonStyle}
              >
                {saving ? "Updating..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                style={{
                  ...buttonStyle,
                  background: "#6c757d",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Employee Details */}
        <div style={{ marginTop: "20px" }}>
          {employee.profileImage ? (
            <img
              src={employee.profileImage}
              alt="Employee Profile"
              style={imageStyle}
            />
          ) : (
            <p>No Profile Image</p>
          )}

          <h3>Name: {employee.name}</h3>
          <p>Email: {employee.email}</p>
          <p>Mobile: {employee.mobile}</p>
          <p>Department: {employee.department}</p>
          <p>Status: {employee.status}</p>

          {/* Profile Buttons */}
          <div style={buttonContainerStyle}>
            <button
              onClick={() => navigate("/dashboard")}
              style={buttonStyle}
            >
              Back to Dashboard
            </button>

            <button
              onClick={handleEditClick}
              style={buttonStyle}
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// CSS Styles
const pageStyle = {
  minHeight: "100vh",
  padding: "30px 15px",
  boxSizing: "border-box",
  background: "#f1f5f9",
};

const profileCardStyle = {
  maxWidth: "700px",
  width: "100%",
  margin: "0 auto",
  padding: "30px",
  boxSizing: "border-box",
  textAlign: "center",
  background: "#ffffff",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
};

const formStyle = {
  maxWidth: "450px",
  width: "100%",
  margin: "20px auto",
  padding: "20px",
  boxSizing: "border-box",
  border: "1px solid #ddd",
  borderRadius: "10px",
  textAlign: "left",
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "600",
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  boxSizing: "border-box",
  border: "1px solid #ccc",
  borderRadius: "5px",
};

const imageStyle = {
  width: "150px",
  height: "150px",
  objectFit: "cover",
  borderRadius: "50%",
  border: "3px solid #ccc",
};

const buttonContainerStyle = {
  display: "flex",
  gap: "10px",
  marginTop: "20px",
  width: "100%",
};

const buttonStyle = {
  flex: 1,
  width: "auto",
  minWidth: 0,
  padding: "12px 10px",
  border: "none",
  borderRadius: "6px",
  background: "#2563eb",
  color: "#ffffff",
  cursor: "pointer",
  fontSize: "14px",
};

export default EmployeeProfile;
