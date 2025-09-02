import React, { useEffect, useState } from "react";
import {
  getAllLoans,        // Axios-based API call
  approveLoan,
  rejectLoan
} from "../api/adminApi";

const LoanTable = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllLoans(); // Uses token-based Axios in adminApi.js
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch loans:", err);
      setError(err.message || "Failed to load loan applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveLoan(id);
      fetchLoans(); // Refresh after approving
    } catch (err) {
      console.error("Failed to approve loan:", err);
      setError(err.message || "Failed to approve loan.");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectLoan(id);
      fetchLoans(); // Refresh after rejecting
    } catch (err) {
      console.error("Failed to reject loan:", err);
      setError(err.message || "Failed to reject loan.");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Loan Applications</h2>

      {loading ? (
        <p>Loading loan applications...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : loans.length === 0 ? (
        <p>No loan applications found.</p>
      ) : (
        <table className="min-w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Amount</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id}>
                <td className="px-4 py-2 border">{loan.name}</td>
                <td className="px-4 py-2 border">{loan.amount}</td>
                <td className="px-4 py-2 border">{loan.status}</td>
                <td className="px-4 py-2 border">
                  <button
                    onClick={() => handleApprove(loan.id)}
                    className="px-2 py-1 bg-green-500 text-white rounded mr-2"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(loan.id)}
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

export default LoanTable;
