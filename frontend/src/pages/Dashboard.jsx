import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const role = (user.role || "user").toLowerCase();

  if (role === "admin") {
    return <Navigate to="/admin-dashboard" replace />;
  }

  if (role === "salesperson") {
    return <Navigate to="/sales-dashboard" replace />;
  }

  return <Navigate to="/" replace />;
};

export default Dashboard;
