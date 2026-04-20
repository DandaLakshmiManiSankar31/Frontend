import { createBrowserRouter, ScrollRestoration } from "react-router-dom";
import { lazy, React } from "react";
import { PhleboQuestionaire } from "../components/pages/PhleboQuestionaire";
import Login from "../components/pages/Login";

const PrivateRoutes = lazy(() =>
  import("../components/Universal/PrivateRoutes")
);
const RootLayout = lazy(() => import("../components/pages/Root"));
// const Home = lazy(() => import("../components/pages/Home"));
const PatientGenInfo = lazy(() => import("../components/pages/PatientGenInfo"));
const ValueEntry = lazy(() => import("../components/pages/ValueEntry"));

const Feedback = lazy(() => import("../components/pages/Feedback"));
const Packages = lazy(() => import("../components/pages/Packages"));
const ELockerCollection = lazy(() =>
  import("../components/pages/ELockerCollection")
);
const DoctorAnalytics = lazy(() =>
  import("../components/pages/DoctorAnalytics")
);
const AddPatientWithScanner = lazy(() =>
  import("../components/pages/AddPatientWithScanner")
);
import Forgot from "../components/pages/Forgot";
import EditPhlebotomist from "../components/pages/EditPhlebotomist";
import BillPreview from "../components/pages/BillPreview";
import Home from "../components/pages/Home";
import PDFViewer from "../components/WebView/PDFViewer";
import ReportWebView from "../components/WebView/ReportWebView";
import RefundPdfRender from "../components/WebView/RefundPdfRender";
import Barcodes from "../components/pages/Barcodes";
import AddAssociatedLab from "../components/UI/associatedlab/AddAssociatedLab";
import EditBookingAndPatientDetails from "../components/pages/EditBookingAndPatientDetails";
import ForgotPassword from "../components/pages/ForgotPassword";
import DemoNavigation from "../components/pages/DemoNavigation";
import DemoSetup from "../components/pages/DemoSetup";
import DemoLanding from "../components/pages/DemoLanding";

const Settings = lazy(() => import("../components/pages/Settings"));
const Tests = lazy(() => import("../components/pages/Tests"));
const AddPatient = lazy(() => import("../components/pages/AddPatient"));
const ReportEntry = lazy(() => import("../components/pages/ReportEntry"));

const Stocks = lazy(() => import("../components/pages/Stocks"));
const StocksLog = lazy(() => import("../components/pages/StocksLog"));

const NewReportRender = lazy(() =>
  import("../components/pages/NewReportRender")
);
const AdvanceTestSettings = lazy(() =>
  import("../components/pages/AdvanceTestSettings")
);
const AccessionDepartment = lazy(() =>
  import("../components/pages/AccessionDepartment")
);
const ReassignPhlebo = lazy(() => import("../components/pages/ReassignPhlebo"));

const B2BRevenueOverview = lazy(() =>
  import("../components/pages/B2BRevenueOverview")
);

const BusinessReportB2C = lazy(() =>
  import("../components/pages/BusinessReportB2C")
);

const BusinessReportB2B = lazy(() =>
  import("../components/pages/BusinessReportB2B")
);

const PhlebotomistList = lazy(() =>
  import("../components/pages/PhlebotomistList")
);
const VerifySamples = lazy(() => import("../components/pages/VerifySamples"));
const PhleboTaskList = lazy(() => import("../components/pages/PhleboTaskList"));
const AddLabUser = lazy(() => import("../components/pages/AddLabUser"));
const LabUserList = lazy(() => import("../components/pages/LabUserList"));
const AssociatedLabAccountDetails = lazy(() =>
  import("../components/pages/AssociatedLabAccountDetails")
);
const PreviewDiscountedMenu = lazy(() =>
  import("../components/pages/PreviewDiscountedMenu")
);
const OutgoingAssociatedLabs = lazy(() =>
  import("../components/pages/OutgoingAssociatedLabs")
);
const OutgoingLabDetails = lazy(() =>
  import("../components/pages/OutgoingLabDetails")
);
const OutgoingLabAccountDetails = lazy(() =>
  import("../components/pages/OutgoingLabAccountDetails")
);
const Notifications = lazy(() => import("../components/pages/Notifications"));
const AssociatedLabDetails = lazy(() =>
  import("../components/pages/AssociatedLabDetails")
);
const AssociatedLabWithoutIdDetail = lazy(() =>
  import("../components/pages/AssociatedLabWithoutIdDetail")
);

