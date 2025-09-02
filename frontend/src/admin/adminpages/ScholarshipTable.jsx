import React, { useEffect, useState } from "react";
import {
  getAllScholarships,
  approveScholarship,
  rejectScholarship,
} from "../api/adminApi";

const ScholarshipTable = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchScholarships();
  }, []);

  const fetchScholarships = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllScholarships(); // Axios-based call with token support
      setScholarships(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch scholarships:", err);
      setError(err.message || "Unable to load scholarships.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveScholarship(id); // Token-based authenticated request
      fetchScholarships(); // Refresh after action
    } catch (err) {
      console.error("Failed to approve scholarship:", err);
      setError(err.message || "Approval failed.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectScholarship(id); // Token-based authenticated request
      fetchScholarships(); // Refresh after action
    } catch (err) {
      console.error("Failed to reject scholarship:", err);
      setError(err.message || "Rejection failed.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Scholarship Applications</h2>

      {loading ? (
        <p>Loading scholarships...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : scholarships.length === 0 ? (
        <p>No scholarship applications found.</p>
      ) : (
        <table className="min-w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Course</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {scholarships.map((sch) => (
              <tr key={sch.id}>
                <td className="px-4 py-2 border">{sch.name}</td>
                <td className="px-4 py-2 border">{sch.course}</td>
                <td className="px-4 py-2 border">{sch.status}</td>
                <td className="px-4 py-2 border">
                  <button
                    onClick={() => handleApprove(sch.id)}
                    className="px-2 py-1 bg-green-500 text-white rounded mr-2"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(sch.id)}
                    className="px-2 py-1 bg-red-500 text-white rounded"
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

export default ScholarshipTable;
