import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Requires a logged-in user (any role) to view the wrapped route.
// Redirects back to the login screen otherwise.
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

export default ProtectedRoute;
