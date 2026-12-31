
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>EMS</h2>
        <p>Employee Management</p>
      </div>

      <nav className="sidebar-menu">
        <p className="sidebar-heading">MAIN MENU</p>

        <NavLink to="/admin-dashboard" className="sidebar-link">
          <span>▦</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/admin-dashboard#employees"
          className="sidebar-link"
        >
          <span>♙</span>
          Employees
        </NavLink>

        <NavLink to="/attendance" className="sidebar-link">
          <span>▣</span>
          Attendance
        </NavLink>

        <p className="sidebar-heading">ACCOUNT</p>

        <button
          type="button"
          className="sidebar-link logout-link"
          onClick={handleLogout}
        >
          <span>⇥</span>
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
