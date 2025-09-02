// src/pages/Dashboard/forms/ParentsForm.jsx
import React, { useState, useEffect } from "react";
import { getParentsInfo, saveParentsInfo } from "../../../api/studentApi";

const ParentsForm = ({ studentId, initialData, onSave, onNext, onBack }) => {
  const [formData, setFormData] = useState(
    initialData || {
      maritalStatus: "BOTH_PARENTS_ALIVE",
      father: {
        fullName: "",
        idNumber: "",
        pinNo: "",
        telephone: "",
        employer: "",
        occupation: "",
        address: "",
      },
      mother: {
        fullName: "",
        idNumber: "",
        pinNo: "",
        telephone: "",
        employer: "",
        occupation: "",
        address: "",
      },
    }
  );

  const [activeParent, setActiveParent] = useState("father");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Auto-prefill from backend if not provided
  useEffect(() => {
    if (!initialData && studentId) {
      (async () => {
        try {
          setLoading(true);
          const res = await getParentsInfo(studentId); // now requires studentId
          if (res?.parents) {
            setFormData(res.parents);
          }
        } catch (err) {
          console.error("Failed to fetch parents info:", err);
          setError(
            err.response?.data?.message || "Could not load saved parents info."
          );
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [initialData, studentId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("father_")) {
      setFormData((prev) => ({
        ...prev,
        father: { ...prev.father, [name.replace("father_", "")]: value },
      }));
    } else if (name.startsWith("mother_")) {
      setFormData((prev) => ({
        ...prev,
        mother: { ...prev.mother, [name.replace("mother_", "")]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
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

    try {
      await saveParentsInfo(studentId, formData); // now uses studentId
      if (onSave) onSave(formData);
      if (onNext) onNext();
    } catch (err) {
      console.error("Error saving parents info:", err);
      setError(
        err.response?.data?.message || "Failed to save parents info. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const maritalStatusOptions = [
    { value: "BOTH_PARENTS_ALIVE", label: "Both Parents Alive" },
    { value: "FATHER_ONLY", label: "Father Only" },
    { value: "MOTHER_ONLY", label: "Mother Only" },
    { value: "OTHER", label: "Other" },
  ];

  const renderParentForm = (parentType) => {
    const parent = formData[parentType];
    return (
      <div className={`space-y-4 ${activeParent === parentType ? "" : "hidden"}`}>
        {/* --- existing parent fields remain untouched --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Names <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name={`${parentType}_fullName`}
              value={parent.fullName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ID Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name={`${parentType}_idNumber`}
              value={parent.idNumber}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              KRA PIN No. <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name={`${parentType}_pinNo`}
              value={parent.pinNo}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telephone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name={`${parentType}_telephone`}
              value={parent.telephone}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employer
            </label>
            <input
              type="text"
              name={`${parentType}_employer`}
              value={parent.employer}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Occupation
            </label>
            <input
              type="text"
              name={`${parentType}_occupation`}
              value={parent.occupation}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address <span className="text-red-500">*</span>
          </label>
          <textarea
            name={`${parentType}_address`}
            value={parent.address}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            rows={3}
            required
          />
        </div>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <p className="text-red-600">{error}</p>}

      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">
          Parent's Marital Status (* Mandatory Fields)
        </h3>
        <p className="mb-4">Which type of family do you come from?</p>
        <div className="space-y-2">
          {maritalStatusOptions.map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="maritalStatus"
                value={option.value}
                checked={formData.maritalStatus === option.value}
                onChange={handleChange}
                className="text-blue-600"
                required
              />
              <span className="ml-2">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex border-b border-gray-200">
        <button
          type="button"
          className={`py-4 px-6 font-medium ${
            activeParent === "father"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveParent("father")}
        >
          Father Details
        </button>
        <button
          type="button"
          className={`py-4 px-6 font-medium ${
            activeParent === "mother"
              ? "border-b-2 border-blue-500 text-blue-600"
              : "text-gray-500"
          }`}
          onClick={() => setActiveParent("mother")}
        >
          Mother Details
        </button>
      </div>

      {renderParentForm("father")}
      {renderParentForm("mother")}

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

      {/* --- Saved Data Display (untouched) --- */}
      {initialData && Object.keys(initialData).length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Saved Parents Details</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Full Names
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Telephone
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {initialData.father && initialData.father.fullName && (
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">Father</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.father.fullName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.father.idNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.father.telephone}
                    </td>
                  </tr>
                )}
                {initialData.mother && initialData.mother.fullName && (
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap">Mother</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.mother.fullName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.mother.idNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {initialData.mother.telephone}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </form>
  );
};

export default ParentsForm;
