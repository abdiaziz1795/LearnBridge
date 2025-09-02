import React, { useEffect, useState } from "react";
import axios from "axios";

const DisbursementProgress = () => {
  const [progress, setProgress] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDisbursementData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Retrieve auth token
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication token missing. Please log in again.");
      }

      // Fetch student's disbursement data
      const response = await axios.get("/api/student/disbursement", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setProgress(response.data?.status || "Processing");
      setPayments(response.data?.payments || []);
    } catch (err) {
      console.error("Failed to fetch disbursement data:", err);
      setError(err.response?.data?.message || err.message || "Failed to load disbursement details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisbursementData();
  }, []);

  const getStepClass = (step) => {
    const order = ["Application Submitted", "Approved", "Processing", "Disbursed"];
    const currentIndex = order.indexOf(progress);
    return order.indexOf(step) <= currentIndex
      ? "bg-green-500 text-white"
      : "bg-gray-300 text-gray-600";
  };

  const handleDownloadStatement = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication token missing.");
      }

      const response = await axios.get("/api/student/disbursement/statement", {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob" // to handle file download
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "disbursement_statement.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Failed to download statement.");
      console.error(err);
    }
  };

  if (loading) {
    return <p className="text-center py-6">Loading disbursement details...</p>;
  }

  if (error) {
    return <p className="text-center py-6 text-red-600">{error}</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow rounded-2xl">
      <h2 className="text-2xl font-bold mb-6">Disbursement Progress</h2>

      {/* Progress Tracker */}
      <div className="flex justify-between mb-8">
        {["Application Submitted", "Approved", "Processing", "Disbursed"].map((step) => (
          <div key={step} className="flex flex-col items-center w-1/4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStepClass(step)}`}>
              ✓
            </div>
            <p className="text-sm mt-2 text-center">{step}</p>
          </div>
        ))}
      </div>

      {/* Payment History Table */}
      <h3 className="text-xl font-semibold mb-4">Payment History</h3>
      {payments.length > 0 ? (
        <table className="w-full border border-gray-300 rounded-xl overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 border-b">Date</th>
              <th className="py-2 px-4 border-b">Amount</th>
              <th className="py-2 px-4 border-b">Method</th>
              <th className="py-2 px-4 border-b">Status</th>
              <th className="py-2 px-4 border-b">Reference</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p, index) => (
              <tr key={index} className="text-center">
                <td className="py-2 px-4 border-b">{p.date}</td>
                <td className="py-2 px-4 border-b">KES {p.amount}</td>
                <td className="py-2 px-4 border-b">{p.method}</td>
                <td className="py-2 px-4 border-b">{p.status}</td>
                <td className="py-2 px-4 border-b">{p.ref}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-center text-gray-600">No disbursement payments recorded yet.</p>
      )}

      {/* Download Button */}
      <div className="mt-6 text-right">
        <button
          onClick={handleDownloadStatement}
          className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700"
        >
          Download Statement (PDF)
        </button>
      </div>
    </div>
  );
};

export default DisbursementProgress;
