import { PDFDownloadLink } from '@react-pdf/renderer'
import { Modal } from 'antd'
import React, { useEffect, useState } from 'react'
import NewBill from '../../Universal/NewBill'
import Button from '../../Universal/Button'
import Print from "../../../assets/icons/print.svg";
import { imageURL } from '../../../config'
import { jwtDecode } from 'jwt-decode'
import RefundReceipt from '../../Universal/RefundReceipt'
import { useNavigate } from 'react-router-dom'

const currentDate = new Date().toISOString().split("T")[0];
const currentTime = new Date().toTimeString().split(" ")[0];

const DownloadBillAndRefund = ({ authToken, open, documentData, refundReason, balance, refundTests, prevAmount, paidAmt, base64, refundAmount, cancellation_charge }) => {

    const navigate = useNavigate();
    const [decodedToken, setDecodedToken] = useState({})

    useEffect(() => {
        if (authToken) {
            setDecodedToken(jwtDecode(authToken))
        }
    }, [authToken]);

    return (
        <Modal
            title="Press print to download receipt"
            centered
            open={open}
            cancelButtonProps={{ style: { display: "none" } }}
            width={"25%"}
            okButtonProps={{ style: { display: "none" } }}
            onCancel={() => navigate("/editbooking")}
        >
            <div className="flex gap-4">
                <PDFDownloadLink
                    document={
                        <NewBill
                            documentData={documentData}
                            profile={
                                imageURL + decodedToken?.lab_profile?.replace(/^\./, "")
                            }
                            Header={
                                imageURL + decodedToken?.lab_report_header?.replace(/^\./, "")
                            }
                        />
                    }
                    filename={`PATIENT_${currentDate + "-" + currentTime.replace(":", "-")
                        }`}
                    download={`PATIENT_${currentDate + "-" + currentTime.replace(":", "-")
                        }`}
                >
                    {({ loading }) => (
                        <Button
                            type="button"
                            title={loading ? "Loading..." : "Bill Preview"}
                            background="#ADADAD"
                            svg={Print}
                            id="pdf-download-link"
                        />
                    )}
                </PDFDownloadLink>

                {refundTests.length > 0 && (
                    <PDFDownloadLink
                        document={
                            <RefundReceipt
                                amountLabel={balance > 0 ? "Amount to be Collected" : "Refund Amount :"}
                                refundReason={refundReason}
                                patient_details={documentData}
                                refundTests={refundTests}
                                original_amount={prevAmount}
                                paid_amount={paidAmt}
                                cancellation_charge={cancellation_charge}
                                refund_amount={refundAmount}
                                balance={balance}
                                barcode={base64}
                                Header={
                                    imageURL +
                                    decodedToken?.lab_report_header?.replace(/^\./, "")
                                }
                            />
                        }
                        filename={`REFUND_${currentDate + "-" + currentTime.replace(":", "-")
                            }`}
                        download={`REFUND_${currentDate + "-" + currentTime.replace(":", "-")
                            }`}
                    >
                        {({ loading }) => (
                            <Button
                                type="button"
                                title={loading ? "Loading..." : "Refund"}
                                background="#ADADAD"
                                svg={Print}
                                id="pdf-download-link"
                            />
                        )}
                    </PDFDownloadLink>
                )}
            </div>
        </Modal>
    )
}

export default DownloadBillAndRefund