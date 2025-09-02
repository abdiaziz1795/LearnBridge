// src/pages/Dashboard/Dashboard.jsx
import React, { useState } from "react";
import Sidebar from "./sections/Sidebar";
import TopNavbar from "./sections/TopNavbar";
import Footer from "./sections/Footer";
import StudentProfileWizard from "./StudentProfileWizard";

export default function Dashboard() {
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Example function to trigger the success modal
  const handleActionSuccess = (message) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000); // Auto-hide after 3s
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Navbar */}
      <TopNavbar />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar />

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="bg-white rounded-xl shadow p-4 sm:p-6">
            {/* Student Profile Wizard */}
            <StudentProfileWizard onSuccess={handleActionSuccess} />
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer />

      {/* Success Toast/Modal */}
      {showSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-300">
          {successMessage}
        </div>
      )}
    </div>
  );
}
