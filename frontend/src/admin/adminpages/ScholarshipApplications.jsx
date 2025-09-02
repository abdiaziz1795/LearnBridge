import { useEffect, useState } from "react";
import {
  getScholarshipApplications,
  approveScholarshipApplication,
  rejectScholarshipApplication,
} from "../api/adminApi";

export default function ScholarshipApplications() {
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
      const data = await getScholarshipApplications(); // Axios-based call with token
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching scholarship applications:", err);
      setError(err.message || "Unable to load scholarship applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveScholarshipApplication(id); // Authenticated API call
      loadApplications(); // Refresh data after action
    } catch (err) {
      console.error("Error approving scholarship:", err);
      setError(err.message || "Failed to approve scholarship.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectScholarshipApplication(id); // Authenticated API call
      loadApplications(); // Refresh data after action
    } catch (err) {
      console.error("Error rejecting scholarship:", err);
      setError(err.message || "Failed to reject scholarship.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Scholarship Applications</h1>

      {loading ? (
        <p>Loading applications...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : applications.length === 0 ? (
        <p>No scholarship applications found.</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Name</th>
              <th className="border p-2">Course</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td className="border p-2">{app.name}</td>
                <td className="border p-2">{app.course}</td>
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
