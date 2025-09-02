// PersonalInfoForm.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  getPersonalInfo,
  savePersonalInfo,
} from "../../../api/studentApi";

const PersonalInfoForm = ({ data, onNext }) => {
  const [formData, setFormData] = useState(
    data || {
      firstName: "",
      middleName: "",
      lastName: "",
      kcseNumber: "",
      waitingCardNumber: "",
      birthCertificate: "",
      maritalStatus: "",
      religion: "",
      telephone: "",
      disabilityStatus: "",
      terminalIllness: "",
      gender: "",
    }
  );

  const [passportFile, setPassportFile] = useState(null);
  const [birthCertFile, setBirthCertFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // 🔹 Auto-prefill from backend if available
  useEffect(() => {
    const fetchPersonalInfo = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token"); // Retrieve token for authenticated requests
        const res = await getPersonalInfo(token);
        if (res && Object.keys(res).length > 0) {
          setFormData((prev) => ({ ...prev, ...res }));
        }
      } catch (error) {
        console.error("Error fetching personal info:", error);
        setErrorMessage(error.response?.data?.message || "Failed to fetch personal info.");
      } finally {
        setLoading(false);
      }
    };

    if (!data) {
      fetchPersonalInfo();
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, setter) => {
    setter(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      // ✅ Combine text + files in FormData
      const payload = new FormData();
      Object.keys(formData).forEach((key) => {
        payload.append(key, formData[key]);
      });

      if (passportFile) payload.append("passportPhoto", passportFile);
      if (birthCertFile) payload.append("birthCertificateFile", birthCertFile);

      const token = localStorage.getItem("token");
      await savePersonalInfo(payload, token); // Pass token for authentication

      onNext(formData); // Continue to next step
    } catch (error) {
      console.error("Error saving personal info:", error);
      setErrorMessage(error.response?.data?.message || "Failed to save personal info. Try again.");
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading your information...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Middle Name
            </label>
            <input
              type="text"
              name="middleName"
              value={formData.middleName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>

        {/* Column 2 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              K.C.S.E Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="kcseNumber"
              value={formData.kcseNumber}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Waiting Card Number
            </label>
            <input
              type="text"
              name="waitingCardNumber"
              value={formData.waitingCardNumber}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Birth Certificate <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="birthCertificate"
              value={formData.birthCertificate}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>

        {/* Column 3 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Marital Status <span className="text-red-500">*</span>
            </label>
            <select
              name="maritalStatus"
              value={formData.maritalStatus}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select</option>
              <option value="Single">Single</option>
              <option value="Married">Married</option>
              <option value="Divorced">Divorced</option>
              <option value="Widowed">Widowed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Religion <span className="text-red-500">*</span>
            </label>
            <select
              name="religion"
              value={formData.religion}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select</option>
              <option value="Christian">Christian</option>
              <option value="Muslim">Muslim</option>
              <option value="Hindu">Hindu</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telephone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>
      </div>

      {/* Disability, Gender, Illness */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Are you a person with disability? <span className="text-red-500">*</span>
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="disabilityStatus"
                value="Yes"
                checked={formData.disabilityStatus === "Yes"}
                onChange={handleChange}
                className="text-blue-600"
                required
              />
              <span className="ml-2">Yes</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="disabilityStatus"
                value="No"
                checked={formData.disabilityStatus === "No"}
                onChange={handleChange}
                className="text-blue-600"
              />
              <span className="ml-2">No</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Any terminal medical conditions in family?{" "}
            <span className="text-red-500">*</span>
          </label>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="terminalIllness"
                value="Yes"
                checked={formData.terminalIllness === "Yes"}
                onChange={handleChange}
                className="text-blue-600"
                required
              />
              <span className="ml-2">Yes</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="terminalIllness"
                value="No"
                checked={formData.terminalIllness === "No"}
                onChange={handleChange}
                className="text-blue-600"
              />
              <span className="ml-2">No</span>
            </label>
          </div>
        </div>
      </div>

      {/* File Uploads */}
      <div className="mt-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Passport Photo (JPEG/PNG) <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={(e) => handleFileChange(e, setPassportFile)}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Birth Certificate (PDF) <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => handleFileChange(e, setBirthCertFile)}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
            required
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition"
        >
          Save & Continue
        </button>
      </div>
    </form>
  );
};

export default PersonalInfoForm;