const ABHA = lazy(() => import("../components/pages/ABHA"));
// const Forgot = lazy(() => import("../components/pages/Forgot"));
const IndividualTests = lazy(() =>
  import("../components/pages/IndividualTests")
);
const Testing = lazy(() => import("../components/pages/Testing"));
const RegisteredPatient = lazy(() =>
  import("../components/pages/RegisteredPatient")
);
const DoctorList = lazy(() => import("../components/pages/DoctorList"));
const AddDoctor = lazy(() => import("../components/pages/AddDoctor"));
const TransactionDetails = lazy(() =>
  import("../components/pages/TransactionDetails")
);
const LabProfile = lazy(() => import("../components/pages/LabProfile"));
const Area = lazy(() => import("../components/pages/Area"));
const Centers = lazy(() => import("../components/pages/Centers"));
const Report = lazy(() => import("../components/pages/Report"));
const ReportFrontDesk = lazy(() =>
  import("../components/pages/ReportFrontDesk")
);
const Departments = lazy(() => import("../components/pages/Departments"));
const TestWiseDetails = lazy(() =>
  import("../components/pages/TestWiseDetails")
);
const DepartmentWiseDetails = lazy(() =>
  import("../components/pages/DepartmentWiseDetails")
);
const EditBooking = lazy(() => import("../components/pages/EditBooking"));
const RemoveTests = lazy(() => import("../components/pages/RemoveTests"));
const BalanceDetails = lazy(() => import("../components/pages/BalanceDetails"));
const ReportAuthenticator = lazy(() =>
  import("../components/pages/ReportAuthenticator")
);
const Collector = lazy(() => import("../components/pages/Collector"));
const FrontDeskWise = lazy(() => import("../components/pages/FrontDeskWise"));
const PatientDetailAndTestManagement = lazy(() =>
  import("../components/pages/PatientDetailAndTestManagement")
);

const AddTests = lazy(() => import("../components/pages/AddTests"));
const PhlebotomistRegister = lazy(() =>
  import("../components/pages/PhlebotomistRegister")
);
const AssociatedLabs = lazy(() => import("../components/pages/AssociatedLabs"));

const InvoicePreview = lazy(() =>
  import("../components/Universal/InvoicePreview")
);

const PaymentGatewayAssociateLab = lazy(() =>
  import("../components/Universal/PaymentGatewayAssociateLab")
);

const BuissnessB2CCollectionReportDetail = lazy(() =>
  import("../components/pages/BusinessB2CCollectionReportDetail")
);

const RevenueByDoctorB2C = lazy(() =>
  import("../components/pages/RevenueByDoctorB2C")
);

const ReportPrint = lazy(() => import("../components/WebView/ReportWebView"));

