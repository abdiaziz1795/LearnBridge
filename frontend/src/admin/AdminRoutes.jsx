// src/admin/AdminRoutes.jsx
import { Routes, Route } from "react-router-dom";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import AdminProtectedRoute from "./admincomponents/AdminProtectedRoute";

// Existing pages
import ReceiveAppeals from "./adminpages/ReceiveAppeals";
import ScholarshipTable from "./adminpages/ScholarshipTable";
import LoanTable from "./adminpages/LoanTable";
import BothTable from "./adminpages/BothTable";
import Disbursement from "./adminpages/Disbursement";

// Application review pages
import ScholarshipApplications from "./adminpages/ScholarshipApplications";
import LoanApplications from "./adminpages/LoanApplications";
import BothApplications from "./adminpages/BothApplications";

export default function AdminRoutes() {
  return (
    <Routes>
      {/* Admin Login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <AdminProtectedRoute>
            <Routes>
              {/* Default Admin Dashboard */}
              <Route index element={<AdminDashboard />} />

              {/* Application review routes */}
              <Route path="scholarship" element={<ScholarshipApplications />} />
              <Route path="loan" element={<LoanApplications />} />
              <Route path="both" element={<BothApplications />} />

              {/* Finalized tables after approval */}
              <Route path="students/scholarship" element={<ScholarshipTable />} />
              <Route path="students/loan" element={<LoanTable />} />
              <Route path="students/both" element={<BothTable />} />

              {/* Other admin routes */}
              <Route path="disbursement" element={<Disbursement />} />
              <Route path="appeals" element={<ReceiveAppeals />} />
            </Routes>
          </AdminProtectedRoute>
        }
      />
    </Routes>
  );
}
