import { useEffect, useState } from "react";
import {
  fetchLoanStudents, // Axios-based API call for loan applications
  approveLoanApplication,
  rejectLoanApplication,
} from "../api/adminApi";

export default function LoanApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoanStudents(); // Uses token-based auth from adminApi.js
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching loan applications:", err);
      setError(err.message || "Failed to load loan applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveLoanApplication(id);
      loadApplications(); // Refresh list after approval
    } catch (err) {
      console.error("Error approving loan:", err);
      setError(err.message || "Failed to approve the loan.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectLoanApplication(id);
      loadApplications(); // Refresh list after rejection
    } catch (err) {
      console.error("Error rejecting loan:", err);
      setError(err.message || "Failed to reject the loan.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Loan Applications</h1>

      {loading ? (
        <p>Loading loan applications...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : applications.length === 0 ? (
        <p>No loan applications found.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Name</th>
              <th className="border p-2">Amount</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td className="border p-2">{app.name}</td>
                <td className="border p-2">{app.amount}</td>
                <td className="border p-2">{app.status}</td>
                <td className="border p-2 flex gap-2">
                  <button
                    className="bg-green-500 text-white px-3 py-1 rounded"
                    onClick={() => handleApprove(app.id)}
                  >
                    Approve
                  </button>
                  <button
                    className="bg-red-500 text-white px-3 py-1 rounded"
                    onClick={() => handleReject(app.id)}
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
}
