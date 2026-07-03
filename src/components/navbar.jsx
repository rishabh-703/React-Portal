import "../styles/Navbar.css";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user } = useAuth();

  return (
    <div className="navbar">

      <div className="navbar-title">
        <h2>Review Hub</h2>
      </div>

      <div className="navbar-right">

        <input
          type="text"
          placeholder="Search..."
        />

        <div className="profile">
          👤 {user?.displayName || "Guest"}
        </div>

      </div>

    </div>
  );
}

export default Navbar;