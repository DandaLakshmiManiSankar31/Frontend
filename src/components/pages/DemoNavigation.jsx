import React from 'react';
import { Link } from 'react-router-dom';

const DemoNavigation = () => {
  const routes = [
    { path: '/', name: 'Home / Dashboard' },
    { path: '/tests', name: 'Tests' },
    { path: '/individualtests', name: 'Individual Tests' },
    { path: '/addpatient', name: 'Add Patient' },
    { path: '/settings', name: 'Settings' },
    { path: '/abha', name: 'ABHA' },
    { path: '/geninfo', name: 'Patient General Info' },
    { path: '/geninfowithid', name: 'Add Patient With Scanner' },
    { path: '/testing', name: 'Testing' },
    { path: '/registeredpatient', name: 'Registered Patient' },
    { path: '/doctorlist', name: 'Doctor List' },
    { path: '/adddoctor', name: 'Add Doctor' },
    { path: '/transactiondetails', name: 'Transaction Details' },
    { path: '/report', name: 'Report' },
    { path: '/reportfrontdesk', name: 'Report Front Desk' },
    { path: '/labprofile', name: 'Lab Profile' },
    { path: '/valuentry', name: 'Value Entry' },
    { path: '/area', name: 'Area' },
    { path: '/center', name: 'Centers' },
    { path: '/departments', name: 'Departments' },
    { path: '/testwisedetails', name: 'Test Wise Details' },
    { path: '/departmentwisedetails', name: 'Department Wise Details' },
    { path: '/editbooking', name: 'Edit Booking' },
    { path: '/removetests', name: 'Remove Tests' },
    { path: '/balancedetails', name: 'Balance Details' },
    { path: '/reportauthenticator', name: 'Report Authenticator' },
    { path: '/collector', name: 'Collector' },
    { path: '/phleboregister', name: 'Phlebotomist Register' },
    { path: '/frontdeskwise', name: 'Front Desk Wise' },
    { path: '/b2brevenueoverview', name: 'B2B Revenue Overview' },
    { path: '/businessreportb2c', name: 'Business Report B2C' },
    { path: '/businessreportB2B', name: 'Business Report B2B' },
    { path: '/stocks', name: 'Stocks' },
    { path: '/stockslog', name: 'Stocks Log' },
    { path: '/feedback', name: 'Feedback' },
    { path: '/packages', name: 'Packages' },
    { path: '/elockercollection', name: 'E-Locker Collection' },
    { path: '/doctor-analytics', name: 'Doctor Analytics' },
    { path: '/addtests', name: 'Add Tests' },
    { path: '/editpatientdetailsandpatient', name: 'Patient Detail & Test Management' },
    { path: '/associatedlabs', name: 'Associated Labs' },
    { path: '/associatedlabdetail', name: 'Associated Lab Details' },
    { path: '/associatedlabwithoutIdDetail', name: 'Associated Lab Without ID Detail' },
    { path: '/associatedlabaccountdetails', name: 'Associated Lab Account Details' },
    { path: '/previewdiscountedmenu', name: 'Preview Discounted Menu' },
    { path: '/outgoingassociatedlabs', name: 'Outgoing Associated Labs' },
    { path: '/outgoinglabdetails', name: 'Outgoing Lab Details' },
    { path: '/outgoinglabaccountdetails', name: 'Outgoing Lab Account Details' },
    { path: '/notifications', name: 'Notifications' },
    { path: '/newreport', name: 'New Report Render' },
    { path: '/advancetestsettings', name: 'Advance Test Settings' },
    { path: '/accession', name: 'Accession Department' },
    { path: '/reassignphlebo', name: 'Reassign Phlebotomist' },
    { path: '/phleboquestionaire', name: 'Phlebo Questionnaire' },
    { path: '/phlebolist', name: 'Phlebotomist List' },
    { path: '/verifysamples', name: 'Verify Samples' },
    { path: '/phlebolisttasklog', name: 'Phlebo Task List' },
    { path: '/addlabuser', name: 'Add Lab User' },
    { path: '/labuserlist', name: 'Lab User List' },
    { path: '/editphlebotomist', name: 'Edit Phlebotomist' },
    { path: '/billpreview', name: 'Bill Preview' },
    { path: '/invoicepreview', name: 'Invoice Preview' },
    { path: '/paymentgatewayassociatelab', name: 'Payment Gateway Associate Lab' },
    { path: '/refundreceipt', name: 'Refund Receipt' },
    { path: '/barcodes', name: 'Barcodes' },
    { path: '/addassociatedlab', name: 'Add Associated Lab' },
    { path: '/buissnessb2ccollectionreportdetail', name: 'Business B2C Collection Report Detail' },
    { path: '/revenueByDoctorB2C', name: 'Revenue By Doctor B2C' },
    { path: '/editbookingandpatientdetails', name: 'Edit Booking and Patient Details' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600">
          🏥 Laboratory Management System - Frontend Demo
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">📋 All Available Pages ({routes.length})</h2>
          <p className="text-gray-600 mb-4">
            Click on any page below to view its frontend interface. Note: Some pages may require data from the backend API.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {routes.map((route, index) => (
            <Link
              key={index}
              to={route.path}
              className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200 hover:border-blue-400"
            >
              <div className="flex items-center justify-between">
                <span className="text-gray-800 font-medium">{route.name}</span>
                <span className="text-blue-500">→</span>
              </div>
              <div className="text-xs text-gray-500 mt-2">{route.path}</div>
            </Link>
          ))}
        </div>

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">⚠️ Important Notes:</h3>
          <ul className="list-disc list-inside text-yellow-700 space-y-1">
            <li>This is a demo navigation page for viewing frontend components</li>
            <li>Most pages require backend API authentication and data</li>
            <li>Some features may not work without valid credentials</li>
            <li>Backend API: https://backend.theranize.com</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DemoNavigation;
