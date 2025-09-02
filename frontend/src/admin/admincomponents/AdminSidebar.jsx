import { NavLink } from "react-router-dom";

const AdminSidebar = () => {
  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-5">
      <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>
      <nav className="flex flex-col space-y-4">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/dashboard/appeals"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Student Appeals
        </NavLink>

        {/* New Application Review Section */}
        <h3 className="mt-4 mb-2 text-gray-400 text-sm uppercase">Applications</h3>
        <NavLink
          to="/admin/dashboard/applications/scholarship"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Scholarship Applications
        </NavLink>
        <NavLink
          to="/admin/dashboard/applications/loan"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Loan Applications
        </NavLink>
        <NavLink
          to="/admin/dashboard/applications/both"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Both Applications
        </NavLink>

        {/* Finalized student tables */}
        <h3 className="mt-4 mb-2 text-gray-400 text-sm uppercase">Approved Students</h3>
        <NavLink
          to="/admin/dashboard/students/scholarship"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Scholarship Students
        </NavLink>
        <NavLink
          to="/admin/dashboard/students/loan"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Loan Students
        </NavLink>
        <NavLink
          to="/admin/dashboard/students/both"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Both Students
        </NavLink>

        <NavLink
          to="/admin/dashboard/disbursement"
          className={({ isActive }) =>
            `p-2 rounded hover:bg-gray-700 ${isActive ? "bg-gray-700" : ""}`
          }
        >
          Disbursement
        </NavLink>
      </nav>
    </div>
  );
};

export default AdminSidebar;