export const router = createBrowserRouter([
  {
    path: "",
    element: (
      <>
        <ScrollRestoration />
        <PrivateRoutes Components={RootLayout} />
      </>
    ),
    errorElement: <Error />,
    children: [
      { index: true, element: <Home /> },
      { path: "/tests", element: <Tests /> },
      { path: "/individualtests", element: <IndividualTests /> },
      { path: "/addpatient", element: <AddPatient /> },
      { path: "/settings", element: <Settings /> },
      { path: "/abha", element: <ABHA /> },
      { path: "/geninfo", element: <PatientGenInfo /> },
      { path: "/geninfowithid", element: <AddPatientWithScanner /> },
      { path: "/testing", element: <Testing /> },
      { path: "/registeredpatient", element: <RegisteredPatient /> },
      { path: "/doctorlist", element: <DoctorList /> },
      { path: "/adddoctor", element: <AddDoctor /> },
      { path: "/transactiondetails", element: <TransactionDetails /> },
      { path: "/report", element: <Report /> },
      { path: "/report-entry", element: <ReportEntry /> },
      { path: "/reportfrontdesk", element: <ReportFrontDesk /> },
      { path: "/labprofile", element: <LabProfile /> },
      { path: "/valuentry", element: <ValueEntry /> },
      { path: "/area", element: <Area /> },
      { path: "/center", element: <Centers /> },
      { path: "/departments", element: <Departments /> },
      { path: "/testwisedetails", element: <TestWiseDetails /> },
      { path: "/departmentwisedetails", element: <DepartmentWiseDetails /> },
      { path: "/editbooking", element: <EditBooking /> },
      { path: "/removetests", element: <RemoveTests /> },
      { path: "/balancedetails", element: <BalanceDetails /> },
      { path: "/reportauthenticator", element: <ReportAuthenticator /> },
      { path: "/collector", element: <Collector /> },
      { path: "/phleboregister", element: <PhlebotomistRegister /> },
      { path: "/frontdeskwise", element: <FrontDeskWise /> },
      { path: "/b2brevenueoverview", element: <B2BRevenueOverview /> },
      { path: "/businessreportb2c", element: <BusinessReportB2C /> },

      { path: "/stocks", element: <Stocks /> },
      { path: "/stockslog", element: <StocksLog /> },
      { path: "/feedback", element: <Feedback /> },
      { path: "/packages", element: <Packages /> },
      { path: "/elockercollection", element: <ELockerCollection /> },
      { path: "/doctor-analytics", element: <DoctorAnalytics /> },
      { path: "/addtests", element: <AddTests /> },
      {
        path: "/editpatientdetailsandpatient",
        element: <PatientDetailAndTestManagement />,
      },
      { path: "/associatedlabs", element: <AssociatedLabs /> },
      { path: "/associatedlabdetail", element: <AssociatedLabDetails /> },
      {
        path: "/associatedlabwithoutIdDetail",
        element: <AssociatedLabWithoutIdDetail />,
      },
      {
        path: "/associatedlabaccountdetails",
        element: <AssociatedLabAccountDetails />,
      },
      { path: "/previewdiscountedmenu", element: <PreviewDiscountedMenu /> },
      { path: "/outgoingassociatedlabs", element: <OutgoingAssociatedLabs /> },
      { path: "/outgoinglabdetails", element: <OutgoingLabDetails /> },
      {
        path: "/outgoinglabaccountdetails",
        element: <OutgoingLabAccountDetails />,
      },
      { path: "/notifications", element: <Notifications /> },
      { path: "/newreport", element: <NewReportRender /> },
      { path: "/advancetestsettings", element: <AdvanceTestSettings /> },
      { path: "accession", element: <AccessionDepartment /> },
      { path: "/reassignphlebo", element: <ReassignPhlebo /> },
      { path: "/phleboquestionaire", element: <PhleboQuestionaire /> },
      { path: "/phlebolist", element: <PhlebotomistList /> },
      { path: "/verifysamples", element: <VerifySamples /> },
      { path: "/phlebolisttasklog", element: <PhleboTaskList /> },
      { path: "/addlabuser", element: <AddLabUser /> },
      { path: "/labuserlist", element: <LabUserList /> },
      { path: "/editphlebotomist", element: <EditPhlebotomist /> },
      { path: "/billpreview", element: <BillPreview /> },
      { path: "/invoicepreview", element: <InvoicePreview /> },
      {
        path: "/paymentgatewayassociatelab",
        element: <PaymentGatewayAssociateLab />,
      },
      { path: "/refundreceipt", element: <RefundPdfRender /> },
      { path: "/barcodes", element: <Barcodes /> },
      { path: "addassociatedlab", element: <AddAssociatedLab /> },
      {
        path: "/buissnessb2ccollectionreportdetail",
        element: <BuissnessB2CCollectionReportDetail />,
      },
      {
        path: "/revenueByDoctorB2C",
        element: <RevenueByDoctorB2C />,
      },
      {
        path: "/businessreportB2B",
        element: <BusinessReportB2B />,
      },
      { path: "/editbookingandpatientdetails", element: <EditBookingAndPatientDetails /> }
    ],
  },

  { path: "/login", element: <Login /> },
  { path: "/demo-landing", element: <DemoLanding /> },
  { path: "/demo", element: <DemoNavigation /> },
  { path: "/demo-setup", element: <DemoSetup /> },
  { path: "/changepassword", element: <Forgot /> },
  { path: "/reportprint", element: <ReportWebView /> },
  { path: "/forgotpassword", element: <ForgotPassword /> }
]);