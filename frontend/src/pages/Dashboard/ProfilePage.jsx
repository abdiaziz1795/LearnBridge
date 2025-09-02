import React, { useState, useEffect } from 'react';
import {
  getStudentData, // Or replace with getProfile() if you add it later
  savePersonalInfo, // Or a dedicated updateProfile() if created
} from '../../api/studentApi';

const ProfilePage = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    regNumber: '',
    course: ''
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');
        setMessage('');

        // Assuming studentId is derived from auth token or user context
        const studentId = localStorage.getItem('studentId');
        const response = await getStudentData(studentId); 

        setProfile({
          name: response.name || '',
          email: response.email || '',
          phone: response.phone || '',
          regNumber: response.regNumber || '',
          course: response.course || ''
        });
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setError('');
      setMessage('');

      const studentId = localStorage.getItem('studentId');
      await savePersonalInfo(studentId, profile);

      setMessage('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile. Please try again.');
    }
  };

  if (loading) return <div className="text-center p-6">Loading profile...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Your Profile</h2>
      {message && <div className="mb-4 text-green-600">{message}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      <div className="space-y-4">
        {['name', 'email', 'phone', 'regNumber', 'course'].map((field) => (
          <div key={field}>
            <label className="block text-gray-700 font-medium capitalize">{field}</label>
            <input
              type={field === 'email' ? 'email' : 'text'}
              name={field}
              value={profile[field]}
              onChange={handleChange}
              disabled={!editing}
              className="w-full border rounded px-3 py-2"
            />
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-6">
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Edit Profile
          </button>
        ) : (
          <>
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
