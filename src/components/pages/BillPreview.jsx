import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PDFViewer } from "@react-pdf/renderer";
import NewBill from "../Universal/NewBill";
import { CloseSquareOutlined } from "@ant-design/icons";
import { axiosInstance } from '@config/axiosconfig';
import { GENERATE_PATIENT_RECEIPT } from "../../config";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";

const BillPreview = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { report_uid, patient_uid, patient_name, authToken, lab_uid, logo, lab_header } = location.state;
    const [documentData, setDocumentData] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch and set barcode
                const barcode = await BarcodeToBase64(patient_uid);
                setDocumentData((prevData) => ({ ...prevData, barcode }));

                // Fetch receipt data
                const formData = new FormData();
                formData.append("report_uid", report_uid);
                formData.append("patient_uid", patient_uid);

                const { data: receiptData } = await axiosInstance.post(GENERATE_PATIENT_RECEIPT, formData, {
                    headers: { Authorization: `Bearer ${authToken}` },
                });

                if (receiptData.status) {
                    const patientDetails = receiptData?.data?.patient_details || {};
                    const paymentDetails = receiptData?.data?.payment_details || {};

                    // Ensure test details and package details are arrays before mapping
                    const testDetails = receiptData?.data?.test_details || [];
                    const remoteOutlabDetails = receiptData?.data?.remote_outlab_details || [];
                    const packageTestDetails = receiptData?.data?.package_test_details || [];

                    setDocumentData((prevData) => ({
                        ...prevData,
                        lab_uid,
                        patient_uid,
                        ...patientDetails,
                        ref_by: receiptData?.data?.reffered_by,
                        test: [
                            ...testDetails.map((test) => ({
                                testname: test.Testname,
                                test_price: test.Test_price,
                            })),
                            ...remoteOutlabDetails.map((test) => ({
                                testname: test.testname,
                                test_price: test.testprice,
                            })),
                        ],
                        package: packageTestDetails.map((pack) => ({
                            package_name: pack.package_name,
                            package_price: pack.package_price,
                        })),
                        payment: {
                            home_charges: paymentDetails?.home_charges || 0,
                            e_locker_fee: paymentDetails?.e_locker_fee || 0,
                            net_pay: paymentDetails?.net_pay || 0,
                            concession: paymentDetails?.concession || 0,
                            total_amt: paymentDetails?.net_pay || 0,
                            balance: paymentDetails?.balance || 0,
                        },
                        cash: paymentDetails?.payment_mode?.CASH || 0,
                        upi: paymentDetails?.payment_mode?.ONLINE || 0,
                        e_locker_fee: paymentDetails?.e_locker_fee || 0,
                    }));
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [authToken, lab_uid, patient_uid, report_uid]);

    return (
        <div className="px-8 bg-white w-full">
            <div className="border rounded-md p-4">
                <div className="flex justify-between items-center border-b pb-2">
                    <p className="font-bold text-lg">{patient_name}'s Receipt</p>
                    <CloseSquareOutlined
                        className="text-3xl text-tertiary cursor-pointer"
                        onClick={() => navigate("/reportfrontdesk")}
                    />
                </div>
                <PDFViewer className="h-[88vh] w-full mt-4">
                    <NewBill documentData={documentData} profile={logo} Header={lab_header} />
                </PDFViewer>
            </div>
        </div>
    );
};

export default BillPreview;
