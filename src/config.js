// export const baseUrl = "https://healthbox.vedikaopticals.com/Api";
// export const imageURL = "https://healthbox.vedikaopticals.com";

export const baseUrl = "https://backend.theranize.com/Api";
export const imageURL = "https://backend.theranize.com";
 
// export const baseUrl = "https://backenddev.theranize.com/Api";
// export const imageURL = "https://backenddev.theranize.com";
 
const payMentBaseUrl = "https://backend.theranize.com/Payment_api";

export const LAB_LOGIN = `${baseUrl}/labLogin`;
export const FRONT_DESK_AND_TECHNICIAN_LOGIN = `${baseUrl}/labFrontDeskAndTechnicianLogin`;
export const CHANGE_PASSWORD = `${baseUrl}/labChangePassword`;
export const SEND_OTP = `${baseUrl}/verifyMobileNumber`;

export const GET_LAB_REPORTS = `${baseUrl}/getTotalLabreport`;

export const GET_PANEL_AND_LABS = `${baseUrl}/getLabTestAndParameters`;
export const GET_OUT_LAB_TEST_LIST = `${baseUrl}/getOutLabTestList`;
export const TOGGLE_TEST_CONCESSION = `${baseUrl}/getLabTestAndParameters_change_status`;

export const UPDATE_TEST_PRICE = `${baseUrl}/updateTestPrice`;
export const UPDATE_PARAM_TEST_PRICE = `${baseUrl}/updateTestParameterPrice`;

export const ADD_LAB_REFFER_DOCTOR = `${baseUrl}/addLabReferrerDoctor`;
export const GET_LAB_DOCTORS = `${baseUrl}/getLabDoctors`;
export const EDIT_LAB_REFFER_DOCTOR = `${baseUrl}/editLabReferrerDoctor`;
export const DELETE_DOCTOR = `${baseUrl}/deleteLabReferrerDoctor`;

export const ADD_LAB_PATIENT = `${baseUrl}/addLabPatientv1`;
export const ADD_LAB_PATIENT_V3 = `${baseUrl}/addLabPatientv3`;
export const ADD_LAB_PATIENT_V5 = `${baseUrl}/addLabPatientv5`;
export const EDIT_LAB_PATIENT_WHOLE_DETAILS = `${baseUrl}/updateLabPatientv1`;

export const UPDATE_LAB_PATIENT_DETAILS = `${baseUrl}/updateLabPatientDetails`;
export const GET_LAB_PATIENTS = `${baseUrl}/getLabPatientList`;
export const FETCH_LATEST_PATIENT_REPORT_FOR_EDIT_BOOKING = `${baseUrl}/fetchPatientReportsPreListedv1`;
export const FETCH_PHLEBO_TASK_ASSIGNMENT_LOG = `${baseUrl}/MobilePhlebo_logs`;
export const FETCH_INHOUSE_PHLEBO_TASK_ASSIGNMENT_LOG = `${baseUrl}/InhousePhlebo_logs`;

export const GET_LAB_TRANSACTION_DETAILS = `${baseUrl}/getLabTransactionalDetails`;
export const CHECK_PATIENT_REGISTERED = `${baseUrl}/checkPatientDetails`;
export const CHECK_PATIENT_REGISTERED_WITH_ID = `${baseUrl}/get_patient_details_by_uid`;
export const FETCH_PATIENT_REPORTS = `${baseUrl}/fetchPatientReportsv2`;
export const FETCH_PATIENT_REPORTSV3 = `${baseUrl}/fetchPatientReportsv3`;
export const RECENT_PATIENT_REPORTS = `${baseUrl}/recent_fetchPatientReports`;
export const RECENT_PATIENT_REPORTSV1 = `${baseUrl}/recent_fetchPatientReportsv1`;
export const RECENT_PATIENT_REPORTSV2 = `${baseUrl}/recent_fetchPatientReportsv2`;

export const UPDATE_REPORT_VALUE = `${baseUrl}/updateReportValues`;
export const GET_BALANCE_DETAILS = `${baseUrl}/getLabPatientBalanceDetails`;
export const PATIENT_CLEAR_BALANCE = `${baseUrl}/patientClearBalance`;
export const MAKE_BALANCE_PAYMENT = `${baseUrl}/patientClearBalancev1`;
export const OPT_OUT_FROM_LOCKER = `${baseUrl}/optOutFromELocker`;

export const ADD_AREA = `${baseUrl}/addLabArea`;
export const GET_LAB_AREAS = `${baseUrl}/getLabAreas`;
export const DELETE_LAB_AREA = `${baseUrl}/deleteLabArea`;

