import React, { useEffect, useState } from "react";
import { fetchDisbursementProgress } from "../api/adminApi"; // Updated to match your adminApi.js naming

const Disbursement = () => {
  const [disbursements, setDisbursements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDisbursements();
  }, []);

  const loadDisbursements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDisbursementProgress(); // Axios-based API call
      setDisbursements(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch disbursements:", err);
      setError(err.message || "Unable to load disbursements.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Disbursement Records</h2>

      {loading ? (
        <p>Loading disbursement records...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : disbursements.length === 0 ? (
        <p>No disbursement records found.</p>
      ) : (
        <table className="min-w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Student Name</th>
              <th className="px-4 py-2 border">Amount</th>
              <th className="px-4 py-2 border">Type</th>
              <th className="px-4 py-2 border">Date</th>
            </tr>
          </thead>
          <tbody>
            {disbursements.map((dis) => (
              <tr key={dis.id}>
                <td className="px-4 py-2 border">{dis.name}</td>
                <td className="px-4 py-2 border">{dis.amount}</td>
                <td className="px-4 py-2 border">{dis.type}</td>
                <td className="px-4 py-2 border">{dis.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Disbursement;
