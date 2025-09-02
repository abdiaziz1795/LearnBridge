// src/admin/AdminDashboard.jsx
import { Outlet } from "react-router-dom";
import AdminSidebar from "./admincomponents/AdminSidebar";

export default function AdminDashboard() {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 p-6 bg-gray-50">
        <Outlet />
      </div>
    </div>
  );
}
