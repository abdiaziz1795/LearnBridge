import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function InfoPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <main className="flex-grow p-6">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-md">
          <h1 className="text-3xl font-bold text-blue-800 mb-6 text-center">
            Welcome to LearnBridge
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-700 mb-6">
              LearnBridge provides <strong>interest-free loans</strong> and <strong>merit-based scholarships</strong> 
              to help Kenyan university students achieve their academic dreams.
            </p>
            
            <h2 className="text-xl font-semibold text-blue-700 mt-8 mb-4">
              Our Funding Options
            </h2>
            
            <div className="overflow-x-auto mb-8">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scholarship</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan (0% interest)</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">A</td>
                    <td className="px-6 py-4 whitespace-nowrap">100%</td>
                    <td className="px-6 py-4 whitespace-nowrap">0%</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">B+</td>
                    <td className="px-6 py-4 whitespace-nowrap">80%</td>
                    <td className="px-6 py-4 whitespace-nowrap">20%</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">C+</td>
                    <td className="px-6 py-4 whitespace-nowrap">50%</td>
                    <td className="px-6 py-4 whitespace-nowrap">50%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-800">Key Benefits</h3>
                <ul className="mt-2 list-disc pl-5 text-gray-700">
                  <li>No loan interest or hidden fees</li>
                  <li>Flexible repayment starts after graduation</li>
                  <li>Scholarships never require repayment</li>
                </ul>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-800">How It Works</h3>
                <ol className="mt-2 list-decimal pl-5 text-gray-700">
                  <li>Complete your profile (takes 15-20 mins)</li>
                  <li>Select funding preference (scholarship/loan/both)</li>
                  <li>Get approval within 7 working days</li>
                </ol>
              </div>
            </div>
            
            <div className="mt-10 text-center">
              <button 
                onClick={() => navigate('/dashboard')}
                className="bg-blue-600 text-white px-8 py-3 rounded-md hover:bg-blue-700 transition text-lg font-medium"
              >
                Proceed to Your Profile
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}