import React, { useEffect, useState } from "react";
import {
  fetchBothStudents, // Standardized to match your adminApi.js
  approveBothApplication,
  rejectBothApplication,
} from "../api/adminApi";

const BothTable = () => {
  const [bothApplicants, setBothApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBothApplicants();
  }, []);

  const fetchBothApplicants = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBothStudents(); // Updated function name for consistency
      setBothApplicants(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch both applicants:", err);
      setError(err.message || "Failed to fetch both applicants.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveBothApplication(id);
      fetchBothApplicants();
    } catch (err) {
      console.error("Failed to approve both applicant:", err);
      alert(err.message || "Approval failed.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectBothApplication(id);
      fetchBothApplicants();
    } catch (err) {
      console.error("Failed to reject both applicant:", err);
      alert(err.message || "Rejection failed.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">
        Loan + Scholarship Applications
      </h2>

      {loading ? (
        <p>Loading applications...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : bothApplicants.length === 0 ? (
        <p>No combined applications found.</p>
      ) : (
        <table className="min-w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Details</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bothApplicants.map((app) => (
              <tr key={app.id}>
                <td className="px-4 py-2 border">{app.name}</td>
                <td className="px-4 py-2 border">{app.details}</td>
                <td className="px-4 py-2 border">{app.status}</td>
                <td className="px-4 py-2 border">
                  <button
                    onClick={() => handleApprove(app.id)}
                    className="px-2 py-1 bg-green-500 text-white rounded mr-2 hover:bg-green-600"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(app.id)}
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BothTable;
