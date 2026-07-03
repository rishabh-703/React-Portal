import { FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Sidebar.css";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isAdmin = user?.role === "admin";
  const roleBadge = isAdmin ? "PM / PO" : "Developer";

  return (
    <div className="sidebar">
      <div>
        <div className="logo-section">
          <h2>Experience Intelligence</h2>
          <p>AI-Powered Storefront Optimization</p>
        </div>

        <nav>
          <Link to={isAdmin ? "/admin" : "/developer"}>Dashboard</Link>
          {isAdmin && <Link to="/developer">Dev View Preview</Link>}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <FaUserCircle size={25} />
          <div>
            <h4>{user?.displayName || "Guest"}</h4>
            <p>{roleBadge}</p>
          </div>
        </div>

        <button className="logout" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout →
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
