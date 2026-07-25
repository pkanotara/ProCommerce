import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import ManageProducts from "./pages/ManageProducts";
import Dashboard from "./pages/Dashboard";
import UserDashboard from "./pages/UserDashboard";
import SalesDashboard from "./pages/SalesDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />
      <Routes>
        <Route path="/" element={<Products />} />
        <Route
          path="/login"
          element={
            <ProtectedRoute publicOnly={true}>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute publicOnly={true}>
              <Register />
            </ProtectedRoute>
          }
        />

        {/* Central Role-Based Dashboard Switcher */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Profile & Addresses Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/addresses"
          element={
            <ProtectedRoute>
              <Addresses />
            </ProtectedRoute>
          }
        />

        {/* Buyer uses home page (/) — no dedicated /user-dashboard */}
        <Route
          path="/sales-dashboard"
          element={
            <ProtectedRoute roles={["salesperson"]}>
              <SalesDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Standard User Pages */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* Management Routes */}
        <Route
          path="/manage-products"
          element={
            <ProtectedRoute roles={["admin", "salesperson"]}>
              <ManageProducts />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
