import React, { useState, useEffect } from "react";
import HorizontalLine from "../Universal/HorizontalLine";
import styled from "styled-components";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import { addressLookup } from "../../utils/address";
import Spinner from "../Universal/Spinner";
import SearchTest from "../UI/tests/SearchTest";
import { Table, Modal, Spin } from "antd";
import Delete from "../../assets/icons/delete.svg";
import Label from "../styled/Label";
import Print from "../../assets/icons/print.svg";
import Reset from "../../assets/icons/reset.svg";
import ButtonUni from "../Universal/Button";
import { useForm } from "react-hook-form";
import { UserAuthError } from "../styled/UserAuthError";
import { useNavigate } from "react-router-dom";
import {
  ADD_LAB_PATIENT,
  GET_LAB_DOCTORS,
  GET_LAB_DEPARTMENTS,
  GET_LAB_CENTERS,
  SEND_OTP,
  GET_BASE64,
  GET_ENABLED_AUTHENTICATORS,
} from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import { toast } from "react-toastify";
import { PDFDownloadLink } from "@react-pdf/renderer";
import PatientDocumnet from "../Universal/PatientDocumnet";
import { ECharge } from "../../utils/eCharge";
import { CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";
import PackageList from "../UI/patiententry/PackageList";
import { DangerBadge, SuccessBadge } from "../Universal/Badges";
import CheckRegisteredPatientWithID from "../UI/patiententry/CheckRegisteredPatientWithID";

const Select = styled.select`
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const Input = styled.input`
  border-radius: 12px;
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

const AddPatientWithScanner = () => {
  const [ECharges, setECharges] = useState(ECharge);
  const currentDate = new Date().toISOString().split("T")[0];
  const [dob, setDob] = useState("");
  const [age, setAge] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [decodedToken, setDecodedToken] = useState(null);
  const [selectedState, setSelectedState] = useState("");
  const [data, setData] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [concession, setConcession] = useState("0");
  const [netAmount, setNetAmount] = useState(ECharges);
  const [homeCharges, setHomeCharges] = useState("");
  const [selectedValues, setSelectedValues] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dept, setDept] = useState([]);
  const [centers, setCenters] = useState([]);
  const [documentData, setDocumentData] = useState({
    appointment_remark: "",
    city: "",
    department: "",
    district: "",
    gender: "",
    mobile: "",
    patient_initial: "",
    patient_name: "",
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
    center_uid: "",
    lab_center_name: "",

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
    status: null,
    is_registered: false,
    in_relation: false,
    is_relation_registered: false,
    patient_uid: null,
    relation_uid: null,
    salutation: "",
    name: "",
    gender: "",
    dob: "",
    age: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    mobile: "",
    address: "",
  });

  const [balance, setBalance] = useState("");
  const [open, setOpen] = useState(false);
  const [otp, setOTP] = useState("");
  const [getOTP, setGetOTP] = useState("");
  const [otpError, setOTPError] = useState("");
  const [otpStatus, setOTPStatus] = useState("");
  const [otpLoading, setOTPLoading] = useState(false);
  const [logo, setLogo] = useState("");
  const [isRelative, setIsRelative] = useState(false);
  const [authenticators, setAuthenticators] = useState([]);
  const [selectedPackage, setSelecetedPackage] = useState([]);
  const [concessionTests, setConcessionTests] = useState("");

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const navigate = useNavigate();

  const notify = () =>
    toast.success("Patient Registered successfully!", {
      theme: "dark",
    });

  const errorNotify = () =>
    toast.error("Something went wrong. Try again later!", {
      theme: "dark",
    });

  const resetNotify = () =>
    toast.success("Form reset successfully!", {
      theme: "dark",
    });

  const otpNotify = () => toast.success("OTP sent sucessfully!");

  const otpVerify = () => toast.success("OTP Verified");
  const otpVerifyError = () => toast.error("OTP not matching!");

  const handleCheckboxChange = (event) => {
    const { value, checked } = event.target;

    if (checked) {
      // If checkbox is checked, add its value to the selectedValues array
      setSelectedValues([...selectedValues, value]);
    } else {
      // If checkbox is unchecked, remove its value from the selectedValues array
      setSelectedValues(selectedValues.filter((item) => item !== value));
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm();

  const cash = watch("cash");
  const online = watch("upi");
  const mobileNumber = watch("mobile");

  const handlePriceChange = (key, value) => {
    setData((prevData) =>
      prevData.map((item) => {
        if (item.key === key) {
          return { ...item, price: value };
        }
        return item;
      })
    );
  };

  const handleRemove = (key) => {
    const newData = data.filter((item) => item.key !== key);
    setData(newData);
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      dataIndex: "testName",
      render: (text, record) => (
        <div>
          <p className="font-bold">{text}</p>
          {/* {record.params.map((param) => (
            <p key={param.id} className="gray-text">{param.parameter}</p>
          ))} */}
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      render: (_, record) => (
        <>
          <div className="flex gap-2 items-center">
            <p>₹</p>
            <Input
              type="number"
              className="focus:outline-none flex-grow"
              value={record.price}
              onChange={(e) => handlePriceChange(record.key, e.target.value)}
            />
          </div>
        </>
      ),
    },
    {
      title: "Concession",
      render: (_, record) => {
        return record.concession_applicable ? (
          <SuccessBadge title={"Applicable"} />
        ) : (
          <DangerBadge title={"Not Applicable"} />
        );
      },
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, record) => (
        <>
          <img
            src={Delete}
            alt=""
            className="cursor-pointer"
            onClick={() => handleRemove(record.key)}
          />
        </>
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
            {/* <Input
              type="number"
              className="focus:outline-none flex-grow"
              value={record.package_price}
              onChange={(e) => handlePriceChange(record.key, e.target.value)}
            /> */}
          </div>
        </>
      ),
    },
    {
      title: "Concession",
      render: () => <DangerBadge title={"Not applicable"} />,
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, record) => (
        <>
          <img
            src={Delete}
            alt=""
            className="cursor-pointer"
            onClick={() => {
              const updatedPackages = selectedPackage.filter(
                (item) => item.package_uid !== record.package_uid
              );

              setSelecetedPackage(updatedPackages);
            }}
          />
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

  const onConcessionChange = (val) => {
    setConcession(val);
    if (val.includes("%")) {
      // Out lab Charges
      let outLabCharges = 0;
      let inLabTestWithoutConcession = 0;
      let packageAmount = 0;
      if (data.length) {
        const outLabTests = data.filter((item) => item.is_out_lab);
        for (let i = 0; i < outLabTests.length; i++) {
          outLabCharges += Number(outLabTests[i].price);
        }

        let inLabTests = data.filter((item) => !item.is_out_lab);
        for (let i = 0; i < inLabTests.length; i++) {
          if (!inLabTests[i].concession_applicable) {
            inLabTestWithoutConcession += Number(inLabTests[i].price);
          }
        }
      }

      if (selectedPackage.length) {
        for (let i = 0; i < selectedPackage.length; i++) {
          packageAmount += Number(selectedPackage[i].package_price);
        }
      }

      // If it's a percentage, calculate the amount to subtract from the total
      const percent = parseInt(val, 10); // Extract the percentage value
      setNetAmount(
        totalAmount +
          ECharges +
          Number(homeCharges) -
          Number(
            ((totalAmount -
              outLabCharges -
              inLabTestWithoutConcession -
              packageAmount) *
              percent) /
              100
          )
      );
      setBalance(
        totalAmount +
          ECharges +
          Number(homeCharges) -
          Number(
            ((totalAmount -
              outLabCharges -
              inLabTestWithoutConcession -
              packageAmount) *
              percent) /
              100
          )
      );
    } else {
      // If it's a fixed amount, directly use it as the concession
      setNetAmount(totalAmount + ECharges + Number(homeCharges) - Number(val));
      setBalance(totalAmount + ECharges + Number(homeCharges) - Number(val));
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
          outLabCharges += Number(outLabTests[i].price);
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
    } else {
      setNetAmount(
        totalAmount + ECharges + Number(e.target.value) - Number(concession)
      );
      setBalance(
        totalAmount + ECharges + Number(e.target.value) - Number(concession)
      );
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

  const getDeptApi = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DEPARTMENTS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDept(data.data);
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const getLabApi = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_CENTERS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setCenters(data.data);
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const isValidMobileNumber = (mobileNumber) => {
    // Regular expression to match Indian mobile numbers
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobileNumber);
  };

  const getbase64 = async () => {
    try {
      const { data } = await axiosInstance.get(GET_BASE64, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setLogo(data.data);
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const sendOTP = async () => {
    setOTPError("");
    if (isValidMobileNumber(mobileNumber)) {
      setOTPLoading(true);
      const formData = new URLSearchParams();
      formData.append("mobile", mobileNumber);
      try {
        const { data } = await axiosInstance.post(SEND_OTP, formData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          console.log(data);
          setGetOTP(data.data);
          setOTPLoading(false);
          otpNotify();
        } else {
          console.log(data);
          setOTPLoading(false);
          errorNotify();
        }
      } catch (error) {
        setOTPLoading(false);
        console.log(error);
        errorNotify();
      }
    } else {
      setOTPError("Enter valid number");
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

    const [centerName, centerId, centerAddress] = values.center.split("-");

    const postData = {
      appointment_remark: values.appointment_remark,
      city: prefillData.city !== "" ? prefillData.city : values.city,
      department: values.department,
      district:
        prefillData.district !== "" ? prefillData.district : values.district,
      gender: prefillData.gender !== "" ? prefillData.gender : values.gender,
      mobile: prefillData.mobile !== "" ? prefillData.mobile : values.mobile,
      patient_initial: prefillData.salutation
        ? prefillData.salutation
        : values.patient_initial,
      patient_name:
        prefillData.name !== "" ? prefillData.name : values.patient_name,
      pincode:
        prefillData.pincode !== "" ? prefillData.pincode : values.pincode,
      referred_by: values.referred_by,
      street_address:
        prefillData.address !== ""
          ? prefillData.address
          : values.street_address,
      is_registered: prefillData.status,
      in_relation: prefillData.in_relation,
      is_relation_registered: prefillData.is_relation_registered,
      patient_uid: prefillData.patient_uid,
      relation_uid: prefillData.relation_uid,
      state: prefillData.state !== "" ? prefillData.state : selectedState,
      have_abha_uid: false,
      abha_uid: null,
      dob: dob,
      age: age,

      lab_uid: decodedToken.uid,
      lab_name: decodedToken.lab_name,
      center_uid: centerId,
      lab_center_name: centerName,
      center_address: centerAddress,

      time_of_booking: currentTime,
      test: data.filter((item) => !item.is_out_lab).map((item) => item.key),
      outlab: data.filter((item) => item.is_out_lab).map((item) => item.key),
      package: selectedPackage.map((item) => item.package_uid),
      e_locker_fee: ECharges,
      payment: {
        payment_date: selectedDate,
        home_charges: homeCharges,
        test_count: data.length,
        total_amt: totalAmount,
        concession: concession,
        net_pay: netAmount,
        balance: balance,
        payment_mode: {
          CASH: values.cash,
          ONLINE: values.upi,
        },
      },
    };

    const postLabPatient = async () => {
      try {
        const { data: apidata } = await axiosInstance.post(
          ADD_LAB_PATIENT,
          postData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (apidata.status) {
          const selectedDoctor = doctors.find(
            (doctor) => doctor.doctor_uid === values.referred_by
          );

          setIsLoading(false);
          setDocumentData({
            ...documentData,
            ...postData,
            test: data,
            cash: values.cash,
            upi: values.upi,
            referred_by: selectedDoctor ? selectedDoctor.doctor_name : "SELF",
            package: selectedPackage,
          });
          setOpen(true);
          notify();
        } else {
          setIsLoading(false);
          errorNotify();
          console.log(apidata);
        }
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        errorNotify();
      }
    };

    postLabPatient();
  };

  const onReset = () => {
    setData([]);
    setHomeCharges(0);
    setIsLoading(false);
    setTotalAmount(0);
    setNetAmount(0);
    setBalance(0);
    setSelectedValues([]);
    setSelectedState("");
    setDob("");
    setAge("");
    reset();

    setPreFillData({
      status: null,
      is_registered: false,
      patient_uid: null,
      salutation: "",
      name: "",
      gender: "",
      dob: "",
      age: "",
      state: "",
      district: "",
      city: "",
      pincode: "",
      mobile: "",
      address: "",
    });

    setDocumentData({
      appointment_remark: "",
      city: "",
      department: "",
      district: "",
      gender: "",
      mobile: "",
      patient_initial: "",
      patient_name: "",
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
      lab_uid: decodedToken?.uid,
      lab_name: decodedToken?.lab_name,
      center_uid: "",
      lab_center_name: "",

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

    resetNotify();
  };

  useEffect(() => {
    const getCurrentDate = () => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    setSelectedDate(getCurrentDate());
    setCurrentTime(getCurrentTime());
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
      if (!decoded.e_locker_is_active) {
        setECharges(0);
      }
      getDeptApi();
      getDoctors();
      getLabApi();
      getbase64();
      fetchAuthenticators(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    let total = 0;
    let totalConcessedTests = 0;

    if (data.length) {
      for (let i = 0; i < data.length; i++) {
        total += Number(data[i].price);
        if (data[i].concession_applicable) {
          totalConcessedTests++;
        }
      }
      setTotalAmount(total);
      setNetAmount(total - concession + ECharges);
      setBalance(total - concession + ECharges);
    }
    if (selectedPackage.length) {
      for (let i = 0; i < selectedPackage.length; i++) {
        total += Number(selectedPackage[i].package_price);
      }
      setTotalAmount(total);
      setNetAmount(total - concession + ECharges);
      setBalance(total - concession + ECharges);
      setConcessionTests(totalConcessedTests);
    }

    if (!data.length && !selectedPackage.length) {
      setTotalAmount(ECharges);
    }
  }, [data, selectedPackage]);

  useEffect(() => {
    setBalance(netAmount - cash - online);
  }, [cash, online, netAmount]);

  useEffect(() => {
    setNetAmount(ECharges);
    setTotalAmount(ECharges);
  }, [ECharges]);

  return (
    <div className=" px-12 bg-white">
      {isLoading ? (
        <div className="pt-16 bg-white">
          <Spinner />
        </div>
      ) : (
        <>
          <CheckRegisteredPatientWithID
            setDob={setDob}
            setPreFillData={setPreFillData}
            prefillData={prefillData}
            isRelative={isRelative}
            setIsRelative={setIsRelative}
            setECharges={setECharges}
            setAge={setAge}
            ECharges={ECharges}
          />

          <form onSubmit={handleSubmit(onSubmitForm)} className="mt-4">
            <p className="font-bold text-lg">Patient Basic Details</p>
            <HorizontalLine />
            <div className="flex gap-8 mt-4">
              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Salutation
                </label>
                <br />
                <Select
                  className="focus:outline-none"
                  defaultValue={
                    prefillData.salutation !== ""
                      ? prefillData.salutation
                      : undefined
                  }
                  {...register("patient_initial", {
                    required: prefillData.salutation !== "" ? false : true,
                  })}
                >
                  <option value="" className="hidden">
                    Select Salutation
                  </option>
                  <option
                    value="Mr."
                    selected={prefillData.salutation === "Mr."}
                  >
                    Mr.
                  </option>
                  <option
                    value="Mrs."
                    selected={prefillData.salutation === "Mrs."}
                  >
                    Mrs.
                  </option>
                  <option
                    value="Ms."
                    selected={prefillData.salutation === "Ms."}
                  >
                    Ms.
                  </option>
                </Select>
                {errors.patient_initial && (
                  <UserAuthError>Please select salutation</UserAuthError>
                )}
              </div>

              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Enter Patient name*
                </label>
                <br />
                <Input
                  type="text"
                  placeholder="Enter Patient Name"
                  className="focus:outline-none w-full"
                  defaultValue={prefillData.name}
                  {...register("patient_name", {
                    required: prefillData.name !== "" ? false : true,
                  })}
                />
                {errors.patient_name && (
                  <UserAuthError>Please enter name</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Gender
                </label>
                <br />
                <Select
                  className="focus:outline-none"
                  defaultValue={
                    prefillData.gender !== "" ? prefillData.gender : undefined
                  }
                  {...register("gender", {
                    required: prefillData.gender !== "" ? false : true,
                  })}
                >
                  <option value="" className="hidden">
                    Select Gender
                  </option>
                  <option value="male" selected={prefillData.gender === "male"}>
                    Male
                  </option>
                  <option
                    value="female"
                    selected={prefillData.gender === "female"}
                  >
                    Female
                  </option>
                </Select>
                {errors.gender && (
                  <UserAuthError>Please select gender</UserAuthError>
                )}
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  DOB
                </label>
                <br />
                <Input
                  type="date"
                  max={currentDate}
                  defaultValue={dob}
                  onChange={handleDobChange}
                />
              </div>

              <div>
                <label htmlFor="" className="gray-text ps-2">
                  Age(In Years)
                </label>{" "}
                <br />
                <Input
                  type="number"
                  value={age}
                  onChange={handleAgeChange}
                  placeholder="Enter age"
                  className="focus:outline-none"
                />
              </div>
            </div>

            <p className="font-bold text-lg mt-4">Address and Contact</p>
            <HorizontalLine />

            <div className="flex gap-8 mt-4">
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

              <div className="flex-grow">
                {getOTP === "" ? (
                  <div>
                    <label htmlFor="" className="gray-text">
                      Enter Mobile Number
                    </label>
                    <br />
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        placeholder="Enter Phone Number"
                        className="focus:outline-none w-full"
                        defaultValue={prefillData.mobile}
                        {...register("mobile", {
                          required: prefillData.mobile !== "" ? false : true,
                          pattern: {
                            value: /^[6-9]\d{9}$/,
                            message: "Please enter a valid Indian phone number",
                          },
                          maxLength: 10,
                        })}
                      />
                      <ButtonUni
                        title={otpLoading ? "Loading..." : "Send OTP"}
                        type={"button"}
                        onClick={sendOTP}
                        disable={otpLoading}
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
                          type={"button"}
                          onClick={() => setGetOTP("")}
                        />
                        <ButtonUni
                          title={otpStatus ? "Verified" : "Verify"}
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
            </div>

            <div className="flex gap-8 mt-4">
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

            <p className="font-bold text-lg mt-4">Appointment Details</p>
            <HorizontalLine />

            <div className="flex gap-8 mt-4">
              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Center Name
                </label>{" "}
                <br />
                <Select
                  className="focus:outline-none w-full"
                  {...register("center", { required: true })}
                >
                  <option value="">Select Center</option>

                  <option
                    value={`${decodedToken?.lab_name}-${decodedToken?.uid}-${decodedToken?.address}`}
                  >
                    {decodedToken?.lab_name}
                  </option>
                  {centers.map((item) => (
                    <option
                      key={item.lab_center_uid}
                      value={`${item.lab_center_name}-${item.lab_center_uid}-${item.center_address}`}
                    >
                      {item.lab_center_name}
                    </option>
                  ))}
                </Select>
                {/* <Input className="focus:outline-none w-full" disabled value={decodedToken?.lab_name} onChange={() => { }} /> */}
              </div>

              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Select Department *
                </label>{" "}
                <br />
                <Select
                  className="focus:outline-none w-full"
                  {...register("department", { required: true })}
                >
                  <option value={""}>Select department</option>
                  {dept.map((item) => (
                    <option key={item.dept_uid} value={item.dept_uid}>
                      {item.dept_name}
                    </option>
                  ))}
                </Select>
                {errors.department && (
                  <UserAuthError>Please select department</UserAuthError>
                )}
              </div>

              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Time
                </label>{" "}
                <br />
                <Input
                  type="time"
                  className="w-full focus:outline-none"
                  value={currentTime}
                  onChange={() => {}}
                  disabled
                />
              </div>
            </div>

            <div className="flex gap-8 mt-4">
              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Remarks (if any)
                </label>{" "}
                <br />
                <Input
                  className="focus:outline-none w-full"
                  placeholder="Write Here"
                  {...register("appointment_remark", { required: false })}
                />
              </div>
              <div className="flex-grow">
                <label htmlFor="" className="gray-text ps-2">
                  Referred By
                </label>
                <br />
                <Select
                  className="focus:outline-none w-full"
                  {...register("referred_by", { required: false })}
                >
                  <option value="SELF">Self</option>
                  {doctors?.map((doctor) => (
                    <option key={doctor.id} value={doctor.doctor_uid}>
                      {doctor.doctor_name} - {doctor.areaname}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="mt-4 bg-white">
              <div className="py-4">
                <SearchTest
                  data={data}
                  setData={setData}
                  authToken={authToken}
                />
              </div>

              <div className="flex gap-4 items-center mb-8">
                <p>Packages: </p>
                <PackageList
                  data={selectedPackage}
                  setSelecetedPackage={setSelecetedPackage}
                />
              </div>

              <p className="font-bold text-xl mt-4">Test Preview</p>
              <HorizontalLine />

              <Table
                columns={columns}
                dataSource={data}
                className="mt-4 custom-table"
                pagination={false}
              />

              <p className="font-bold text-xl mt-4">Package Preview</p>
              <HorizontalLine />

              <Table
                columns={packageColumns}
                dataSource={selectedPackage}
                pagination={false}
              />

              <div className="flex gap-8 items-center mt-6">
                <p className="font-bold text-xl">Payment Details</p>
                <div>
                  <Input
                    type="date"
                    value={selectedDate}
                    disabled
                    onChange={() => {}}
                  />
                </div>
              </div>
              <HorizontalLine />

              <div className="mt-4 flex gap-8">
                <div className="flex-grow">
                  <Label title="Home Collection Charge" />
                  <InputContainer>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      name=""
                      id=""
                      value={homeCharges}
                      onChange={(e) => {
                        onHomeChargeChange(e);
                      }}
                    />
                    <p>In&nbsp;₹</p>
                  </InputContainer>
                </div>

                <div className="flex-grow">
                  <Label title="Paid Amount" />
                  <InputContainer style={{ background: "#e9e9e9" }}>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      value={Number(homeCharges) + Number(totalAmount)}
                      disabled
                    />
                    <p>In&nbsp;₹</p>
                  </InputContainer>
                </div>

                <div className="flex-grow">
                  <Label title="Concession (In ₹ or %)" />
                  <InputContainer>
                    <input
                      className="w-full focus:outline-none border-0"
                      name=""
                      id=""
                      onChange={(e) => onConcessionChange(e.target.value)}
                      value={concession}
                      disabled={!concessionTests}
                    />
                  </InputContainer>
                </div>
              </div>

              <div className="mt-4 flex gap-8">
                <div className="flex-grow">
                  <Label title="Total Test" />
                  <InputContainer style={{ background: "#e9e9e9" }}>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      name=""
                      id=""
                      disabled
                      value={data.length}
                      onChange={() => {}}
                    />
                  </InputContainer>
                </div>

                <div className="flex-grow">
                  <Label title="Test Amount" />
                  <InputContainer style={{ background: "#e9e9e9" }}>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      name=""
                      id=""
                      value={totalAmount}
                      onChange={() => {}}
                      disabled
                    />
                    <p>In&nbsp;₹</p>
                  </InputContainer>
                </div>

                <div className="flex-grow">
                  <Label title="Net Amount" />
                  <InputContainer style={{ background: "#e9e9e9" }}>
                    <input
                      type="number"
                      className="w-full focus:outline-none border-0"
                      name=""
                      id=""
                      value={netAmount}
                      onChange={() => {}}
                      disabled
                    />
                    <p>In&nbsp;₹</p>
                  </InputContainer>
                </div>
              </div>

              <div className="mt-12 flex gap-8">
                <div className="flex-grow">
                  <p className="font-bold text-xl text-end">Payment Modes</p>

                  <div className="flex m-2 gap-4 justify-end mt-4">
                    <div>
                      <Label title="Cash" />
                      <Input
                        placeholder="Enter Cash"
                        defaultValue={0}
                        className="w-full focus:outline-none"
                        {...register("cash")}
                      />
                    </div>

                    <div>
                      <Label title="Online" />
                      <Input
                        placeholder="Enter UPI Amount"
                        defaultValue={0}
                        className="w-full focus:outline-none"
                        {...register("upi")}
                      />
                    </div>

                    <div>
                      <Label title="Balance" />
                      <InputContainer
                        style={{ background: "#e9e9e9", padding: "14px 14px" }}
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

              <div className="mt-4 pb-4 flex justify-end gap-4">
                <PDFDownloadLink
                  document={
                    <PatientDocumnet
                      authenticators={authenticators}
                      documentData={documentData}
                      profile={logo}
                    />
                  }
                  filename={`PATIENT_${
                    currentDate + "-" + currentTime.replace(":", "-")
                  }`}
                  download={`PATIENT_${
                    currentDate + "-" + currentTime.replace(":", "-")
                  }`}
                  target="_blank"
                >
                  {({ loading }) => (
                    <ButtonUni
                      type="button"
                      title={loading ? "Loading..." : "Print Preview"}
                      background="#ADADAD"
                      svg={Print}
                      id="pdf-download-link"
                    />
                  )}
                </PDFDownloadLink>
                <ButtonUni
                  type="button"
                  title="Reset"
                  background="#DD2025"
                  svg={Reset}
                  onClick={() => {
                    onReset();
                  }}
                />
                <ButtonUni type="submit" title={"Submit"} />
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
      >
        <PDFDownloadLink
          document={
            <PatientDocumnet
              authenticators={authenticators}
              documentData={documentData}
              profile={logo}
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
              title={loading ? "Loading..." : "Print Preview"}
              background="#ADADAD"
              svg={Print}
              id="pdf-download-link"
              onClick={() => {
                setTimeout(() => {
                  navigate("/");
                }, 1000);
              }}
            />
          )}
        </PDFDownloadLink>
      </Modal>
    </div>
  );
};

export default AddPatientWithScanner;
