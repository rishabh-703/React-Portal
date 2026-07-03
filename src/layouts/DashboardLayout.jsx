import Sidebar from "../components/Sidebar";
import Navbar from "../components/navbar";
import "../styles/Dashboard.css";

function DashboardLayout({ children }) {
  return (
    <div className="dashboard">
      <Sidebar />

      <div className="content">
        <Navbar />

        <div style={{ marginTop: "30px" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;