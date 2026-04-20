import { axiosInstance } from "@config/axiosconfig";
import useRazorpay from "react-razorpay";
import { GENERATE_ORDER, VERIFY_PAYMENT } from "../../config";
import Button from "./Button";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";
import { Input } from "../styled/StyledComponents";
import styled from "styled-components";
import { toast } from "react-toastify";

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

export default function PaymentGateway({ ELockerCollection }) {
  const [Razorpay] = useRazorpay();
  const [decodedToken, setDecodedToken] = useState(null);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const [amountToRecharge, setAmountToRecharge] = useState("");

  const notify = () => toast.warn("Enter a minimum amount of 1000!");

  const paymentHandler = async (e) => {
    if (amountToRecharge < 1000 || amountToRecharge === "") {
      notify()
    } else {
      try {
        const amount = amountToRecharge * 100; //In paise
        const currency = "INR";
        const receiptId = generateReceiptId();

        const formData = new URLSearchParams();
        formData.append("amount", amount);
        formData.append("receiptId", receiptId);
        formData.append("lab_uid", decodedToken.uid)

        const { data } = await axiosInstance.post(GENERATE_ORDER, formData);

        var options = {
          key: "rzp_test_JRLsJFbHzOO7CP",
          amount,
          currency,
          name: "Theranize",
          description: "Lab Recharge Transaction",
          image: "https://admin.theranize.com/assets/favicon-32x32-S4J0jfJU.png",
          order_id: data.data,

          handler: async function (response) {
            const formData = new FormData();

            formData.append("razorpay_order_id", response.razorpay_order_id);
            formData.append("razorpay_payment_id", response.razorpay_payment_id);
            formData.append("razorpay_signature", response.razorpay_signature);
            formData.append("lab_uid", decodedToken.uid);
            formData.append("amount", amountToRecharge);

            const { data } = await axiosInstance.post(VERIFY_PAYMENT, formData);

            if (data.status) {
              ELockerCollection();
              toast.success("Payment verified successfully!");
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
      } catch (error) {
        console.log(error)
      }
    }
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  return (
    <div className="mt-4">
      <p className='font-semibold text-xl'>Recharge Your Account</p>
      <div className="flex gap-4 items-center mt-6">
        <p>Recommended : </p>
        {recommendations.map(item => (
          <Packages onClick={() => setAmountToRecharge(item)}>
            + {item}
          </Packages>
        ))}
      </div>
      <div className="flex gap-4 mt-2">
        <div className="w-[30%]">
          <InputContainer>
            <input type="number" placeholder="In Rupees" className="w-full focus:outline-none border-0" value={amountToRecharge} onChange={(e) => setAmountToRecharge(e.target.value)} />
            <p>In&nbsp;₹</p>
          </InputContainer>
        </div>
        <Button title={"Recharge"} onClick={paymentHandler}  />
      </div>
      <p className="text-red-500 text-sm">The minimum recharge amount is Rs. 1000.*</p>
    </div>
  );
}