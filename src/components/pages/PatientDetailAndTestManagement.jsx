import React, { useState, useEffect } from "react";
import HorizontalLine from "../Universal/HorizontalLine";
import styled from "styled-components";
import Button from "../styled/Button";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import { addressLookup } from "../../utils/address";
import Spinner from "../Universal/Spinner";
import SearchTest from "../UI/tests/SearchTest";
import { Table, Modal, Spin, Tooltip } from "antd";
import Delete from "../../assets/icons/delete.svg";
import Label from "../styled/Label";
import Print from "../../assets/icons/print.svg";
import Reset from "../../assets/icons/reset.svg";
import ButtonUni from "../Universal/Button";
import { useForm } from "react-hook-form";
import { UserAuthError } from "../styled/UserAuthError";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ADD_LAB_PATIENT,
  GET_LAB_DOCTORS,
  GET_LAB_DEPARTMENTS,
  GET_LAB_CENTERS,
  SEND_OTP,
  GET_BASE64,
  GET_ENABLED_AUTHENTICATORS,
  EDIT_LAB_PATIENT_WHOLE_DETAILS,
  imageURL,
} from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import { toast } from "react-toastify";
import CheckRegisteredPatient from "../UI/patiententry/CheckRegisteredPatient";
import { PDFDownloadLink } from "@react-pdf/renderer";
import PatientDocumnet from "../Universal/PatientDocumnet";
import { ECharge } from "../../utils/eCharge";
import { DangerBadge, SuccessBadge } from "../Universal/Badges";
import { InfoCircleOutlined } from "@ant-design/icons";
import NewBill from "../Universal/NewBill";
import PackageList from "../UI/patiententry/PackageList";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";
import Refund from "../UI/tests/Refund";
import ConfirmationModal from "../Universal/ConfirmationModal";
import RefundReceipt from "../Universal/RefundReceipt";
import RefundSvg from "../../assets/confirmationicons/refund.svg";
import CancelBookingModal from "../UI/editbooking/CancelBookingModal";