export const ADD_CENTERS = `${baseUrl}/addLabCenter`;
export const ADD_NEW_ASSOCIATE_CENTER = `${baseUrl}/addNewAssociateLabCenter`;
export const GET_LAB_CENTERS = `${baseUrl}/getLabCenters`;
export const GET_ASSOCIATED_LAB_CENTERS = `${baseUrl}/getLabAssociatedCenters`;
export const GET_PARTICULAR_LAB_CENTER_TEST_LIST = `${baseUrl}/getLabAssociatedCenterTestList?lab_center_uid`;
export const DELETE_LAB_CENTER = `${baseUrl}/deleteLabCenter`;
export const EDIT_LAB_CENTER = `${baseUrl}/editLabCenter`;
export const EDIT_ASSOCIATED_LAB_CENTER = `${baseUrl}/editLabAssociatedCenters`;
export const TOGGLE_OVERALL_CONCESSION_STATUS = `${baseUrl}/overall_concession_status`;
export const LAB_CENTER_OVERALL_CONCESSION = `${baseUrl}/lab_center_overall_concession`;

export const LAB_CENTER_PARTICULAR_TEST_CONCESSION = `${baseUrl}/lab_center_particular_test_concession`;

export const EDIT_ASSOCIATED_LAB_TEST_DISCOUNT = `${baseUrl}/editLabAssociatedCenterTest`;
export const GET_CONCESSED_TESTS_OF_CENTER = `${baseUrl}/getLabConcessionTestAndParameters`;

export const ADD_DEPARTMENTS = `${baseUrl}/addLabDepartment`;
export const GET_LAB_DEPARTMENTS = `${baseUrl}/getLabDepartments`;
export const DELETE_LAB_DEPARTMENT = `${baseUrl}/deleteLabDepartment`;

export const UPDATE_LAB_DETAILS = `${baseUrl}/updateLabProfile`;
export const UPDATE_PHOTO = `${baseUrl}/updateProfileImage`;
export const GET_LAB_TECHNICIANS = `${baseUrl}/getLabTechnicianDetails`;
export const UPDATE_LAB_TECGNICIAN = `${baseUrl}/updateTechnicianSignatureDetails`;
export const ADD_NEW_TECHNICIAN = `${baseUrl}/addNewSignatureDetails`;
export const OTHER_AUTHENTICATORS = `${baseUrl}/otherAuthenticator`;
export const FRONT_AUTHENTICATOR = `${baseUrl}/getLabFrontDeskDetails`;
export const UPDATE_FRONT_DESK_AUTHENTICATOR = `${baseUrl}/updateFrontDeskSignatureDetails`;
export const UPDATE_OTHER_AUTHENTICATOR = `${baseUrl}/updateOtherAuthenticator`;
export const DELETE_OTHER_AUTHENTICATOR = `${baseUrl}/deleteOtherAuthenticator`;
export const GET_ENABLED_AUTHENTICATORS = `${baseUrl}/getAuthenticatorDetails`;

export const ADD_NEW_REF_RANGE = `${baseUrl}/addLabTestParameterRefRange`;
export const UPDATE_REF_RANGE = `${baseUrl}/updateLabTestParameterRefRange`;
export const REMOVE_REF_RANGE = `${baseUrl}/deleteReferenceRange`;

export const LATEST_REPORTS = `${baseUrl}/getLatestPatientReports`;
export const LAB_TEST_COUNT = `${baseUrl}/getLabTestDoneCount`;
export const DEPARTMENT_WISE_REPORTS = `${baseUrl}/getPatientReportsByDepartment`;

export const CANCEL_BOOKING = `${baseUrl}/cancelBooking`;
export const CANCEL_COMPLETE_BOOKING = `${baseUrl}/cancelCompleteBooking`;

export const PATIENT_COUNT_GRAPH = `${baseUrl}/patientCountGraph`;
export const GET_BASE64 = `${baseUrl}/getBaseEncodedImage`;
export const SIGN_ON_PERMISSION = `${baseUrl}/signOnReportPermission`;

export const GET_SAMPLE_COLLECTOR_DETAILS = `${baseUrl}/getSampleCollectorDetailsv1`;
export const TOGGLE_SAMPLE_COLLECTED = `${baseUrl}/toggleSampleCollectedv1`;
export const UPDATE_SAMPLE_NOTE = `${baseUrl}/updateSamplenote`;
export const PHLEBOTOMIST_FEEDBACK = `${baseUrl}/phlebotomist_feedback`;
export const GET_PHLEBOTOMIST_FEEDBACK = `${baseUrl}/get_phlebotomist_feedback`;

