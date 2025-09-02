import { useEffect, useState } from "react";
import {
  fetchBothStudents,
  approveBothApplication,
  rejectBothApplication,
} from "../api/adminApi";

export default function BothApplications() {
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
      const data = await fetchBothStudents(); // Renamed to match adminApi.js
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching combined applications:", err);
      setError(err.message || "Failed to fetch combined applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveBothApplication(id);
      loadApplications();
    } catch (err) {
      console.error("Error approving combined:", err);
      alert(err.message || "Failed to approve application.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectBothApplication(id);
      loadApplications();
    } catch (err) {
      console.error("Error rejecting combined:", err);
      alert(err.message || "Failed to reject application.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Both Scholarship & Loan Applications
      </h1>

      {loading ? (
        <p>Loading applications...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : applications.length === 0 ? (
        <p>No combined applications found.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Name</th>
              <th className="border p-2">Course</th>
              <th className="border p-2">Requested Amount</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td className="border p-2">{app.name}</td>
                <td className="border p-2">{app.course}</td>
                <td className="border p-2">KES {app.amount}</td>
                <td className="border p-2">{app.status}</td>
                <td className="border p-2 flex gap-2">
                  <button
                    className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                    onClick={() => handleApprove(app.id)}
                  >
                    Approve
                  </button>
                  <button
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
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
