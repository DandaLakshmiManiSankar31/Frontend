/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import { axiosInstance } from "@config/axiosconfig";
import useRazorpay from "react-razorpay";
import {
  CENTER_TO_LAB_CASH_PAYMENT,
  CENTER_TO_LAB_PAYMENT_CREATE_ORDER,
  CENTER_TO_LAB_PAYMENT_VERIFY,
} from "../../config";
import Button from "./Button";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";
import styled from "styled-components";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import { Input, Modal, Radio } from "antd";
import { Center_To_Lab_Cash_Payment } from "../../Api/PostRequest";

const Packages = styled.p`
  border-radius: 4px;
  background: #e8faff;
  padding: 8px 16px;
  white-space: nowrap;
  cursor: pointer;
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #adadad;
  padding: 8px 8px;
`;

const recommendations = ["1000", "3000", "5000", "10000"];

function generateReceiptId() {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 10);
  return `receipt_${timestamp}_${randomString}`;
}

// eslint-disable-next-line react/prop-types
export default function PaymentGatewayAssociateLab({
  isOpen,
  onClose,
  payment_data,
  setPaymentSuccess,
}) {
  const paymentData = payment_data;
  const [Razorpay] = useRazorpay();
  const [decodedToken, setDecodedToken] = useState(null);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [paymentMethod, setPaymentMethod] = useState(null);
  // const [isModalOpen, setIsModalOpen] = useState(setIsModal);
  const [loading, setLoading] = useState(false);

  const [amountToRecharge, setAmountToRecharge] = useState(null);

  const { invoice_uid, center_uid, invoice_amt, due_amount, issued_due_date } =
    paymentData || {};

  const notify = () => toast.warn("Enter a minimum amount of 100!");

  const paymentHandler = async (e) => {
    setLoading(true);
    if (!paymentMethod) {
      setLoading(false);
      return toast.warn("Please select a payment method");
    }
    if (
      !amountToRecharge ||
      isNaN(amountToRecharge) ||
      Number(amountToRecharge) <= 0
    ) {
      setLoading(false);
      return toast.warn("Please enter a valid amount");
    }
    if (parseInt(amountToRecharge) > parseInt(due_amount)) {
      setLoading(false);
      return toast.warn("The amount to Pay cannot exceed the due amount.");
    }

    if (paymentMethod === "razorpay") {
      if (amountToRecharge === "") {
        notify();
      } else {
        try {
          const amount = amountToRecharge * 100; //In paise
          const currency = "INR";
          const receiptId = generateReceiptId();

          const formData = new URLSearchParams();
          formData.append("amount", amount);
          formData.append("receiptId", receiptId);
          formData.append("lab_uid", decodedToken.uid);
          formData.append("invoice_uid", invoice_uid);
          formData.append("center_uid", center_uid);
          formData.append("invoice_amt", invoice_amt);
          formData.append("issued_due_date", issued_due_date);
          formData.append("due_amount", due_amount);

          const { data } = await axiosInstance.post(
            CENTER_TO_LAB_PAYMENT_CREATE_ORDER,
            formData
          );

          var options = {
            key: "rzp_test_JRLsJFbHzOO7CP",
            amount,
            currency,
            name: "Theranize",
            description: "Test Transaction",
            image:
              "https://admin.theranize.com/assets/favicon-32x32-S4J0jfJU.png",
            order_id: data.data,

            handler: async function (response) {
              const formData = new FormData();

              formData.append("razorpay_order_id", response.razorpay_order_id);
              formData.append(
                "razorpay_payment_id",
                response.razorpay_payment_id
              );
              formData.append(
                "razorpay_signature",
                response.razorpay_signature
              );

              const { data } = await axiosInstance.post(
                CENTER_TO_LAB_PAYMENT_VERIFY,
                formData
              );

              if (data.status) {
                toast.success("Payment verified successfully!");
                setPaymentSuccess(true);
              } else {
                toast.error("Payment verification failed!");
              }
            },

            prefill: {
              name: decodedToken?.lab_name, //your customer's name
              email: decodedToken?.email,
              contact: decodedToken?.phone, //Provide the customer's phone number for better conversion rates
            },
            notes: {
              address: decodedToken?.address,
            },
            theme: {
              color: "#3399cc",
            },
          };

          var rzp1 = new Razorpay(options);
          rzp1.on("payment.failed", function (response) {
            console.log(response.error.code);
            console.log(response.error.description);
            console.log(response.error.source);
            console.log(response.error.step);
            console.log(response.error.reason);
            console.log(response.error.metadata.order_id);
            console.log(response.error.metadata.payment_id);
          });
          rzp1.open();
          e.preventDefault();
          onClose();
        } catch (error) {
          console.log(error);
          toast.error(error.message);
          onClose();
        }
      }
    }
    if (paymentMethod === "cash") {
      try {
        const formData = new URLSearchParams();
        formData.append("amount", amountToRecharge);
        formData.append("lab_uid", decodedToken.uid);
        formData.append("invoice_uid", invoice_uid);
        formData.append("center_uid", center_uid);
        formData.append("invoice_amt", invoice_amt);
        formData.append("issued_due_date", issued_due_date);
        formData.append("due_amount", due_amount);
        // const postData = {
        //   invoice_uid,
        //   invoice_amt,
        //   issued_due_date,
        //   lab_uid: decodedToken?.uid,
        //   center_uid,
        //   due_amount,
        //   amount: amountToRecharge,
        // };

        const response = await axiosInstance.post(
          CENTER_TO_LAB_CASH_PAYMENT,
          formData
        );

        if (response.status) {
          toast.success("Cash payment recorded successfully!");
          setPaymentSuccess(true);
        } else {
          toast.error("Failed to record cash payment.");
        }
      } catch (error) {
        console.error("Error recording cash payment:", error);
        toast.error("An error occurred while recording cash payment.");
        toast.warn(error.message);
      } finally {
        onClose();
      }
    }
    setPaymentMethod(null);
    setLoading(false);
    setAmountToRecharge(0);
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  return (
    <Modal
      title="Make Payment"
      open={isOpen}
      onCancel={onClose}
      footer={null}
      centered
    >
      <div className="mt-4">
        <div>
          {/* Total Amount */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontWeight: "bold", display: "block" }}>
              Due Amount
            </label>
            <Input value={`₹ ${due_amount || 0}`} readOnly />
          </div>
          {/* Payment Method */}
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                fontWeight: "bold",
                display: "block",
                marginBottom: "8px",
              }}
            >
              Payment Method
            </label>
            <Radio.Group
              onChange={(e) => setPaymentMethod(e.target.value)}
              value={paymentMethod}
            >
              <Radio
                value="razorpay"
                className="border rounded-lg border-gray-400 p-2"
              >
                Pay Via Razor Pay
              </Radio>
              <Radio
                value="cash"
                className="border rounded-lg border-gray-400 p-2"
              >
                Pay Via Cash
              </Radio>
            </Radio.Group>
          </div>
          {/* Enter Amount */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontWeight: "bold", display: "block" }}>
              Enter The Amount
            </label>
            <div className="flex gap-4 items-center mt-6">
              {/* <p>Recommended : </p>
              <div className="flex gap-4">
                {recommendations.map((item, index) => (
                  <Packages
                    key={index}
                    onClick={() => setAmountToRecharge(item)}
                  >
                    + {item}
                  </Packages>
                ))}
              </div> */}
            </div>
            <div className="w-[100%]">
              <InputContainer>
                <input
                  type="number"
                  placeholder="In Rupees"
                  className="w-full focus:outline-none border-0"
                  value={amountToRecharge}
                  onChange={(e) => setAmountToRecharge(e.target.value)}
                />
                <p>In&nbsp;₹</p>
              </InputContainer>
            </div>
          </div>
        </div>
        {/* <p className="font-semibold text-xl">Make Payment</p> */}

        <div className="flex justify-end items-end gap-4 mt-2">
          <Button
            title={loading ? "loading.." : "Make Payment"}
            onClick={paymentHandler}
            disable={loading}
          />
        </div>
      </div>
    </Modal>
  );
}