export const ADD_NEW_STOCK = `${baseUrl}/add_stock`;
export const STOCK_LIST = `${baseUrl}/stock_list`;
export const UPDATE_STOCKS = `${baseUrl}/update_stock`;
export const STOCKS_LOG_LIST = `${baseUrl}/stock_log_list`;
export const STOCK_STATUS_CHANGE = `${baseUrl}/stock_status_change`;
export const GET_PACKAGE_LIST = `${baseUrl}/package_list`;
export const CREATE_PACKAGE = `${baseUrl}/insertPackage`;

export const E_LOCKER_COLLECTION = `${baseUrl}/lab_payment_logs`;
export const GENERATE_ORDER = `${payMentBaseUrl}/generateRazorpayOrder`;
export const VERIFY_PAYMENT = `${payMentBaseUrl}/verifyPayment`;
export const LAB_PAYMENT_LOGS = `${baseUrl}/lab_payment_logs`;

export const GET_NOTIFICATIONS = `${baseUrl}/fetchNotification`;
export const FETCH_COLABORATION_REQUEST_DETAILS = `${baseUrl}/fetchColabrationRequestDetails`;
export const COLABORATION_REQUEST_ACTION = `${baseUrl}/colabrationRequestAction`;
export const NOTIFICATION_HAS_READ_STATUS = `${baseUrl}/notificationHasReadStatus`;
export const ADD_PHLEBOTOMIST = `${baseUrl}/addLabPhlebotomist`;
export const GET_PHLEBOTOMIST_LIST = `${baseUrl}/getPhlebotomistList`;
export const GET_MOBILE_PHLEBOTOMIST = `${baseUrl}/getMobilePhlebotomistList`;
export const GET_PHLEBOTOMIST_QUESTIONS = `${baseUrl}/getPhlebotomistQuestion`;
export const FETCH_AVAILABLE_PHLEBO = `${baseUrl}/fetchAvailablePhlebotomist`;
export const FETCH_LAB_CENTERS_TEST_LIST = `${baseUrl}/fetchLabCentersTestList`;
export const CHECK_PHLEBOTOMIST_NUMBER = `${baseUrl}/checkPhlebotomistMobile`;
export const FETCH_COMPLETE_REPORT_DATA = `${baseUrl}/fetchCompleteReportData`;
export const FETCH_COMPLETE_REPORT_DATAV2 = `${baseUrl}/fetchCompleteReportDatav2`;
export const GET_SAMPLE_REJECTION_STATEMENTS_FOR_TECHNICIAN = `${baseUrl}/getSampleRejectionCriteria?department=TECHNICIAN_DEPT`;
export const SUBMIT_TEST_SAMPLE_REJECTION_DETAILS = `${baseUrl}/submitTestSampleRejectionDetails`;
export const SUBMIT_SAMPLE_REJECTION_BY_ACCESSION = `${baseUrl}/rejectFunctionalAccessionTestSample`;
export const CLINICAL_ANSWERS_SUBMITTION = `${baseUrl}/patientClinicalAnswerData`;
export const LINK_SAMPLE_UID_TO_REPORT = `${baseUrl}/linkSampleUidToReport`;
export const VERIFY_SAMPLE_BY_ACCESSION = `${baseUrl}/verifySampleByAccession`;
export const LAB_USER_MANAGEMENT = `${baseUrl}/labUser`;
export const LAB_USER_LIST = `${baseUrl}/labUsersList`;

export const ACCESSION_DEPARTMENT_DETAILS = `${baseUrl}/getFunctionalAccessionDetails`;
export const MONITOR_ACCESSION_DEPARTMENT_DETAILS = `${baseUrl}/getMoniterAccessionDetails`;

