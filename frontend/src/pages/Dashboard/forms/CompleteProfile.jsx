import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getProfileCompletion,
  saveCompleteProfile,
  sendScholarshipEmail,
} from '../../../api/studentApi'; // ✅ Uses studentApi.js with token auth

const CompleteProfile = ({ studentData: propStudentData, onComplete }) => {
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState(propStudentData || {});
  const [fundingOption, setFundingOption] = useState('BOTH');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch profile completion details from backend
  useEffect(() => {
    const fetchProfileCompletion = async () => {
      try {
        const data = await getProfileCompletion(); // ✅ Uses studentApi
        if (data) {
          setFundingOption(data.fundingOption || 'BOTH');
          setConsentAgreed(data.consentAgreed || false);

          // Populate student data if not provided via props
          if (!propStudentData || Object.keys(propStudentData).length === 0) {
            setStudentData(data.studentData || {});
          }
        }
      } catch (err) {
        console.error('Error fetching complete profile:', err);
        setError('Failed to load profile completion data.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileCompletion();
  }, [propStudentData]);

  // Calculate profile completion progress
  useEffect(() => {
    const sections = ['personalInfo', 'residence', 'education', 'institution', 'parents'];
    const completed = sections.filter(section =>
      studentData[section] &&
      (Array.isArray(studentData[section])
        ? studentData[section].length > 0
        : Object.keys(studentData[section]).length > 0)
    ).length;

    setProgress(Math.round((completed / sections.length) * 100));
  }, [studentData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const submissionData = {
        ...studentData,
        fundingOption,
        consentAgreed,
        submissionDate: new Date().toISOString(),
      };

      // Save completed profile to backend
      await saveCompleteProfile(submissionData); // ✅ Uses studentApi

      // If only scholarship, trigger email notification
      if (fundingOption === 'SCHOLARSHIP') {
        try {
          await sendScholarshipEmail({
            studentId: studentData._id,
            email: studentData.email,
          });
        } catch (emailErr) {
          console.error('Failed to send scholarship confirmation email:', emailErr);
        }

        navigate('/dashboard', { state: { scholarshipConfirmed: true } });
      } else {
        // For BOTH or LOAN, proceed to quiz
        navigate('/quiz');
      }

      if (onComplete) onComplete(submissionData);
    } catch (err) {
      console.error('Error submitting application:', err);
      setError('Failed to submit application. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500">Loading profile completion data...</p>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-md">
          {error}
        </div>
      )}

      {/* --- Existing UI remains intact --- */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-blue-800 mb-4">
          Profile Complete! Well Done!
        </h2>
        <p className="text-gray-700 mb-6">
          Great job finishing your profile! To support your education, you'll receive:
        </p>
        <ul className="list-disc pl-5 space-y-2 mb-6">
          <li>A partial scholarship from the University Fund</li>
          <li>A LearnBridge interest-free loan to help cover tuition fees</li>
        </ul>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">
          LearnBridge Student Loan and/or Scholarship Request
        </h3>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Funding Option <span className="text-red-500">*</span>
          </label>
          <select
            value={fundingOption}
            onChange={(e) => setFundingOption(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="BOTH">Both Scholarship & Interest-Free Loan (Recommended)</option>
            <option value="SCHOLARSHIP">University Fund Scholarship Only</option>
            <option value="LOAN">LearnBridge Interest-Free Loan Only</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-4">Application Consent</h3>
        <div className="flex items-center mb-6">
          <input
            type="checkbox"
            id="consent"
            checked={consentAgreed}
            onChange={(e) => setConsentAgreed(e.target.checked)}
            className="h-4 w-4 text-blue-600 rounded"
            required
          />
          <label htmlFor="consent" className="ml-2 block text-sm text-gray-700">
            I agree to the collection and processing of my personal data
            <span className="text-red-500">*</span>
          </label>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-500 w-1/2">
          Your profile is {progress}% complete
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!consentAgreed || isSubmitting}
          className={`px-6 py-3 rounded-md text-white ${
            !consentAgreed || isSubmitting ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
          } transition`}
        >
          {isSubmitting
            ? 'Submitting...'
            : fundingOption === 'SCHOLARSHIP'
            ? 'Confirm Scholarship-Only Application'
            : 'SUBMIT APPLICATION'}
        </button>
      </div>
    </div>
  );
};

export default CompleteProfile;
