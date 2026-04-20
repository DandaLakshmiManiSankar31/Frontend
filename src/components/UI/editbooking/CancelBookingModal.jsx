/* eslint-disable react/prop-types */
import { Modal, Table } from "antd";
import React, { useEffect, useState } from "react";
import HorizontalLine from "../../Universal/HorizontalLine";
import Title from "../patiententry/Title";
import Refund from "../tests/Refund";
import Label from "../../styled/Label";
import styled from "styled-components";
import Button from "../../Universal/Button";
import CancelledStamp from "./CancelledStamp";
import { CANCEL_COMPLETE_BOOKING, imageURL } from "../../../config";
import { DangerBadge, SuccessBadge } from "../../Universal/Badges";
import { toast } from "react-toastify";
import { PDFDownloadLink } from "@react-pdf/renderer";
import NewBill from "../../Universal/NewBill";
import RefundReceipt from "../../Universal/RefundReceipt";
import ButtonUni from "../../Universal/Button";
import Print from "../../../assets/icons/print.svg";
import { useLocation, useNavigate } from "react-router-dom";
import ConfirmationModal from "../../Universal/ConfirmationModal";
import RefundSvg from "../../../assets/confirmationicons/cancelBooking.png";
import { axiosInstance } from "@config/axiosconfig";
import { jwtDecode } from "jwt-decode";

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
`;

const CancelBookingModal = ({
  prevAmount,
  base64,
  isCancelBookingOpen,
  setIsCancelBookingOpen,
  data,
  selectedPackage,
  paidAmount,
  report_uid,
  authToken,
  refundTests,
  is_own_lab,
  
}) => {
  const [refundReason, setRefundReason] = useState("");
  const [refundAmount, setRefundAmount] = useState(paidAmount);
  const [amountTobeCollected, setAmountToBeCollected] = useState("");
  const [cancellation_charge, setCancellationCharge] = useState("");
  const [ decodedToken, setDecodedToken] = useState({});
  const [open, setOpen] = useState(false);
  const [cash, setCash] = useState("");
  const [online, setOnline] = useState("");
  const currentDate = new Date().toISOString().split("T")[0];
  const [loading, setLoading] = useState(false);

  const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("en-US", { hour12: false }); // Formats as HH:MM:SS
  };

  const { state } = useLocation();
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

  // Example Usage:
  const currentTime = getCurrentTime();
  const navigate = useNavigate();

  useEffect(() => {
    if (paidAmount > cancellation_charge) {
      setRefundAmount(paidAmount - cancellation_charge);
      setAmountToBeCollected(0);
    } else {
      setRefundAmount(0);
      setAmountToBeCollected(cancellation_charge - paidAmount);
    }
  }, [cancellation_charge, paidAmount]);

  const onCashChange = (val) => {
    setCash(val);
    setAmountToBeCollected(cancellation_charge - paidAmount - val - online);
  };

  const onOnlineChange = (val) => {
    setOnline(val);
    setAmountToBeCollected(cancellation_charge - paidAmount - cash - val);
  };

  const refundTestsList = (data, selectedPackage) => {
    const formattedTests = data?.map((test) => ({
      testname: test?.testname,
      test_uid: test?.test_uid,
      test_price: test?.test_price,
      type: "TEST",
      business_type: test?.business_type,
      is_out_lab: test?.is_out_lab,
      is_remote_outlab: test?.is_remote_outlab,
    }));

    // Mapping packages
    const formattedPackages = selectedPackage.map((pkg) => ({
      testname: pkg?.package_name,
      test_uid: pkg?.package_uid,
      test_price: pkg?.package_price,
      type: "PACKAGE",
    }));
    return [...formattedTests, ...formattedPackages];
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      dataIndex: "testname",
      render: (text, record) => (
        <div>
          <p className="font-bold">
            {text}{" "}
            <span className="text-slate-400 text-sm">
              {record.is_out_lab && `(B2B | ${record.lab_name})`}
              {record.is_remote_outlab && `(Outlab)`}
              {!record.is_remote_outlab && !record.is_out_lab && `(B2C)`}
            </span>
          </p>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "test_price",
      render: (text) => <p>₹ {text}</p>,
    },
    {
      title: "Discount",
      dataIndex: "concession_applicable",
      render: (text, record) =>
        text ? (
          <div>
            <SuccessBadge title={"Applied"} />
          </div>
        ) : (
          <div>
            <DangerBadge title={"Not Applied"} />
          </div>
        ),
    },
  ];

  const packageColumns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Package Name",
      dataIndex: "package_name",
      render: (text, record) => (
        <div>
          <p className="font-bold">{text}</p>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "package_price",
      render: (_, record) => (
        <>
          <div className="flex gap-2 items-center">
            <p>₹ {record.package_price}</p>
          </div>
        </>
      ),
    },
    {
      title: "Discount",
      dataIndex: "concession_applicable",
      render: (text, record) =>
        text ? (
          <div>
            <SuccessBadge title={"Applied"} />
          </div>
        ) : (
          <div>
            <DangerBadge title={"Not Applied"} />
          </div>
        ),
    }
  ];

  const cancelledTestList = refundTestsList(data, selectedPackage);

  const onCancelBooking = async () => {
    if (!refundReason) {
      toast.warn("Please Enter the Refund Reason");
      return;
    }
    try {
      setLoading(true);
      const formData = new FormData();

      formData.append("reportuid", report_uid);
      formData.append("refund_tests", is_own_lab ? JSON.stringify(cancelledTestList) : []);
      formData.append("refund_reason", refundReason);
      formData.append("cancellation_charge", cancellation_charge);
      formData.append("refund_amount", refundAmount);
      formData.append("balance_amount", amountTobeCollected);
      formData.append("cash", cash === "" ? 0 : cash);
      formData.append("online", online === "" ? 0 : online);

      const { data } = await axiosInstance.post(CANCEL_COMPLETE_BOOKING, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data?.status) {
        toast.success(data.message);
        if (is_own_lab) {
          setIsCancelBookingOpen(!isCancelBookingOpen);
          setOpen(true);
        } else {
          navigate("/editbooking")
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.error(
        "Error cancelling booking:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=> {
    if(authToken){
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  },[authToken])

  const amountLabel =
    paidAmount > cancellation_charge
      ? "Refund Amount :"
      : "Amount to be Collected:";

  return (
    <>
      <Modal
        title="Cancel Booking"
        centered
        open={isCancelBookingOpen}
        onCancel={() => setIsCancelBookingOpen(!isCancelBookingOpen)}
        width={"90%"}
        className="my-4 relative"
        cancelButtonProps={{ style: { display: "none" } }}
      >
        <HorizontalLine />
        <Title title={"Test Preview"} />
        <Table
          columns={columns}
          dataSource={data}
          className="mt-4 custom-table"
          pagination={false}
        />

        <Title title={"Package Preview"} />
        <Table
          columns={packageColumns}
          dataSource={selectedPackage}
          pagination={false}
          className="mt-4"
        />

        <Refund setRefundReason={setRefundReason} refundTests={refundTests} refundReason={refundReason}/>
        <CancelledStamp />

        <div className="mt-4 flex gap-4">
          <div className="flex-grow">
            <Label title="Paid Amount" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                disabled
                value={paidAmount}
                onChange={() => { }}
              />
            </InputContainer>
          </div>

          <div className="flex-grow">
            <Label title="Cancellation Charge (Optional)" />
            <InputContainer>
              <input
                className="w-full focus:outline-none border-0"
                placeholder="Enter Cancellation Charge"
                type="number"
                value={cancellation_charge}
                onChange={(e) => setCancellationCharge(e.target.value)}
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
          <div className="flex-grow">
            <Label title={"Refund Amount"} />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                value={refundAmount}
                disabled
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
        </div>

        <div className="mt-4 flex gap-4">
          <div className="flex-grow">
            <Label title={"Cash"} />
            <InputContainer>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                value={cash}
                onChange={(e) => onCashChange(e.target.value)}
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
          <div className="flex-grow">
            <Label title={"Online"} />
            <InputContainer>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                value={online}
                onChange={(e) => onOnlineChange(e.target.value)}
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
          <div className="flex-grow">
            <Label title={"Balance Amount"} />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                value={amountTobeCollected}
                disabled
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <Button
            title={"Cancel Booking"}
            type="button"
            style={{ backgroundColor: "#D75252" }}
            onClick={() => setIsConfirmationModalOpen(true)}
          />
        </div>
      </Modal>
      <div>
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
            {
              <PDFDownloadLink
                document={
                  <RefundReceipt
                    amountLabel={
                      paidAmount > cancellation_charge
                        ? "Refund Amount :"
                        : "Amount to be Collected:"
                    }
                    refundReason={refundReason}
                    patient_details={state.patient_details}
                    refundTests={cancelledTestList}
                    original_amount={prevAmount}
                    paid_amount={paidAmount}
                    cancellation_charge={cancellation_charge}
                    refund_amount={refundAmount}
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
                  <ButtonUni
                    type="button"
                    title={loading ? "Loading..." : "Refund"}
                    background="#ADADAD"
                    svg={Print}
                    id="pdf-download-link"
                    onClick={() => navigate("/editbooking")}
                  />
                )}
              </PDFDownloadLink>
            }
          </div>
        </Modal>

        <ConfirmationModal
          title={"Cancel Booking?"}
          open={isConfirmationModalOpen}
          onOk={onCancelBooking}
          // onOk={() => setOpen(true)}
          onCancel={() => setIsConfirmationModalOpen(false)}
          desc={`Are You Sure Want To Cancel This Booking? This Action Cannot Be Undone, And The Patient Will Be Notified Of The Cancellation.`}
          isLoading={loading}
          confirmTitle={"Yes, Cancel Booking"}
          cancelTitle={"Go Back"}
          svg={RefundSvg}
        />
      </div>
    </>
  );
};

export default CancelBookingModal;