export const ACCEPT_SAMPLE_BY_ACCESSION = `${baseUrl}/acceptFunctionalAccessionTestSample`;
export const AWAI_SAMPLE_BY_ACCESSION = `${baseUrl}/refreshFunctionalAccessionTestSample`;
export const REJECTION_DATA_LIST = `${baseUrl}/rejectionDataList`;
export const REJECTION_DATA_LISTV1 = `${baseUrl}/rejectionDataListv1`;
export const GET_PARTICULAR_TEST_REJECTION_DETAILS = `${baseUrl}/getParticularRejectionDetails`;
export const REASSIGN_PHLEBO = `${baseUrl}/reAssignPhleboAfterRejection`;
export const ACCEPT_TEST_SAMPLES_BY_TECHNICIAN = `${baseUrl}/acceptTestSamplesByLabTechnician`;
export const REFRESH_TEST_SAMPLES_BY_TECHNICIAN = `${baseUrl}/refreshTestSampleStatusByLabTechnician`;
export const REJECT_TEST_SAMPLE_BY_LAB_TECH = `${baseUrl}/rejectTestSamplesByLabTechnician`;
// export const FETCH_PUBLISHED_REPORTS = `${baseUrl}/fetchPublishedReports`;
export const FETCH_PUBLISHED_REPORTS_V2 = `${baseUrl}/fetchPublishedReportsv2`;
export const GET_REPORT_PREVIEW_DETAILS = `${baseUrl}/getReportPreviewDetails`;
export const GET_TEST_PARAMETER_FOOTER = `${baseUrl}/getTestParameterFooter`;
export const EDIT_PACKAGE = `${baseUrl}/editLabPackage`;
export const EDIT_LAB_PHLEBOTOMIST = `${baseUrl}/editLabPhlebotomist`;
export const FETCH_TEST_FOOTER = `${baseUrl}/fetchTestFooter`;
export const SEARCH_PUBLISHED_REPORTS = `${baseUrl}/searchPublishedReport`;
export const GENERATE_PATIENT_RECEIPT = `${baseUrl}/generatePatientBillReceipt`;
export const GET_INCOMMING_SAMPLE_ASSOCIATED_LAB = `${baseUrl}/incomingSampleAssociatedLab`;
export const FETCH_ASSOCIATED_LAB_DETAILS = `${baseUrl}/fetchAssociatedLabDetails`;
export const GET_ASSOCIATED_LAB_ACCOUNT_DETAIL = `${baseUrl}/associatedLabAccountDetails`;
export const FILTER_ASSOCIATED_LAB_ACCOUNT_DETAILS = `${baseUrl}/filterassociatedLabAccountDetails`;
export const CREATE_B2B_INVOICE = `${baseUrl}/createB2BInvoice`;
export const RESET_TEST_PARAMETER_REF_RANGE = `${baseUrl}/resetTestParameterRefRange`;
export const FETCH_ASSOCIATED_OUTGOING_LAB = `${baseUrl}/fetchAssociatedOutgoingLab`;
export const FETCH_ASSOCIATED_OUTGOING_LAB_DETAIL = `${baseUrl}/fetchAssociatedOutgoingLabDetails`;
export const FETCH_ASSOCIATED_OUTGOING_LAB_PATIENT_DETAIL = `${baseUrl}/fetchAssociatedOutgoingLabPatientDetails`;
export const GET_LAB_HEADER = `${baseUrl}/getBaseEncodedReportHeaderImage`;
export const GET_CENTER_LAB_PAYMENT_RECORDS = `${baseUrl}/centerToLabPaymentRecords`;
export const GET_REMOTE_OUTLAB_TESTS = `${baseUrl}/getOutlabTestList`;
export const CREATE_REMOTE_OUTLAB_TEST = `${baseUrl}/createLabOutlabTest`;
export const UPDATE_REMOTE_OUTLAB_TEST = `${baseUrl}/updateLabOutlabTest`;
export const TOGGLE_REMOTE_OUTLAB_TEST_STATUS = `${baseUrl}/updateLabOutlabTestStatus`;
export const TOGGLE_REMOTE_OUTLAB_TEST_CONCESSION = `${baseUrl}/updateLabOutlabTestConcession`;
export const CENTER_TO_LAB_PAYMENT_CREATE_ORDER = `${payMentBaseUrl}/centerToLabPayment_CreateOrder`;
export const CENTER_TO_LAB_PAYMENT_VERIFY = `${payMentBaseUrl}/centerToLabPayment`;
export const CENTER_TO_LAB_CASH_PAYMENT = `${payMentBaseUrl}/centerToLabCashPayment`;
export const EDIT_BOOKING_LIST = `${baseUrl}/fetchPatientReportsPreListedv3`;
export const CENTER_TO_LAB_PAYMENT_RECORDS = `${baseUrl}/centerToLabPaymentRecords`;
export const GET_INVOICE_DETAIL = `${baseUrl}/getInvoiceDetails`;

