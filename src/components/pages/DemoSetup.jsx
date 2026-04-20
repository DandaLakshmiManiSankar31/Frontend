import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setData } from '../../utils/local';

const DemoSetup = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Create a mock JWT token for demo purposes
    // This is a fake token that won't work with the real backend
    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiZGVtbyIsInVzZXJfdHlwZSI6IkFETUlOIiwiZW1haWwiOiJkZW1vQGRlbW8uY29tIiwicGhvbmUiOiIxMjM0NTY3ODkwIiwibGFiX25hbWUiOiJEZW1vIExhYiIsInBlcm1pc3Npb25zIjpbIm1vZGlmeS10ZXN0cyIsInZpZXctcmVwb3J0cyIsImFkZC1wYXRpZW50Il19.demo';
    
    // Set the mock token in localStorage
    setData('token', mockToken);
    setData('refresh_token', mockToken);
    
    // Redirect to demo navigation after a short delay
    setTimeout(() => {
      navigate('/demo');
    }, 1000);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md text-center">
        <div className="mb-6">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto"></div>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          🚀 Setting Up Demo Mode
        </h1>
        <p className="text-gray-600 mb-4">
          Creating mock authentication token...
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-sm text-left">
          <p className="text-yellow-800 font-semibold mb-2">⚠️ Demo Mode Notice:</p>
          <ul className="text-yellow-700 text-xs space-y-1">
            <li>• This bypasses real authentication</li>
            <li>• Backend API calls may fail</li>
            <li>• For frontend preview only</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DemoSetup;