const Select = styled.select`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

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

const notify = () => toast.success("Patient Registered successfully!");

const errorNotify = () => toast.error("Something went wrong. Try again later!");

const resetNotify = () => toast.success("Form reset successfully!");

const otpNotify = () => toast.success("OTP sent sucessfully!");

const otpVerify = () => toast.success("OTP Verified");
const otpVerifyError = () => toast.error("OTP not matching!");

const PatientDetailAndTestManagement = () => {
  const { state } = useLocation();

  const is_own_lab = state?.center_uid === "";
  const prevTests = is_own_lab
    ? state?.test_details?.map((test) => test?.test_uid)
    : [];
  const prevPackages = is_own_lab
    ? state?.package?.map((pack) => pack?.package_uid)
    : [];
  const prevAmount =
    state?.test_details?.reduce(
      (total, test) => total + Number(test?.test_price),
      0
    ) +
    state?.package?.reduce(
      (total, pack) => total + Number(pack?.package_price),
      0
    );

  const nameParts = state?.patient_details?.patient_name.split(" ");
  const salutation = nameParts[0];

  const [ECharges, setECharges] = useState(
    Number(state.transaction_details.e_locker_fee)
  );
  const currentDate = new Date().toISOString().split("T")[0];
  const [dob, setDob] = useState(state.patient_details.dob);
  const [age, setAge] = useState(state.patient_details.age);
  const [currentTime, setCurrentTime] = useState("");
  const [decodedToken, setDecodedToken] = useState(null);
  const [selectedState, setSelectedState] = useState("");
  const [data, setData] = useState(
    state.test_details.map((test) => {
      return {
        ...test,
        params: [],
      };
    })
  );

  const [selectedDate, setSelectedDate] = useState("");

  const [totalAmount, setTotalAmount] = useState(
    Number(state?.transaction_details?.total_amt)
  );
  const [concession, setConcession] = useState(
    state?.transaction_details?.concession
  );

  const [netAmount, setNetAmount] = useState(
    Number(state?.transaction_details?.net_pay)
  );

  const [homeCharges, setHomeCharges] = useState(
    Number(state?.transaction_details?.home_charges)
  );

  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [documentData, setDocumentData] = useState({
    appointment_remark: "",
    city: "",
    department: "",
    district: "",
    gender: "",
    mobile: "",
    email: "",
    patient_initial: "",

    first_name: "John",
    middle_name: "A.",
    last_name: "Doe",
    pincode: "",
    referred_by: "",
    street_address: "",
    is_registered: "",
    patient_uid: "",
    state: selectedState,
    have_abha_uid: false,
    abha_uid: null,
    dob: dob,
    age: "",
    cash: 0,
    upi: 0,
    lab_uid: "",
    lab_name: "",
    // center_uid: "",
    // lab_center_name: "",

    time_of_booking: currentTime,
    test: [],
    payment: {
      payment_date: "",
      home_charges: 0,
      test_count: 0,
      total_amt: 0,
      concession: 0,
      net_pay: 0,
      payment_mode: [],
    },
  });
  const [prefillData, setPreFillData] = useState({
    status: state.report_status,

    patient_uid: state.patient_uid,
    relation_uid: state.relation_uid,
    salutation: salutation,
    first_name: state.patient_details.first_name,
    middle_name: state.patient_details.middle_name,
    last_name: state.patient_details.last_name,
    // name: remainingName,
    gender: state.patient_details.gender,
    dob: state.patient_details.dob,
    age: state.patient_details.age,
    state: state.patient_details.state,
    district: state.patient_details.district,
    city: state.patient_details.city,
    pincode: state.patient_details.pincode,
    mobile: state.patient_details.mobile,
    address: state.patient_details.street_address,
    email: state.patient_details.email,
    department: state.department,
  });
  const [balance, setBalance] = useState(state?.transaction_details?.balance);
  const [balanceAfterEdit, setBalanceAfterEdit] = useState(
    state?.transaction_details?.balance
  );
  const [clonedBalances, setClonedBalances] = useState({
    balance,
    balanceAfterEdit,
  });
  const [open, setOpen] = useState(false);
  const [otp, setOTP] = useState("");
  const [getOTP, setGetOTP] = useState("");
  const [otpError, setOTPError] = useState("");
  const [otpStatus, setOTPStatus] = useState("");
  // const [otpLoading, setOTPLoading] = useState(false);
  // const [logo, setLogo] = useState("");
  const [authenticators, setAuthenticators] = useState([]);
  const [selectedPackage, setSelecetedPackage] = useState(state?.package || []);
  const [refundReason, setRefundReason] = useState("");
  const [refundTests, setRefundTests] = useState([]);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState({
    open: false,
    key: "",
    test_name: "",
  });
  const [refundAmount, setRefundAmount] = useState("");
  const [clonedRefunedAmount, setClonedRefunedAmount] = useState("");
  const [base64, setBase64] = useState("");
  const [isCancelBookingOpen, setIsCancelBookingOpen] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const navigate = useNavigate();

  // const handleCheckboxChange = (event) => {
  //   const { value, checked } = event.target;

  //   if (checked) {
  //     // If checkbox is checked, add its value to the selectedValues array
  //     setSelectedValues([...selectedValues, value]);
  //   } else {
  //     // If checkbox is unchecked, remove its value from the selectedValues array
  //     setSelectedValues(selectedValues.filter((item) => item !== value));
  //   }
  // };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm();

  const cash = watch("cash");
  const online = watch("online");
  const cash_to_send = watch("cash_to_send");
  const online_to_send = watch("online_to_send");
  const cancellation_charge = watch("cancellation_charge");

  const handleRemove = (key, type) => {
    if (type === "TEST") {
      // Remove the selected test from the list
      const newData = data.filter((item) => item.key !== key);

      // Calculate the new total amount of the remaining tests
      const testLeftAmount =
        newData.reduce((total, test) => total + Number(test?.test_price), 0) +
        selectedPackage.reduce(
          (total, pack) => total + Number(pack?.package_price),
          0
        );

      const removedTest = data.filter((item) => item.key === key)[0];
      if (prevTests?.includes(key)) {
        if (testLeftAmount - (cash + online) >= 0) {
          setBalance(testLeftAmount - (cash + online));
          setBalanceAfterEdit(testLeftAmount - (cash + online));
          setClonedBalances({
            balance: testLeftAmount - (cash + online),
            balanceAfterEdit: testLeftAmount - (cash + online),
          });
        } else {
          const totalRefund =
            Number(refundAmount) +
            (cash +
              online +
              Number(removedTest.test_price) -
              Number(totalAmount));

          let currentRefund =
            cash +
            online +
            Number(removedTest.test_price) -
            Number(totalAmount);

          let updatedCash = cash; // Current cash balance
          let updatedOnline = online; // Current online balance

          // Deduct from cash first
          if (currentRefund <= updatedCash) {
            updatedCash -= currentRefund;
            currentRefund = 0;
          } else {
            currentRefund -= updatedCash;
            updatedCash = 0;
          }

          // Deduct remaining refund from online
          if (currentRefund > 0) {
            if (currentRefund <= updatedOnline) {
              updatedOnline -= currentRefund;
              currentRefund = 0;
            } else {
              currentRefund -= updatedOnline;
              updatedOnline = 0;
            }
          }

          // Update balances
          setValue("cash", updatedCash);
          setValue("online", updatedOnline);

          // Log warning if refund couldn't be fully processed
          if (currentRefund > 0) {
            console.warn(
              `Refund of ${totalRefund} couldn't be processed due to insufficient balance.`
            );
            return;
          }

          // setRefundAmount(totalRefund);
          setClonedRefunedAmount(totalRefund);
        }

        setData(newData);
        setRefundTests((prevData) => [...prevData, removedTest]);
        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
      } else {
        setData(newData);
        let testPrice = Number(removedTest.test_price);
        if (refundTests.length > 0 && refundAmount !== 0) {
          let refund = refundAmount;

          if (refund > testPrice) {
            setRefundAmount(refund + testPrice);
            setValue("cash", cash - testPrice);
          } else {
            setRefundAmount(0);
            setValue("cash", cash - (testPrice - refund));
          }
        }
        if (balance < testPrice) {
          testPrice -= balance;
          setValue("cash", cash - testPrice);
          setRefundAmount(refundAmount + testPrice);
        } else {
          setBalance(balance - testPrice);
          setBalanceAfterEdit(balance - testPrice);
          setClonedBalances({
            balance: balance - testPrice,
            balanceAfterEdit: balance - testPrice,
          });
        }
        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
      }
    } else {
      const packData = selectedPackage.filter((item) => item.key !== key);

      const testLeftAmount =
        data.reduce((total, test) => total + Number(test?.test_price), 0) +
        packData.reduce(
          (total, pack) => total + Number(pack?.package_price),
          0
        );

      const removedPackage = selectedPackage.filter(
        (item) => item.key === key
      )[0];
      if (prevPackages?.includes(key)) {
        if (testLeftAmount - (cash + online) >= 0) {
          setBalance(testLeftAmount - (cash + online));
          setBalanceAfterEdit(testLeftAmount - (cash + online));
          setClonedBalances({
            balance: testLeftAmount - (cash + online),
            balanceAfterEdit: testLeftAmount - (cash + online),
          });
        } else {
          const totalRefund =
            Number(refundAmount) +
            (cash +
              online +
              Number(removedPackage.package_price) -
              Number(totalAmount));

          let currentRefund =
            cash +
            online +
            Number(removedPackage.package_price) -
            Number(totalAmount);

          let updatedCash = cash; // Current cash balance
          let updatedOnline = online; // Current online balance

          // Deduct from cash first
          if (currentRefund <= updatedCash) {
            updatedCash -= currentRefund;
            currentRefund = 0;
          } else {
            currentRefund -= updatedCash;
            updatedCash = 0;
          }

          // Deduct remaining refund from online
          if (currentRefund > 0) {
            if (currentRefund <= updatedOnline) {
              updatedOnline -= currentRefund;
              currentRefund = 0;
            } else {
              currentRefund -= updatedOnline;
              updatedOnline = 0;
            }
          }

          // Update balances
          setValue("cash", updatedCash);
          setValue("online", updatedOnline);

          // Log warning if refund couldn't be fully processed
          if (currentRefund > 0) {
            console.warn(
              `Refund of ${totalRefund} couldn't be processed due to insufficient balance.`
            );
            return;
          }

          // setRefundAmount(totalRefund);
          setClonedRefunedAmount(totalRefund);
        }

        setSelecetedPackage(packData);
        setRefundTests((prevData) => [
          ...prevData,
          {
            key: removedPackage.key,
            testname: removedPackage.package_name,
            test_price: removedPackage.package_price,
            concession_applicable: removedPackage.concession_applicable,
          },
        ]);
        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
      } else {
        setSelecetedPackage(packData);
        let removedPrice = Number(removedPackage.package_price);

        if (balance < removedPrice) {
          removedPrice -= balance;
          setValue("cash", cash - removedPrice);
          setRefundAmount(refundAmount + removedPrice);
        } else {
          setBalance(balance - removedPrice);
          setBalanceAfterEdit(balance - removedPrice);
          setClonedBalances({
            balance: balance - removedPrice,
            balanceAfterEdit: balance - removedPrice,
          });
        }

        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
      }
    }
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
      width: 2,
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
          {/* {record.params.map((param) => (
                <p key={param.id} className="gray-text">{param.parameter}</p>
              ))} */}
        </div>
      ),
      width: 1000,
    },
    // {
    //   title: <p className="text-center">Parameter Details</p>,
    //   render: (_, record) => (
    //     <Tooltip placement="top" title={
    //       record.params.map((param) => (
    //         <p key={param.id} className="gray-text">{param.parameter}</p>
    //       ))
    //     }>
    //       <InfoCircleOutlined className="text-lg cursor-pointer flex justify-center" />
    //     </Tooltip>
    //   )
    // },
    {
      title: "Price",
      dataIndex: "test_price",
      render: (text) => (
        <p>₹ {text}</p>
        // <>
        //   <div className="flex gap-2 items-center">
        //     <p>₹</p>
        //     <Input
        //       type="number"
        //       className="focus:outline-none flex-grow"
        //       value={record.test_price}
        //       onChange={(e) => handlePriceChange(record.key, e.target.value)}
        //     />
        //   </div>
        // </>
      ),
      width: 150,
    },
    {
      title: "Discount",
      dataIndex: "concession_applicable",
      render: (text, record) =>
        text ? (
          <div className="w-32">
            <SuccessBadge title={"Applied"} />
          </div>
        ) : (
          <div className="w-32">
            <DangerBadge title={"Not Applied"} />
          </div>
        ),
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, record) => (
        <div className="flex justify-center items-center">
          <img
            src={Delete}
            alt=""
            className="cursor-pointer"
            onClick={() =>
              prevTests?.includes(record.key)
                ? setIsConfirmationModalOpen({
                    open: true,
                    key: record.key,
                    test_name: record.testname,
                    type: "TEST",
                  })
                : handleRemove(record.key, "TEST")
            }
          />
        </div>
      ),
    },
  ];

  const packageColumns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
      width: 2,
    },
    {
      title: "Package Name",
      dataIndex: "package_name",
      render: (text, record) => (
        <div>
          <p className="font-bold">{text}</p>
        </div>
      ),
      width: 1000,
    },
    {
      title: "Price",
      dataIndex: "package_price",
      render: (_, record) => (
        <>
          <div className="flex gap-2 items-center">
            <p>₹ {record.package_price}</p>
            {/* <Input
              type="number"
              className="focus:outline-none flex-grow"
              value={record.package_price}
              onChange={(e) => handlePriceChange(record.key, e.target.value)}
            /> */}
          </div>
        </>
      ),
      width: 150,
    },
    {
      title: "Discount",
      render: () => (
        <div className="w-32">
          {" "}
          <DangerBadge title={"Not applicable"} />
        </div>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, record) => (
        <>
          <div className="flex  justify-center items-center">
            <img
              src={Delete}
              alt=""
              className="cursor-pointer "
              onClick={() =>
                prevPackages?.includes(record.key)
                  ? setIsConfirmationModalOpen({
                      open: true,
                      key: record.key,
                      test_name: record.package_name,
                      type: "PACKAGE",
                    })
                  : handleRemove(record.key, "PACKAGE")
              }
            />
          </div>
        </>
      ),
    },
  ];

  const handleDobChange = (e) => {
    const newDob = e.target.value;
    setDob(newDob);
    const newAge = calculateAge(newDob);
    setAge(newAge);
  };

  const handleAgeChange = (e) => {
    const newAge = e.target.value;
    if (!isNaN(newAge)) {
      setAge(newAge);
      const newDob = calculateDobFromAge(newAge);
      setDob(newDob.toISOString().split("T")[0]);
    }
  };

  const calculateDobFromAge = (age) => {
    const currentDate = new Date();
    const yearOfBirth = currentDate.getFullYear() - age;
    return new Date(yearOfBirth, 0, 1); // January 1st of the calculated year
  };

  const calculateAge = (dob) => {
    const selectedDate = new Date(dob);
    const currentDate = new Date();
    let calculatedAge = currentDate.getFullYear() - selectedDate.getFullYear();
    const monthDiff = currentDate.getMonth() - selectedDate.getMonth();
    const dayDiff = currentDate.getDate() - selectedDate.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      calculatedAge--;
    }

    return calculatedAge;
  };

  const getCurrentTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const handleStateChange = (event) => {
    const newState = event.target.value;
    setSelectedState(newState);
  };

  const onConcessionChange = (val, totalAmount) => {
    setConcession(val);
    if (val.includes("%")) {
      // Out lab Charges
      let outLabCharges = 0;
      if (data.length) {
        const outLabTests = data.filter((item) => item.is_out_lab);
        for (let i = 0; i < outLabTests.length; i++) {
          outLabCharges += Number(outLabTests[i].test_price);
        }
      }

      // If it's a percentage, calculate the amount to subtract from the total
      const percent = parseInt(val, 10); // Extract the percentage value
      setNetAmount(
        Math.floor(
          totalAmount +
            Number(homeCharges) -
            Number(((totalAmount - outLabCharges) * percent) / 100)
        )
      );

      setBalance(
        Math.floor(
          totalAmount +
            Number(homeCharges) -
            Number(((totalAmount - outLabCharges) * percent) / 100)
        )
      );
      setBalanceAfterEdit(
        Math.floor(
          totalAmount +
            Number(homeCharges) -
            Number(((totalAmount - outLabCharges) * percent) / 100)
        )
      );
      setClonedBalances({
        balance: Math.floor(
          totalAmount +
            Number(homeCharges) -
            Number(((totalAmount - outLabCharges) * percent) / 100)
        ),
        balanceAfterEdit: Math.floor(
          totalAmount +
            Number(homeCharges) -
            Number(((totalAmount - outLabCharges) * percent) / 100)
        ),
      });
    } else {
      // If it's a fixed amount, directly use it as the concession
      setNetAmount(totalAmount + Number(homeCharges) - Number(val));
      setBalance(totalAmount + Number(homeCharges) - Number(val));
      setBalanceAfterEdit(totalAmount + Number(homeCharges) - Number(val));
      setClonedBalances({
        balance: totalAmount + Number(homeCharges) - Number(val),
        balanceAfterEdit: totalAmount + Number(homeCharges) - Number(val),
      });
    }
  };

  const onHomeChargeChange = (e) => {
    setHomeCharges(e.target.value);
    if (concession.includes("%")) {
      // Out lab Charges
      let outLabCharges = 0;
      if (data.length) {
        const outLabTests = data.filter((item) => item.is_out_lab);
        for (let i = 0; i < outLabTests.length; i++) {
          outLabCharges += Number(outLabTests[i].test_price);
        }
      }

      const percent = parseInt(concession, 10); // Extract the percentage value
      setNetAmount(
        totalAmount +
          ECharges +
          Number(e.target.value) -
          Number(((totalAmount - outLabCharges) * percent) / 100)
      );
      setBalance(
        totalAmount +
          ECharges +
          Number(e.target.value) -
          Number(((totalAmount - outLabCharges) * percent) / 100)
      );
      setBalanceAfterEdit(
        totalAmount +
          ECharges +
          Number(e.target.value) -
          Number(((totalAmount - outLabCharges) * percent) / 100)
      );
      setClonedBalances({
        balance:
          totalAmount +
          ECharges +
          Number(e.target.value) -
          Number(((totalAmount - outLabCharges) * percent) / 100),
        balanceAfterEdit:
          totalAmount +
          ECharges +
          Number(e.target.value) -
          Number(((totalAmount - outLabCharges) * percent) / 100),
      });
    } else {
      console.log(totalAmount, Number(e.target.value), Number(concession));
      setNetAmount(totalAmount + Number(e.target.value) - Number(concession));
      setBalance(totalAmount + Number(e.target.value) - Number(concession));
      setBalanceAfterEdit(
        totalAmount + Number(e.target.value) - Number(concession)
      );
      setClonedBalances({
        balance: totalAmount + Number(e.target.value) - Number(concession),
        balanceAfterEdit:
          totalAmount + Number(e.target.value) - Number(concession),
      });
    }
  };

  const getDoctors = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DOCTORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDoctors(data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAuthenticators = async (decoded) => {
    try {
      const { data } = await axiosInstance.get(GET_ENABLED_AUTHENTICATORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setAuthenticators(
          data.data.filter(
            (item) => item.authenticator_uid === decoded.user_uid
          )
        );
      } else {
        console.log(data);
        setAuthenticators([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmitForm = (values) => {
    setIsLoading(true);

    // const [centerName, centerId, centerAddress] = values.center.split("~");

    const remoteOutlabTests = data.filter((item) => item.is_remote_outlab);
    const inLabTests = data.filter(
      (item) => !item.is_out_lab && !item.is_remote_outlab
    );
    const outLabTests = data.filter((item) => item.is_out_lab);

    const testPriceBreakdown = {
      inlab: inLabTests.map((test) => {
        return {
          test_uid: test.key,
          price: test.test_price,
          test_name: test.testname,
          lab_uid: test.lab_uid,
        };
      }),
      remote_outlab: remoteOutlabTests.map((test) => {
        return {
          test_uid: test.key,
          price: test.test_price,
          test_name: test.testname,
          lab_uid: test.lab_uid,
        };
      }),
      package: selectedPackage.map((pack) => {
        return {
          package_uid: pack.package_uid,
          package_price: pack.package_price,
          package_name: pack.package_name,
          lab_uid: decodedToken.uid,
        };
      }),
      outlab: outLabTests.map((test) => {
        return {
          test_uid: test.key,
          price: test.test_price,
          test_name: test.testname,
          lab_uid: test.lab_uid,
        };
      }),
    };

    const postData = {
      patient_uid: state.patient_details.patient_uid,
      appointment_remark: values.appointment_remark,
      city: values.city,
      department: values.department
        ? values.department
        : prefillData.department,
      district: values.district,
      gender: values.gender,
      mobile: values.mobile,
      patient_initial: values.patient_initial,
      first_name: values.first_name,
      middle_name: values.middle_name,
      last_name: values.last_name,
      pincode: values.pincode,
      street_address: values.street_address,
      state: prefillData.state !== "" ? prefillData.state : selectedState,
      have_abha_uid: false,
      abha_uid: null,
      dob: dob,
      age: age,
      email: values.email,
      is_phlebo_assigned: false,
      report_uid: state.report_uid,
      transaction_uid: state.transaction_details.transaction_uid,
      registered_by: state?.registered_by,
      time_of_booking: state.time_of_booking,
      referred_by: state.referred_by,
      test: inLabTests.map((item) => item.key),
      outlab: data.reduce((outLab, item) => {
        if (item.is_out_lab) {
          const labId = item.lab_uid;
          const testId = item.key;

          if (outLab[labId]) {
            outLab[labId].push(testId);
          } else {
            outLab[labId] = [testId];
          }
        }
        return outLab;
      }, {}),
      remote_outlab: remoteOutlabTests.map((item) => item.key),
      package: selectedPackage.map((item) => item.package_uid),

      e_locker_fee: ECharges,

      payment: {
        payment_date: selectedDate,
        home_charges: homeCharges,
        test_count: data.length,
        test_amt: totalAmount,
        total_amt: totalAmount + Number(homeCharges),
        concession: concession,
        net_pay: netAmount,
        balance: balance,
        payment_mode: {
          CASH: values.cash,
          ONLINE: values.online,
        },
        package_count: selectedPackage.length,
        remote_outlab_count: remoteOutlabTests.length,
        test_price_breakdown: testPriceBreakdown,
      },

      refund: {
        refund_tests: refundTests.map((item) => {
          return {
            test_uid: item.key,
            testname: item.test_name || item.testname,
            test_price: item.test_price,
          };
        }),
        refund_reason: refundReason,
        cancellation_charge: cancellation_charge,
        refund_amount: refundAmount,
      },
    };

    const postLabPatient = async () => {
      try {
        const { data: apidata } = await axiosInstance.post(
          EDIT_LAB_PATIENT_WHOLE_DETAILS,
          postData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (apidata.status) {
          notify();
          if (is_own_lab) {
            const selectedDoctor = doctors.find(
              (doctor) => doctor.doctor_uid === values.referred_by
            );

            setDocumentData({
              ...documentData,
              ...postData,
              test: data,
              cash: values.cash,
              mobile: prefillData.mobile,
              upi: values.online,
              referred_by: selectedDoctor ? selectedDoctor.doctor_name : "SELF",
              package: selectedPackage,
              patient_uid: state.patient_details.patient_uid,
              lab_uid: decodedToken.uid,
              barcode: base64,
            });
            setOpen(true);
          } else {
            navigate("/editbooking");
          }
        } else {
          errorNotify();
        }
      } catch (error) {
        console.log(error);
        errorNotify();
      } finally {
        setIsLoading(false);
      }
    };

    postLabPatient();
  };

  useEffect(() => {
    const initializeData = async () => {
      // Convert Barcode to Base64
      const base64New = await BarcodeToBase64(
        state.patient_details.patient_uid
      );
      setBase64(base64New);

      const getCurrentDate = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };

      const getCurrentTime = () => {
        const now = new Date();
        return now.toTimeString().split(" ")[0]; // Extracts time as HH:MM:SS
      };

      setSelectedDate(getCurrentDate());
      setCurrentTime(getCurrentTime());
      setValue("referred_by", state.referred_by);
      setValue(
        "cash",
        Number(state?.transaction_details?.payment_mode?.CASH || 0)
      );
      setValue(
        "online",
        Number(state?.transaction_details?.payment_mode?.ONLINE || 0)
      );
      setValue("cancellation_charge", 0);
    };

    initializeData();
  }, []);

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);

      setDocumentData({
        ...documentData,
        lab_name: decoded.lab_name,
        lab_uid: decoded.uid,
        lab_phone: decoded.phone,
        lab_state: decoded.state,
        lab_district: decoded.district,
        lab_address: decoded.address,
        lab_email: decoded.email,
      });

      // getDeptApi();
      getDoctors();
      // getLabApi();
      // getbase64();
      fetchAuthenticators(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    let total = 0;
    let totalConcessedTests = 0;
    let inLabTestWithoutConcession = 0;

    if (data.length) {
      for (let i = 0; i < data.length; i++) {
        total += Number(data[i].test_price);
        if (data[i].concession_applicable) {
          inLabTestWithoutConcession += data[i].test_price;
          totalConcessedTests++;
        }

        if (!prevTests.includes(data[i].key)) {
          if (refundTests.length > 0 && refundAmount !== 0) {
            const testPrice = Number(data[i].test_price);
            let refund = refundAmount;

            if (refund > testPrice) {
              setRefundAmount(refund - testPrice);
              setClonedRefunedAmount(refund - testPrice);
              setValue("cash", cash + testPrice);
            } else {
              setRefundAmount(0);
              setClonedRefunedAmount(0);
              setValue("cash", cash + (testPrice - refund));
            }
          }
        }
      }
    }

    if (selectedPackage.length) {
      for (let i = 0; i < selectedPackage.length; i++) {
        total += Number(selectedPackage[i].package_price);
        if (selectedPackage[i].concession_applicable) {
          totalConcessedTests++;
        }

        if (!prevPackages.includes(selectedPackage[i].key)) {
          if (refundTests.length > 0 && refundAmount !== 0) {
            const testPrice = Number(selectedPackage[i].package_price);
            let refund = refundAmount;

            if (refund > testPrice) {
              setRefundAmount(refund - testPrice);
              setClonedRefunedAmount(refund - testPrice);
              setValue("cash", cash + testPrice);
            } else {
              setRefundAmount(0);
              setClonedRefunedAmount(0);
              setValue("cash", cash + refund);
            }
          }
        }
      }
    }

    const finalTotal = total + ECharges;

    if (concession.includes("%")) {
      const percent = parseInt(concession, 10);
      setNetAmount(
        finalTotal -
          Math.floor((finalTotal * percent) / 100) +
          Number(homeCharges)
      );
    } else {
      setNetAmount(finalTotal - Number(concession) + Number(homeCharges));
    }

    setTotalAmount(finalTotal);

    if (!data.length && !selectedPackage.length) {
      const chargesOnly = Number(ECharges);
      setTotalAmount(chargesOnly);
      setNetAmount(chargesOnly - Number(concession));
      setBalance(chargesOnly - Number(concession));
      setBalanceAfterEdit(chargesOnly - Number(concession));
      setClonedBalances({
        balance: chargesOnly - Number(concession),
        balanceAfterEdit: chargesOnly - Number(concession),
      });
    }
  }, [data, selectedPackage, ECharges]);

  useEffect(() => {
    if (!isNaN(cash) || !isNaN(online)) {
      setBalance(netAmount - cash - online);
      setBalanceAfterEdit(netAmount - cash - online);
      setClonedBalances({
        balance: netAmount - cash - online,
        balanceAfterEdit: netAmount - cash - online,
      });
    }
  }, [netAmount]);

  useEffect(() => {
    setBalance(balanceAfterEdit - cash_to_send - online_to_send);
  }, [cash_to_send, online_to_send]);

  useEffect(() => {
    if (!clonedRefunedAmount && !cancellation_charge) return;

    if (clonedRefunedAmount > cancellation_charge) {
      setRefundAmount(clonedRefunedAmount - cancellation_charge);
      setBalance(clonedBalances.balance);
      setBalanceAfterEdit(clonedBalances.balanceAfterEdit);
    } else {
      const remaining = cancellation_charge - clonedRefunedAmount;
      setRefundAmount(0);
      setBalance(clonedBalances.balance + remaining);
      setBalanceAfterEdit(clonedBalances.balanceAfterEdit + remaining);
    }
  }, [cancellation_charge, clonedRefunedAmount]);

  const PaidAmount =
    Number(state?.transaction_details?.payment_mode?.CASH) +
    Number(state?.transaction_details?.payment_mode?.ONLINE);

  const amountLabel =
    PaidAmount > cancellation_charge
      ? "Refund Amount :"
      : "Amount to be Collected:";

  return (
    <div className=" px-12 bg-white">
      {isLoading ? (
        <div className="pt-16 bg-white">
          <Spinner />
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit(onSubmitForm)} className="mt-4">
            <p className="font-bold text-lg">Patient Basic Details</p>
            <HorizontalLine />
            <div className="flex flex-wrap gap-8 mt-4">
              {/* Salutation */}
              <div>
                <label htmlFor="salutation" className="gray-text ps-2">
                  Salutation
                </label>
                <br />
                <Select
                  id="salutation"
                  className="focus:outline-none"
                  defaultValue={prefillData.salutation || ""}
                  {...register("patient_initial", {
                    required: !prefillData.salutation,
                  })}
                >
                  <option value="" disabled>
                    Select Salutation
                  </option>
                  <option value="Mr.">Mr.</option>
                  <option value="Mrs.">Mrs.</option>
                  <option value="Ms.">Ms.</option>
                </Select>
                {errors.patient_initial && (
                  <UserAuthError>Please select salutation</UserAuthError>
                )}
              </div>

              <div className="flex-grow">
                <label htmlFor="first_name" className="gray-text ps-2">
                  Enter Patient First Name*
                </label>
                <br />
                <Input
                  id="first_name"
                  type="text"
                  placeholder="Enter Patient First Name"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.first_name || ""}
                  {...register("first_name", {
                    required: !prefillData.first_name,
                  })}
                />
                {errors.first_name && (
                  <UserAuthError>Please enter first name</UserAuthError>
                )}
              </div>

              <div className="flex-grow">
                <label htmlFor="middle_name" className="gray-text ps-2">
                  Enter Patient Middle Name
                </label>
                <br />
                <Input
                  id="middle_name"
                  type="text"
                  placeholder="Enter Patient Middle Name"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.middle_name || ""}
                  {...register("middle_name")}
                />
              </div>

              <div className="flex-grow">
                <label htmlFor="last_name" className="gray-text ps-2">
                  Enter Patient Last Name*
                </label>
                <br />
                <Input
                  id="last_name"
                  type="text"
                  placeholder="Enter Patient Last Name"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.last_name || ""}
                  {...register("last_name", {
                    required: !prefillData.last_name,
                  })}
                />
                {errors.last_name && (
                  <UserAuthError>Please enter last name</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="gender" className="gray-text ps-2">
                  Gender
                </label>
                <br />
                <Select
                  id="gender"
                  className="focus:outline-none"
                  defaultValue={prefillData.gender || ""}
                  {...register("gender", {
                    required: !prefillData.gender,
                  })}
                >
                  <option value="" disabled>
                    Select Gender
                  </option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
                {errors.gender && (
                  <UserAuthError>Please select gender</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="dob" className="gray-text ps-2">
                  DOB
                </label>
                <br />
                <Input
                  id="dob"
                  type="date"
                  max={currentDate}
                  value={dob}
                  onChange={handleDobChange}
                  className="focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="age" className="gray-text ps-2">
                  Age (In Years)
                </label>
                <br />
                <Input
                  id="age"
                  type="number"
                  value={age}
                  onChange={handleAgeChange}
                  placeholder="Enter age"
                  className="focus:outline-none w-fit"
                />
              </div>
            </div>

            <p className="font-bold text-lg mt-4">Address and Contact</p>
            <HorizontalLine />

            <div className="flex flex-wrap gap-8 mt-4">
              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Select State
                </label>{" "}
                <br />
                <Select
                  className="focus:outline-none w-full"
                  onChange={(e) => handleStateChange(e)}
                >
                  <option value="" className="hidden">
                    Select State
                  </option>
                  {Object.keys(addressLookup).map((state) => (
                    <option
                      key={state}
                      value={state}
                      selected={prefillData.state === state}
                    >
                      {state}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Select District
                </label>{" "}
                <br />
                <Select
                  className="focus:outline-none w-full"
                  {...register("district", {
                    required: prefillData.district !== "" ? false : true,
                  })}
                >
                  <option value="" className="hidden">
                    Select District
                  </option>
                  {selectedState &&
                    Object.keys(addressLookup[selectedState]).map(
                      (district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      )
                    )}
                  {prefillData.state !== "" &&
                    Object?.keys(addressLookup[prefillData.state])?.map(
                      (district) => (
                        <option
                          key={district}
                          value={district}
                          selected={prefillData.district === district}
                        >
                          {district}
                        </option>
                      )
                    )}
                </Select>
                {errors.district && (
                  <UserAuthError>Please select district</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  City
                </label>{" "}
                <br />
                <Input
                  type="text"
                  placeholder="Enter City"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.city}
                  {...register("city", {
                    required: prefillData.city !== "" ? false : true,
                  })}
                />
                {errors.city && (
                  <UserAuthError>Please enter city</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Pincode
                </label>{" "}
                <br />
                <Input
                  type="text"
                  placeholder="Enter Pincode"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.pincode}
                  {...register("pincode", {
                    required: prefillData.pincode !== "" ? false : true,
                  })}
                />
                {errors.pincode && (
                  <UserAuthError>Please enter pincode</UserAuthError>
                )}
              </div>

              <div className="">
                {getOTP === "" ? (
                  <div>
                    <label htmlFor="" className="gray-text ps-2">
                      Enter Mobile Number
                    </label>
                    <br />
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="Enter Phone Number"
                        className="focus:outline-none w-full"
                        defaultValue={prefillData.mobile}
                        disabled
                        {...register("mobile", {
                          required: prefillData.mobile !== "" ? false : true,
                          pattern: {
                            value: /^[6-9]\d{9}$/,
                            message: "Please enter a valid Indian phone number",
                          },
                          maxLength: 10,
                        })}
                      />
                    </div>

                    {errors.mobile && (
                      <UserAuthError>Please enter a valid number</UserAuthError>
                    )}
                    {otpError === "Enter valid number" && (
                      <UserAuthError>Please enter a valid number</UserAuthError>
                    )}
                  </div>
                ) : (
                  <div>
                    <label htmlFor="" className="gray-text">
                      Enter OTP
                    </label>
                    <br />
                    <div className="flex gap-2">
                      <div className="flex flex-col gap-2">
                        <Input
                          type="number"
                          placeholder="Enter OTP"
                          className="focus:outline-none w-full h-max"
                          value={otp}
                          onChange={(e) => setOTP(e.target.value)}
                        />
                        {otpStatus === false && (
                          <UserAuthError>Invalid OTP</UserAuthError>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <ButtonUni
                          title={"Change Number"}
                          background={"#15C2D5"}
                          type={"button"}
                          onClick={() => setGetOTP("")}
                        />
                        <ButtonUni
                          title={otpStatus ? "Verified" : "Verify"}
                          background={"#15C2D5"}
                          type={"button"}
                          onClick={() => {
                            if (Number(otp) === getOTP) {
                              setOTPStatus(true);
                              otpVerify();
                            } else {
                              setOTPStatus(false);
                              otpVerifyError();
                            }
                          }}
                          disable={otpStatus}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Street Address
                </label>{" "}
                <br />
                <Input
                  type="text"
                  placeholder="Enter Email"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.address}
                  {...register("street_address", {
                    required: prefillData.mobile !== "" ? false : true,
                  })}
                />
                {errors.street_address && (
                  <UserAuthError>Please enter address</UserAuthError>
                )}
              </div>
              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Email (Optional)
                </label>{" "}
                <br />
                <Input
                  type="email"
                  placeholder="Enter Email"
                  className="focus:outline-none w-fit"
                  defaultValue={prefillData.email}
                  {...register("email", {
                    required: prefillData.mobile !== "" ? false : true,
                  })}
                />
              </div>

              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Address
                </label>{" "}
                <br />
                <Input
                  type="text"
                  placeholder="Enter Address Here"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.address}
                  {...register("street_address", {
                    required: prefillData.mobile !== "" ? false : true,
                  })}
                />
                {errors.street_address && (
                  <UserAuthError>Please enter address</UserAuthError>
                )}
              </div>
            </div>

            <div className=" bg-white mt-4">
              <div>
                <SearchTest
                  data={data}
                  setData={setData}
                  authToken={authToken}
                  center_uid={state.center_uid}
                  isCenterSelected={!is_own_lab}
                />
              </div>

              <div className="flex gap-4 items-center mb-8 mt-2">
                <p>Packages: </p>
                <PackageList
                  data={selectedPackage}
                  setSelecetedPackage={setSelecetedPackage}
                />
              </div>

              <div className="flex justify-between items-center">
                <p className="font-bold text-xl mt-4">Test Preview</p>
                <ButtonUni
                  title={"Cancel Booking"}
                  type="button"
                  style={{ backgroundColor: "#D75252" }}
                  onClick={() => setIsCancelBookingOpen(true)}
                />
              </div>
              <HorizontalLine />

              <Table
                columns={columns}
                dataSource={data}
                className="mt-4 custom-table"
                pagination={false}
                style={{ width: "100%" }}
              />

              <p className="font-bold text-xl mt-4">Package Preview</p>
              <HorizontalLine />

              <Table
                columns={packageColumns}
                dataSource={selectedPackage}
                pagination={false}
                className="mt-4"
                style={{ width: "100%" }}
              />

              {refundTests.length > 0 && (
                <Refund
                  setRefundReason={setRefundReason}
                  refundTests={refundTests}
                  refundReason={refundReason}
                />
              )}

              {is_own_lab ? (
                <div>
                  <div className="mt-4 flex justify-end">
                    <div className="w-1/2">
                      {/* Payment Details */}
                      <p className="font-bold text-xl">Payment Details</p>
                      <HorizontalLine />

                      {/* Table Container for Responsiveness */}
                      <div className="w-full overflow-x-auto">
                        <table className="w-full table-fixed border-collapse">
                          {/* Define Column Widths */}
                          <colgroup>
                            <col style={{ width: "33%" }} />
                            <col style={{ width: "10%" }} />
                            <col style={{ width: "57%" }} />
                          </colgroup>

                          <tbody>
                            {/* Test Amount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Test Amount" />
                              </td>
                              <td className="p-2 text-center"></td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={totalAmount - ECharges}
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* E Locker */}
                            <tr>
                              <td className="p-2">
                                <Label title="E Locker" />
                              </td>
                              <td className="p-2 text-center"></td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={ECharges}
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* Home Collection Charge */}
                            <tr>
                              <td className="p-2">
                                <Label title="Home Collection Charge" />
                              </td>
                              <td className="p-2 text-center"></td>
                              <td className="p-2">
                                <InputContainer>
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={homeCharges}
                                    onChange={(e) => onHomeChargeChange(e)}
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* Total Amount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Total Amount" />
                              </td>
                              <td className="p-2 text-center">
                                <Tooltip
                                  title="Test Amount + E Locker + Home Collection Charge"
                                  className="cursor-pointer"
                                >
                                  <InfoCircleOutlined />
                                </Tooltip>
                              </td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={
                                      Number(homeCharges) + Number(totalAmount)
                                    }
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* Test Discount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Test Discount (In ₹ or %)" />
                              </td>
                              <td className="p-2 text-center">
                                <Tooltip
                                  title="Discount will be applied on test amount only"
                                  className="cursor-pointer"
                                >
                                  <InfoCircleOutlined />
                                </Tooltip>
                              </td>
                              <td className="p-2">
                                <InputContainer>
                                  <input
                                    className="w-full focus:outline-none border-0"
                                    onChange={(e) =>
                                      onConcessionChange(
                                        e.target.value,
                                        totalAmount
                                      )
                                    }
                                    value={concession}
                                  />
                                  <p className="whitespace-nowrap opacity-0">
                                    In ₹
                                  </p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* Net Amount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Net Amount" />
                              </td>
                              <td className="p-2 text-center">
                                <Tooltip
                                  title="Total Amount - Test Discount"
                                  className="cursor-pointer"
                                >
                                  <InfoCircleOutlined />
                                </Tooltip>
                              </td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={netAmount}
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {/* Paid Amount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Paid Amount" />
                              </td>
                              <td className="p-2 text-center"></td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={
                                      Number(
                                        state?.transaction_details?.net_pay
                                      ) -
                                      Number(
                                        state?.transaction_details?.balance
                                      )
                                    }
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>

                            {refundTests.length > 0 && (
                              <>
                                <tr>
                                  <td className="p-2">
                                    <Label title="Cancellation Charge (Optional)" />
                                  </td>
                                  <td className="p-2"></td>
                                  <td className="p-2">
                                    <InputContainer>
                                      <input
                                        className="w-full focus:outline-none border-0"
                                        placeholder="Enter Cancellation Charge"
                                        {...register("cancellation_charge")}
                                      />
                                      <p>In&nbsp;₹</p>
                                    </InputContainer>
                                  </td>
                                </tr>

                                <tr>
                                  <td className="p-2">
                                    <Label title="Refund Amount" />
                                  </td>
                                  <td className="p-2 text-center"></td>
                                  <td className="p-2">
                                    <InputContainer
                                      style={{ background: "#e9e9e9" }}
                                    >
                                      <input
                                        type="number"
                                        className="w-full focus:outline-none border-0"
                                        value={refundAmount}
                                        disabled
                                      />
                                      <p>In&nbsp;₹</p>
                                    </InputContainer>
                                  </td>
                                </tr>
                              </>
                            )}

                            {/* Paid Amount */}
                            <tr>
                              <td className="p-2">
                                <Label title="Balance Amount" />
                              </td>
                              <td className="p-2 text-center"></td>
                              <td className="p-2">
                                <InputContainer
                                  style={{ background: "#e9e9e9" }}
                                >
                                  <input
                                    type="number"
                                    className="w-full focus:outline-none border-0"
                                    value={balanceAfterEdit}
                                    disabled
                                  />
                                  <p>In&nbsp;₹</p>
                                </InputContainer>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 flex gap-8">
                    <div className="flex-grow">
                      <p className="font-bold text-xl ">Payment Modes</p>
                      <HorizontalLine />

                      <div className="flex flex-wrap gap-4 mt-4">
                        <div className="flex-grow">
                          <Label title="Cash" />

                          <Input
                            placeholder="Enter Cash"
                            type="number"
                            className="w-full focus:outline-none"
                            {...register("cash_to_send")}
                          />
                        </div>

                        <div className="flex-grow">
                          <Label title="Online" />

                          <Input
                            placeholder="Enter UPI Amount"
                            type="number"
                            className="w-full focus:outline-none"
                            {...register("online_to_send")}
                          />
                        </div>

                        {/* {refundTests.length > 0 && (
                          <div className="flex-grow">
                            <Label title="Previous Amount" />
                            <InputContainer
                              style={{
                                background: "#e9e9e9",
                                padding: "14px 14px",
                              }}
                            >
                              <input
                                type="number"
                                className="w-full focus:outline-none border-0"
                                name=""
                                id=""
                                value={prevAmount}
                                onChange={() => { }}
                                disabled
                              />
                              <p>In&nbsp;₹</p>
                            </InputContainer>
                          </div>
                        )} */}

                        <div className="flex-grow">
                          <Label title="Balance" />
                          <InputContainer
                            style={{
                              background: "#e9e9e9",
                              padding: "14px 14px",
                            }}
                          >
                            <input
                              type="number"
                              className="w-full focus:outline-none border-0"
                              name=""
                              id=""
                              value={balance}
                              onChange={() => {}}
                              disabled
                            />
                            <p>In&nbsp;₹</p>
                          </InputContainer>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-1/3">
                  <Label title="Test Amount" />
                  <InputContainer style={{ background: "#e9e9e9" }}>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      value={totalAmount}
                      onChange={() => {}}
                      disabled
                    />
                    <p>In&nbsp;₹</p>
                  </InputContainer>
                </div>
              )}

              <div className="mt-4 pb-4 flex justify-end gap-4">
                <ButtonUni
                  type="submit"
                  title={"Submit"}
                  background="#15C2D5"
                />
              </div>
            </div>
          </form>
        </>
      )}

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
                authenticators={authenticators}
                documentData={documentData}
                profile={
                  imageURL + decodedToken?.lab_profile?.replace(/^\./, "")
                }
                Header={
                  imageURL + decodedToken?.lab_report_header?.replace(/^\./, "")
                }
              />
            }
            filename={`PATIENT_${
              currentDate + "-" + currentTime.replace(":", "-")
            }`}
            download={`PATIENT_${
              currentDate + "-" + currentTime.replace(":", "-")
            }`}
          >
            {({ loading }) => (
              <ButtonUni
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
                  amountLabel={amountLabel}
                  refundReason={refundReason}
                  patient_details={state.patient_details}
                  refundTests={refundTests}
                  original_amount={prevAmount}
                  paid_amount={
                    Number(state?.transaction_details?.payment_mode?.CASH) +
                    Number(state?.transaction_details?.payment_mode?.ONLINE)
                  }
                  cancellation_charge={cancellation_charge}
                  refund_amount={refundAmount}
                  barcode={base64}
                  Header={
                    imageURL +
                    decodedToken?.lab_report_header?.replace(/^\./, "")
                  }
                />
              }
              filename={`REFUND_${
                currentDate + "-" + currentTime.replace(":", "-")
              }`}
              download={`REFUND_${
                currentDate + "-" + currentTime.replace(":", "-")
              }`}
            >
              {({ loading }) => (
                <ButtonUni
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

      <ConfirmationModal
        title={"Would You Like to Process a Refund ?"}
        open={isConfirmationModalOpen.open}
        onOk={() =>
          handleRemove(
            isConfirmationModalOpen.key,
            isConfirmationModalOpen.type
          )
        }
        onCancel={() =>
          setIsConfirmationModalOpen({ open: false, key: "", test_name: "" })
        }
        desc={`You've removed ${isConfirmationModalOpen.test_name} from the list. Would you like to process a refund for this change ?`}
        isLoading={false}
        confirmTitle={"Yes, Issue Refund"}
        cancelTitle={"No, Keep Payment"}
        svg={RefundSvg}
      />

      <CancelBookingModal
        totalAmount={totalAmount}
        prevAmount={prevAmount}
        base64={base64}
        decodedToken={decodedToken}
        documentData={documentData}
        authenticators={authenticators}
        isCancelBookingOpen={isCancelBookingOpen}
        setIsCancelBookingOpen={setIsCancelBookingOpen}
        data={data}
        homeCharges={homeCharges}
        onHomeChargeChange={onHomeChargeChange}
        packageColumns={packageColumns}
        selectedPackage={selectedPackage}
        concession={concession}
        onConcessionChange={onConcessionChange}
        refundAmount={refundAmount}
        netAmount={netAmount}
        refundTests={refundTests}
        paidAmount={
          Number(state?.transaction_details?.payment_mode?.CASH) +
          Number(state?.transaction_details?.payment_mode?.ONLINE)
        }
        report_uid={state.report_uid}
        authToken={authToken}
        is_own_lab={is_own_lab}
        center_uid={state?.center_uid}
      />
    </div>
  );
};

export default PatientDetailAndTestManagement;
