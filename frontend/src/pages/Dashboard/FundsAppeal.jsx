import React, { useState } from "react";
import {
  uploadStudentFile,
  saveGuarantors,
  savePaymentDetails,
  submitLoanApplication
} from "../../api/studentApi"; // Uses your centralized API file

const FundsAppeal = () => {
  const [activeTab, setActiveTab] = useState("appeal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    regNumber: "",
    course: "",
    year: "",
    reason: "",
    amount: "",
    supportingDoc: null,
    guarantors: [
      { name: "", phone: "", relationship: "", idNumber: "" },
      { name: "", phone: "", relationship: "", idNumber: "" }
    ],
    payment: { accountName: "", accountNumber: "", bank: "" }
  });

  const studentId = localStorage.getItem("studentId");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, supportingDoc: e.target.files[0] }));
  };

  const handleGuarantorChange = (index, e) => {
    const { name, value } = e.target;
    const updatedGuarantors = [...formData.guarantors];
    updatedGuarantors[index][name] = value;
    setFormData((prev) => ({ ...prev, guarantors: updatedGuarantors }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      payment: { ...prev.payment, [name]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // 1. Upload supporting document if provided
      if (formData.supportingDoc) {
        await uploadStudentFile(studentId, formData.supportingDoc, "funds-appeal-doc");
      }

      // 2. Save guarantors
      await saveGuarantors(studentId, formData.guarantors);

      // 3. Save payment details
      await savePaymentDetails(studentId, formData.payment);

      // 4. Submit final appeal (loan application)
      await submitLoanApplication(studentId);

      setSuccess("Funds appeal submitted successfully!");
    } catch (err) {
      console.error("Funds appeal submission failed:", err);
      setError("Failed to submit appeal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 shadow rounded">
      <h2 className="text-2xl font-bold mb-4">Student Funds Appeal</h2>

      {/* Tabs */}
      <div className="flex border-b mb-4">
        {["appeal", "guarantors", "payment"].map((tab) => (
          <button
            key={tab}
            className={`px-4 py-2 ${
              activeTab === tab ? "border-b-2 border-blue-500" : ""
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {success && <p className="text-green-600 mb-4">{success}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {activeTab === "appeal" && (
          <>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
              required
            />
            <input
              type="text"
              name="regNumber"
              placeholder="Registration Number"
              value={formData.regNumber}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
              required
            />
            <input
              type="text"
              name="course"
              placeholder="Course"
              value={formData.course}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
              required
            />
            <input
              type="text"
              name="year"
              placeholder="Year of Study"
              value={formData.year}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
            />
            <textarea
              name="reason"
              placeholder="Reason for Appeal"
              value={formData.reason}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
              rows="4"
              required
            />
            <input
              type="number"
              name="amount"
              placeholder="Amount Requested"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
              required
            />
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full border p-2 rounded"
            />
          </>
        )}

        {activeTab === "guarantors" &&
          formData.guarantors.map((g, index) => (
            <div key={index} className="border p-4 rounded mb-4">
              <h3 className="font-bold">Guarantor {index + 1}</h3>
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={g.name}
                onChange={(e) => handleGuarantorChange(index, e)}
                className="w-full border p-2 rounded mb-2"
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone"
                value={g.phone}
                onChange={(e) => handleGuarantorChange(index, e)}
                className="w-full border p-2 rounded mb-2"
              />
              <input
                type="text"
                name="relationship"
                placeholder="Relationship"
                value={g.relationship}
                onChange={(e) => handleGuarantorChange(index, e)}
                className="w-full border p-2 rounded mb-2"
              />
              <input
                type="text"
                name="idNumber"
                placeholder="ID Number"
                value={g.idNumber}
                onChange={(e) => handleGuarantorChange(index, e)}
                className="w-full border p-2 rounded"
              />
            </div>
          ))}

        {activeTab === "payment" && (
          <>
            <input
              type="text"
              name="accountName"
              placeholder="Account Name"
              value={formData.payment.accountName}
              onChange={handlePaymentChange}
              className="w-full border p-2 rounded"
            />
            <input
              type="text"
              name="accountNumber"
              placeholder="Account Number"
              value={formData.payment.accountNumber}
              onChange={handlePaymentChange}
              className="w-full border p-2 rounded"
            />
            <input
              type="text"
              name="bank"
              placeholder="Bank Name / Mobile Money Provider"
              value={formData.payment.bank}
              onChange={handlePaymentChange}
              className="w-full border p-2 rounded"
            />
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 rounded text-white transition ${
            loading
              ? "bg-blue-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Submitting..." : "Submit Appeal"}
        </button>
      </form>
    </div>
  );
};

export default FundsAppeal;
