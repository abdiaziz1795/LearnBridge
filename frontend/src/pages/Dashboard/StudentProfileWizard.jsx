import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Import your forms
import PersonalInfo from "./forms/PersonalInfo";
import Residence from "./forms/Residence";
import Education from "./forms/Education";
import Institution from "./forms/Institution";
import Parents from "./forms/Parents";
import CompleteProfile from "./forms/CompleteProfile";

const steps = [
  "Personal Info",
  "Residence",
  "Education",
  "Institution",
  "Parents",
  "Complete Profile",
];

export default function StudentProfileWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // ✅ Fetch existing profile from backend to prefill
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const response = await fetch("http://localhost:5000/api/students/profile", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (response.ok) {
          const data = await response.json();
          setFormData(data || {}); // prefill with backend data
        }
      } catch (err) {
        console.error("Error fetching student profile:", err);
        setError("Failed to load saved profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleNext = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = async () => {
    console.log("Final submission:", formData);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5000/api/students/profile", {
        method: "POST", // or PUT if updating existing profile
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to save profile. Please try again.");
      }

      setSuccess(true);
      console.log("Profile saved successfully!");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <PersonalInfo onNext={handleNext} data={formData} />;
      case 1:
        return <Residence onNext={handleNext} onPrev={handlePrev} data={formData} />;
      case 2:
        return <Education onNext={handleNext} onPrev={handlePrev} data={formData} />;
      case 3:
        return <Institution onNext={handleNext} onPrev={handlePrev} data={formData} />;
      case 4:
        return <Parents onNext={handleNext} onPrev={handlePrev} data={formData} />;
      case 5:
        return (
          <CompleteProfile
            onPrev={handlePrev}
            studentData={formData}
            onComplete={handleComplete}
            loading={loading}
            error={error}
            success={success}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Step Indicator */}
      <div className="flex justify-between mb-8">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`flex-1 text-center text-sm font-medium ${
              index === currentStep
                ? "text-blue-600 font-bold"
                : index < currentStep
                ? "text-green-600"
                : "text-gray-400"
            }`}
          >
            {step}
          </div>
        ))}
      </div>

      {/* Show loading or error */}
      {loading && <p className="text-blue-600 text-center">Loading...</p>}
      {error && <p className="text-red-600 text-center">{error}</p>}

      {/* Form Container with Animation */}
      <div className="relative min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute w-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