export const COMPLETE_REPORT_INFORMATION = `${baseUrl}/completeReportInformation`;
export const GET_INVOICE_SUMMARY = `${baseUrl}/getInvoiceSummary`;
export const UPDATE_TEST_FOOTER = `${baseUrl}/updateTestFooter`;
export const RESET_TEST_FOOTER = `${baseUrl}/resetTestFooter`;
export const ADD_NEW_OPTION = `${baseUrl}/updateLabTestParameterTextualRefRange`;
export const MODIFY_OPTIONS = `${baseUrl}/modifyResultSetTextualRefRange`;
export const GET_REPORT_HEADERS = `${baseUrl}/fetchLabReportProfiles`;
export const UPDATE_HEADER_DIMENSIONS = `${baseUrl}/updateReportProfileDimensions`;
export const ADVANCE_TEST_SETTINGS_GET = `${baseUrl}/getAllSystemParametersOfLabTests`;
export const ADD_REMOVE_LAB_TEST_PARAMETER = `${baseUrl}/toggleLabTestParameterAddRemove`;
export const REQUEST_LAB_REFRESH_TOKEN = `${baseUrl}/requestLabRefreshToken`;
export const REQUEST_USER_REFRESH_TOKEN = `${baseUrl}/requestUserRefreshToken`;
export const SEARCH_DOCTOR_BY_NUMBER = `${baseUrl}/doctorByPhone?phone`;
export const ADD_DOCTOR = `${baseUrl}/addDoctor`;

export const GET_WITHOUT_ID_LAB_CENTER_TEST_LIST = `${baseUrl}/getCenterTestlist`;
export const FETCH_ASSOCIATED_LAB_PUBLISHED_REPORTS = `${baseUrl}/fetchAssociatedLabPublishedReports`;
export const ADD_NEW_STANDARD_ASSOCIATED_LAB = `${baseUrl}/addNewAssociateStandardLab`;
export const TOTAL_COLLECTION_REPORT = `${baseUrl}/totalCollectionReport`;
export const PATIENT_VOLUME_REPORT = `${baseUrl}/patientVolumeReport`;
export const REVENUE_BY_REFERRING_DOCTOR_REPORT = `${baseUrl}/RevenueByReferringDoctorReport`;
export const TOTAL_COLLECTION_DETAILS = `${baseUrl}/collectionDetails`;
export const TOTAL_CANCELATION_DETAILS = `${baseUrl}/cancellationCollectionDetails`;
export const REFUND_COLLECTION_DETAILS = `${baseUrl}/refundCollectionDetails`;
export const OUTGOING_SAMPLE_ASSOCIATED_LAB = `${baseUrl}/outgoingSampleAssociatedLab`;
export const GET_LAB_ASSOCIATED_LABS = `${baseUrl}/getLabAssociatedLabs`;
export const GET_PARTICULAR_LAB_ASSOCIATED_LAB_TEST_LIST = `${baseUrl}/getLabAssociatedLabTestList?lab_center_uid`;
export const REVENUE_BY_REFERRING_DOCTOR_REPORT_COLLECTION_DETAIL = `${baseUrl}/referringDoctorCollectionDetails`;
export const EDIT_LAB_ASSOCIATED_LAB_TEST = `${baseUrl}/editLabAssociatedLabTest`;
export const EDIT_LAB_ASSOCIATED_LAB_DETAILS = `${baseUrl}/editLabAssociatedLabs`;
export const TOGGLE_PACKAGE_DISCOUNT = `${baseUrl}/togglePackageDiscount`;
export const TOGGLE_PACKAGE_ENABLE_DISABLE = `${baseUrl}/togglePackageStatus`;

export const ADD_MORE_TESTS = `${baseUrl}/addNewTestForLabAssocLab`;
export const ADD_MORE_TEST_FOR_CENTER = `${baseUrl}/addNewTestForLabCenter`;
export const LAB_ADMIN_FORGOT_PASSWORD = `${baseUrl}/labAdminForgetPassword`;
export const UPDATE_ADMIN_PASSWORD = `${baseUrl}/updateLabAdminPassword`;
export const DEPARTMENT_AND_SUB_DEPT = `${baseUrl}/testDepartmentsAndSubDepartments`;
export const UPDATE_TEST_NAME_BY_LAB = `${baseUrl}/updateTestNameByLab`;
export const TEST_LIST_OF_LAB = `${baseUrl}/testListOfLab`;
export const UPDATE_PARAMETER_SEQUENCE_OF_LAB_TEST = `${baseUrl}/updateParameterSequenceByLab`;
export const GET_PARAM_OF_TEST_IN_ADVANCE_TEST_SETTING = `${baseUrl}/getTestForAdvanceTestSetting`;
export const UPDATE_LAB_PATIENT_DETAILS_WITH_DOCTOR = `${baseUrl}/updateLabPatientDetailsv1`;
export const LAB_USER_USERNAME_EXITS_CHECK = `${baseUrl}/labUser_usernameExist`;
export const GET_ANALYTE_METHODS = `${baseUrl}/getAnalyteMethods`;
export const ADD_ANALYTE_METHOD = `${baseUrl}/addAnalyteMethod`;
