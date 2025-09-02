// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Auth pages
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import ResetPassword from "./pages/auth/ResetPassword";

// Student pages
import InfoPage from "./pages/InfoPage";
import Dashboard from "./pages/Dashboard/Dashboard";
import FinancialLiteracyQuiz from "./pages/FinancialLiteracyQuiz";
import LoanApplication from "./pages/Dashboard/LoanApplication";
import DisbursementProgress from "./pages/Dashboard/DisbursementProgress";
import FundsAppeal from "./pages/Dashboard/FundsAppeal";
import ProfilePage from "./pages/Dashboard/ProfilePage";

// Admin pages
import AdminLogin from "./admin/AdminLogin";
import AdminRoutes from "./admin/AdminRoutes";
import AdminDashboard from "./admin/AdminDashboard";
import ScholarshipApplications from "./admin/adminpages/ScholarshipApplications";
import LoanApplications from "./admin/adminpages/LoanApplications";
import BothApplications from "./admin/adminpages/BothApplications";
import Disbursement from "./admin/adminpages/Disbursement";
import ReceiveAppeals from "./admin/adminpages/ReceiveAppeals";

// Admin components
import AdminProtectedRoute from "./admin/admincomponents/AdminProtectedRoute";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Default route → Registration */}
        <Route path="/" element={<Navigate to="/register" />} />

        {/* Authentication routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Student routes */}
        <Route path="/info" element={<InfoPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz" element={<FinancialLiteracyQuiz />} />
        <Route path="/loan-application" element={<LoanApplication />} />
        <Route path="/disbursement-progress" element={<DisbursementProgress />} />
        <Route path="/funds-appeal" element={<FundsAppeal />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/*"
          element={
            <AdminProtectedRoute>
              <AdminRoutes>
                <Route index element={<AdminDashboard />} />
                <Route path="scholarship" element={<ScholarshipApplications />} />
                <Route path="loan" element={<LoanApplications />} />
                <Route path="both" element={<BothApplications />} />
                <Route path="disbursement" element={<Disbursement />} />
                <Route path="appeals" element={<ReceiveAppeals />} />
              </AdminRoutes>
            </AdminProtectedRoute>
          }
        />

        {/* Catch-all → Redirect to login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}
