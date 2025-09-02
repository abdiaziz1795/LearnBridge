import React, { useState, useEffect } from "react";
import {
  getResidence,
  saveResidence,
  getCounties,
  getConstituenciesByCounty
} from "../../../api/studentApi"; // Axios-based API functions

const ResidenceForm = ({ onNext, onPrev }) => {
  const [formData, setFormData] = useState({
    county: "",
    constituency: "",
    division: "",
    location: "",
    ward: "",
    subLocation: "",
    village: "",
    nearestPrimarySchool: "",
    houseNumber: "",
    nearestStreet: "",
    postalCode: "",
    town: "",
  });

  const [counties, setCounties] = useState([]);
  const [constituencies, setConstituencies] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch counties and existing residence data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingInitial(true);

        // Fetch counties dynamically
        const countyRes = await getCounties();
        setCounties(countyRes || []);

        // Fetch existing residence info
        const residenceRes = await getResidence();
        if (residenceRes) {
          setFormData(prev => ({ ...prev, ...residenceRes }));

          // Preload constituencies for existing county
          if (residenceRes.county) {
            const constRes = await getConstituenciesByCounty(residenceRes.county);
            setConstituencies(constRes || []);
          }
        }
      } catch (err) {
        console.error("Error fetching initial data:", err);
        setError("Failed to load residence data. Please try again.");
      } finally {
        setLoadingInitial(false);
      }
    };

    fetchData();
  }, []);

  // Fetch constituencies dynamically when county changes
  const handleCountyChange = async (e) => {
    const selectedCounty = e.target.value;
    setFormData(prev => ({
      ...prev,
      county: selectedCounty,
      constituency: ""
    }));

    if (selectedCounty) {
      try {
        const constRes = await getConstituenciesByCounty(selectedCounty);
        setConstituencies(constRes || []);
      } catch (err) {
        console.error("Error fetching constituencies:", err);
        setConstituencies([]);
      }
    } else {
      setConstituencies([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      await saveResidence(formData);
      setSuccessMessage("Residence details saved successfully!");
      if (onNext) onNext(formData);
    } catch (err) {
      console.error("Error saving residence info:", err);
      setError(err.response?.data?.message || "Failed to save residence details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingInitial) {
    return <p className="text-gray-600 text-sm">Loading residence data...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Feedback Messages */}
      {error && <p className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</p>}
      {successMessage && (
        <p className="text-green-600 text-sm bg-green-100 p-2 rounded">{successMessage}</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              County of Birth <span className="text-red-500">*</span>
            </label>
            <select
              name="county"
              value={formData.county}
              onChange={handleCountyChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select County</option>
              {counties.map((county) => (
                <option key={county._id || county.name} value={county.name}>
                  {county.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Constituency <span className="text-red-500">*</span>
            </label>
            <select
              name="constituency"
              value={formData.constituency}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Constituency</option>
              {constituencies.map((constItem) => (
                <option key={constItem._id || constItem.name} value={constItem.name}>
                  {constItem.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Division <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="division"
              value={formData.division}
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
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ward <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="ward"
              value={formData.ward}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sub-Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="subLocation"
              value={formData.subLocation}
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
              Village/Estate <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="village"
              value={formData.village}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nearest Primary School <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nearestPrimarySchool"
              value={formData.nearestPrimarySchool}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>
      </div>

      {/* Second Row - Address Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            House Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="houseNumber"
            value={formData.houseNumber}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nearest Street/Road <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nearestStreet"
            value={formData.nearestStreet}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Postal Code <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="postalCode"
            value={formData.postalCode}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
      </div>

      {/* Third Row */}
      <div className="mt-6">
        <div className="w-full md:w-1/3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Town <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="town"
            value={formData.town}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="bg-gray-500 text-white px-6 py-3 rounded-md hover:bg-gray-600 transition"
        >
          Back
        </button>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save & Continue"}
        </button>
      </div>
    </form>
  );
};

export default ResidenceForm;
