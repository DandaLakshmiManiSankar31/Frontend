import React from 'react';
import { Link } from 'react-router-dom';

const DemoLanding = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-800 mb-4">
              🏥 Laboratory Management System
            </h1>
            <p className="text-xl text-gray-600">
              Theranize - Complete Lab Management Solution
            </p>
          </div>

          {/* Main Options */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Demo Mode Card */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-blue-200 hover:border-blue-400 transition-all">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🎨</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Demo Mode
                </h2>
                <p className="text-gray-600 mb-6">
                  Browse all frontend pages without authentication
                </p>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">View all 70+ pages</span>
                </div>
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">No login required</span>
                </div>
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">Frontend UI preview</span>
                </div>
                <div className="flex items-start">
                  <span className="text-yellow-500 mr-2">⚠</span>
                  <span className="text-sm text-gray-700">Backend features won't work</span>
                </div>
              </div>

              <Link
                to="/demo-setup"
                className="block w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg text-center transition-colors"
              >
                Enter Demo Mode →
              </Link>
            </div>

            {/* Login Card */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-purple-200 hover:border-purple-400 transition-all">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🔐</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Full Access Login
                </h2>
                <p className="text-gray-600 mb-6">
                  Login with valid credentials for complete access
                </p>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">Full functionality</span>
                </div>
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">Backend integration</span>
                </div>
                <div className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-sm text-gray-700">Real data access</span>
                </div>
                <div className="flex items-start">
                  <span className="text-blue-500 mr-2">ℹ</span>
                  <span className="text-sm text-gray-700">Requires valid credentials</span>
                </div>
              </div>

              <Link
                to="/login"
                className="block w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg text-center transition-colors"
              >
                Go to Login →
              </Link>
            </div>
          </div>

          {/* Features Overview */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              📋 System Features
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-2">👥</div>
                <h4 className="font-semibold text-gray-800 mb-1">Patient Management</h4>
                <p className="text-sm text-gray-600">Registration, booking, and records</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">🧪</div>
                <h4 className="font-semibold text-gray-800 mb-1">Test Management</h4>
                <p className="text-sm text-gray-600">Tests, packages, and results</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">📊</div>
                <h4 className="font-semibold text-gray-800 mb-1">Reports & Analytics</h4>
                <p className="text-sm text-gray-600">Business insights and reports</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">💰</div>
                <h4 className="font-semibold text-gray-800 mb-1">Billing & Payments</h4>
                <p className="text-sm text-gray-600">Invoices and transactions</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">🏢</div>
                <h4 className="font-semibold text-gray-800 mb-1">Lab Network</h4>
                <p className="text-sm text-gray-600">Associated labs and centers</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">👨‍⚕️</div>
                <h4 className="font-semibold text-gray-800 mb-1">Staff Management</h4>
                <p className="text-sm text-gray-600">Doctors, technicians, phlebotomists</p>
              </div>
            </div>
          </div>

          {/* Technical Info */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h4 className="font-semibold text-gray-800 mb-3">🔧 Technical Information</h4>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <span className="font-semibold">Frontend:</span> React + Vite
              </div>
              <div>
                <span className="font-semibold">Backend API:</span> backend.theranize.com
              </div>
              <div>
                <span className="font-semibold">UI Framework:</span> Ant Design + Tailwind CSS
              </div>
              <div>
                <span className="font-semibold">Total Pages:</span> 70+ routes
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoLanding;
