// src/pages/Dashboard/forms/EducationForm.jsx
import React, { useState, useEffect } from "react";
import {
  getEducationInfo,
  saveEducationInfo,
  uploadStudentFile
} from "../../../api/studentApi";

const EducationForm = ({ studentId, data = {}, onNext, onPrev }) => {
  const [educations, setEducations] = useState(
    data.educations?.length
      ? data.educations
      : [
          {
            level: "SECONDARY",
            name: "",
            type: "",
            examYear: "",
            indexNo: "",
            resultSlipUrl: ""
          },
          {
            level: "PRIMARY",
            name: "",
            type: "",
            examYear: "",
            indexNo: ""
          }
        ]
  );
  const [activeLevel, setActiveLevel] = useState("SECONDARY");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileUploading, setFileUploading] = useState(false);

  // Fetch saved education data from backend if not passed via props
  useEffect(() => {
    if (!data.educations && studentId) {
      (async () => {
        try {
          setLoading(true);
          const res = await getEducationInfo(studentId);
          if (res?.educations?.length) {
            setEducations(res.educations);
          }
        } catch (err) {
          console.error("Failed to fetch education info:", err);
          setError("Could not load saved education information.");
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [data, studentId]);

  const handleChange = (level, field, value) => {
    setEducations((prev) =>
      prev.map((edu) =>
        edu.level === level ? { ...edu, [field]: value } : edu
      )
    );
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !studentId) return;
    setFileUploading(true);
    setError("");

    try {
      const uploaded = await uploadStudentFile(studentId, file, "result_slip");
      if (uploaded?.fileUrl) {
        handleChange("SECONDARY", "resultSlipUrl", uploaded.fileUrl);
      } else {
        throw new Error("Upload failed. No file URL returned.");
      }
    } catch (err) {
      console.error("File upload failed:", err);
      setError("Failed to upload result slip. Please try again.");
    } finally {
      setFileUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!studentId) {
      setError("Missing student ID. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    // Ensure mandatory result slip for SECONDARY
    const secondary = educations.find((edu) => edu.level === "SECONDARY");
    if (!secondary?.resultSlipUrl) {
      setError("Please upload your secondary result slip before proceeding.");
      setLoading(false);
      return;
    }

    try {
      await saveEducationInfo(studentId, { educations });
      if (onNext) onNext({ educations });
    } catch (err) {
      console.error("Error saving education info:", err);
      setError("Failed to save education information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const schoolTypes = [
    "PUBLIC DAY SCHOOL",
    "PUBLIC BOARDING SCHOOL",
    "PRIVATE DAY SCHOOL",
    "PRIVATE BOARDING SCHOOL",
    "HARAMBEE SCHOOL",
  ];

  const activeEducation =
    educations.find((edu) => edu.level === activeLevel) || {};

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {["SECONDARY", "PRIMARY"].map((level) => (
          <button
            key={level}
            type="button"
            className={`py-4 px-6 font-medium ${
              activeLevel === level
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500"
            }`}
            onClick={() => setActiveLevel(level)}
          >
            {level === "SECONDARY" ? "Secondary Education" : "Primary Education"}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && <p className="text-red-600">{error}</p>}

      {/* Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Institution Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={activeEducation.name || ""}
            onChange={(e) =>
              handleChange(activeLevel, "name", e.target.value)
            }
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            School Type <span className="text-red-500">*</span>
          </label>
          <select
            value={activeEducation.type || ""}
            onChange={(e) =>
              handleChange(activeLevel, "type", e.target.value)
            }
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          >
            <option value="">Select School Type</option>
            {schoolTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Exam Year <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            min="1980"
            max={new Date().getFullYear()}
            value={activeEducation.examYear || ""}
            onChange={(e) =>
              handleChange(activeLevel, "examYear", e.target.value)
            }
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Index Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={activeEducation.indexNo || ""}
            onChange={(e) =>
              handleChange(activeLevel, "indexNo", e.target.value)
            }
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
      </div>

      {/* Secondary Result Slip Upload */}
      {activeLevel === "SECONDARY" && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Secondary Result Slip <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={handleFileUpload}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
          {fileUploading && (
            <p className="text-blue-500 mt-1">Uploading...</p>
          )}
          {activeEducation.resultSlipUrl && (
            <p className="text-green-600 mt-1">
              Uploaded: {activeEducation.resultSlipUrl}
            </p>
          )}
        </div>
      )}

      {/* Buttons */}
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="bg-gray-300 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-400 transition"
        >
          Previous
        </button>
        <button
          type="submit"
          disabled={
            loading ||
            (activeLevel === "SECONDARY" && !activeEducation.resultSlipUrl)
          }
          className={`px-6 py-3 rounded-md transition ${
            loading
              ? "bg-blue-300 text-white cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </form>
  );
};

export default EducationForm;
