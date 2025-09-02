import React, { useEffect, useState } from "react";
import { getAppeals, resolveAppeal } from "../api/adminApi";

const ReceiveAppeals = () => {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAppeals();
  }, []);

  const fetchAppeals = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAppeals(); // Axios-based call with token handled in adminApi.js
      setAppeals(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch appeals:", err);
      setError(err.message || "Unable to load appeals.");
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      await resolveAppeal(id); // Axios-based token-authenticated request
      fetchAppeals(); // Refresh the list after resolving
    } catch (err) {
      console.error("Failed to resolve appeal:", err);
      setError(err.message || "Failed to mark appeal as resolved.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Received Appeals</h2>

      {loading ? (
        <p>Loading appeals...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : appeals.length === 0 ? (
        <p>No appeals received.</p>
      ) : (
        <table className="min-w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Student Name</th>
              <th className="px-4 py-2 border">Appeal Reason</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appeals.map((appeal) => (
              <tr key={appeal.id}>
                <td className="px-4 py-2 border">{appeal.name}</td>
                <td className="px-4 py-2 border">{appeal.reason}</td>
                <td className="px-4 py-2 border">{appeal.status}</td>
                <td className="px-4 py-2 border">
                  <button
                    onClick={() => handleResolve(appeal.id)}
                    className="px-2 py-1 bg-blue-500 text-white rounded"
                  >
                    Mark as Resolved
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

export default ReceiveAppeals;
