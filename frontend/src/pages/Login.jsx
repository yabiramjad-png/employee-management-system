
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginEmployee } from "../services/employeeService";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await loginEmployee({ email, password });

      const token = response.data.token;

      if (!token) {
        setError("Login successful, but token was not received.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("role", response.data.employee.role);
      localStorage.setItem("employeeId", response.data.employee._id);

     navigate(
  response.data.employee.role === "admin"
    ? "/admin-dashboard"
    : "/employee-dashboard"
);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h2>Employee Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;
