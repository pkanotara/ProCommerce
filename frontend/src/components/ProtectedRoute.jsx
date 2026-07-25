import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Role-based protection & redirection component
const ProtectedRoute = ({ children, roles, publicOnly }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#1E3A8A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // If user is logged in
  if (user) {
    const userRole = (user.role || "user").toLowerCase();

    // If route is public-only (e.g. login/register), redirect logged in user to their role dashboard
    if (publicOnly) {
      if (userRole === "admin") return <Navigate to="/admin-dashboard" replace />;
      if (userRole === "salesperson") return <Navigate to="/sales-dashboard" replace />;
      return <Navigate to="/" replace />;
    }

    // Role Enforcement
    if (roles) {
      const allowed = roles.map((r) => r.toLowerCase());
      if (!allowed.includes(userRole)) {
        if (userRole === "admin") return <Navigate to="/admin-dashboard" replace />;
        if (userRole === "salesperson") return <Navigate to="/sales-dashboard" replace />;
        return <Navigate to="/" replace />;
      }
    }

    // Admins and Sellers are isolated to their management dashboards
    if (userRole === "admin" && (!roles || !roles.map((r) => r.toLowerCase()).includes("admin"))) {
      return <Navigate to="/admin-dashboard" replace />;
    }

    if (userRole === "salesperson" && (!roles || !roles.map((r) => r.toLowerCase()).includes("salesperson"))) {
      return <Navigate to="/sales-dashboard" replace />;
    }

    return children;
  }

  // If user is NOT logged in and route requires authentication
  if (roles && !publicOnly) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
