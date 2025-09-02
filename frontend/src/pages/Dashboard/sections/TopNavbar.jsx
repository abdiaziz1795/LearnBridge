import React from 'react';
import PropTypes from 'prop-types';

const TopNavbar = ({ studentName, activeTab, onTabChange, progress }) => {
  const tabs = [
    { id: 'personal-info', label: 'Personal Info' },
    { id: 'residence', label: 'Residence' },
    { id: 'education', label: 'Education' },
    { id: 'institution', label: 'Institution' },
    { id: 'parents', label: 'Parents' },
    { id: 'complete-profile', label: 'Complete Profile' }
  ];

  // Helper to decide when a tab is complete
  const getMinProgressForTab = (tabId) => {
    const tabOrder = tabs.map(t => t.id);
    const index = tabOrder.indexOf(tabId);
    return Math.floor((index / (tabOrder.length - 1)) * 100);
  };

  return (
    <header className="bg-white shadow-sm">
      {/* Welcome Bar */}
      <div className="px-6 py-4 border-b">
        <h1 className="text-xl font-semibold text-gray-900">
          Welcome back, <span className="text-blue-600">{studentName || 'Student'}</span>
        </h1>
      </div>

      {/* Progress percentage bar */}
      <div className="bg-white px-6 py-4 border-b">
        <div className="flex items-center mb-4">
          <span className="mr-2 text-sm font-medium">
            Your Profile is ↑{progress}% complete!
          </span>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Progress Tabs */}
        <div className="flex justify-between overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`relative px-2 py-1 text-xs sm:text-sm ${
                activeTab === tab.id
                  ? 'text-blue-600 font-semibold border-b-2 border-blue-500'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {/* Completion indicator */}
              {progress >= getMinProgressForTab(tab.id) && (
                <span className="absolute -top-1 -right-2 text-green-500">✓</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

TopNavbar.propTypes = {
  studentName: PropTypes.string,
  activeTab: PropTypes.string.isRequired,
  onTabChange: PropTypes.func.isRequired,
  progress: PropTypes.number.isRequired
};

export default TopNavbar;
