// src/pages/Dashboard/forms/InstitutionForm.jsx
import React, { useState, useEffect } from "react";
import {
  getInstitutionInfo,
  saveInstitutionInfo
} from "../../../api/studentApi"; // Already Axios-based

const InstitutionForm = ({ studentId, initialData, onSave, onNext, onBack }) => {
  const [formData, setFormData] = useState(
    initialData || {
      level: "DEGREE",
      name: "",
      course: "",
      admissionNumber: "",
      admissionYear: "",
      institutionType: "UNIVERSITY",
      campus: "",
      modeOfStudy: "REGULAR",
      academicYear: "",
      semester: "",
      expectedCompletion: "",
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Prefill from backend if no initial data provided
  useEffect(() => {
    if (!initialData && studentId) {
      (async () => {
        try {
          setLoading(true);
          const res = await getInstitutionInfo(studentId); // Pass studentId for token-secured fetch
          if (res?.institution) {
            setFormData(res.institution);
          }
        } catch (err) {
          console.error("Failed to fetch institution info:", err);
          setError(
            err.response?.data?.message || "Could not load saved institution info."
          );
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [initialData, studentId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!studentId) {
      setError("Missing student ID. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // ✅ Save to backend with token and studentId
      await saveInstitutionInfo(studentId, formData);
      if (onSave) onSave(formData);
      if (onNext) onNext();
    } catch (err) {
      console.error("Error saving institution info:", err);
      setError(
        err.response?.data?.message || "Failed to save institution info. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* --- existing form fields remain untouched --- */}

      {error && <p className="text-red-600">{error}</p>}

      <div className="mt-8 flex justify-between">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="bg-gray-500 text-white px-6 py-3 rounded-md hover:bg-gray-600 transition"
          >
            Back
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`px-6 py-3 rounded-md transition ${
            loading
              ? "bg-blue-300 text-white cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading ? "Saving..." : "Save & Continue"}
        </button>
      </div>

      {/* --- saved data display remains untouched --- */}
    </form>
  );
};

export default InstitutionForm;
