import React, { useState, useEffect, useRef } from "react";
import HorizontalLine from "../Universal/HorizontalLine";
import styled from "styled-components";
import { jwtDecode } from "jwt-decode";
import { addressLookup } from "../../utils/address";
import Spinner from "../Universal/Spinner";
import SearchTest from "../UI/tests/SearchTest";
import {
  Table,
  Modal,
  Spin,
  Switch,
  Tooltip,
  Select as AntSelect,
  Drawer,
} from "antd";
import Delete from "../../assets/icons/delete.svg";
import Label from "../styled/Label";
import Print from "../../assets/icons/print.svg";
import ButtonUni from "../Universal/Button";
import { useForm } from "react-hook-form";
import { UserAuthError } from "../styled/UserAuthError";
import { useNavigate } from "react-router-dom";
import {
  GET_LAB_DOCTORS,
  SEND_OTP,
  GET_BASE64,
  GET_ENABLED_AUTHENTICATORS,
  ADD_LAB_PATIENT_V5,
  imageURL,
} from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import { toast } from "react-toastify";
import CheckRegisteredPatient from "../UI/patiententry/CheckRegisteredPatient";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { ECharge } from "../../utils/eCharge";
import { PlusOutlined, InfoCircleOutlined } from "@ant-design/icons";
import PackageList from "../UI/patiententry/PackageList";
import { DangerBadge, SuccessBadge } from "../Universal/Badges";
import CheckRegisteredPatientWithID from "../UI/patiententry/CheckRegisteredPatientWithID";
import NextBtn from "../UI/patiententry/NextBtn";
import Title from "../UI/patiententry/Title";
import PhleboAssignment from "./PhleboAssignment";
import PrevBtn from "../UI/patiententry/PrevBtn";
import NewBill from "../Universal/NewBill";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import AddDoctorModal from "../UI/patiententry/AddDoctorModal";
import SelectLabCenter from "../UI/tests/SelectLabCenter";
import capitalizeWords from "../../utils/capitalizeWords";
import { useDispatch } from "react-redux";
import { sidebarActions } from "../../store/sidebarSlice";
import PatientBasicDetails from "../UI/patiententry/PatientBasicDetails";
import AddressAndContact from "../UI/patiententry/AddressAndContact";
import SelectDoctor from "../UI/patiententry/SelectDoctor";

const Input = styled.input`
  border-radius: 4px;
  padding: 0px 14px;
  height: 48px;
  border: 1px solid #d9d9d9;
  width: 100%;
  outline: none;

  &:focus {
    border-color: #15c2d5;
    box-shadow: 0 0 1px #15c2d5;
  }
  &:hover {
    border-color: #15c2d5;
    box-shadow: 0 0 1px #15c2d5;
  }
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
`;

const Select = styled(AntSelect)`
  width: 100%;
  height: 48px;
  border-radius: 4px;
  background: #fafafa;
`;

const notify = () => toast.success("Patient Registered successfully!");
const errorNotify = () => toast.error("Something went wrong. Try again later!");
const otpNotify = () => toast.success("OTP sent sucessfully!");
const warnNotify = () => toast.warn("Please fill all the values!");
const warnAddTest = () => toast.warn("Please add atleast one test!");

const PatientGenInfo = () => {
  const [ECharges, setECharges] = useState(ECharge);
  const currentDate = new Date().toISOString().split("T")[0];
  const [dob, setDob] = useState("");
  const [age, setAge] = useState({
    age: "",
    type: "year"
  });
  const [currentTime, setCurrentTime] = useState("");
  const [decodedToken, setDecodedToken] = useState(null);
  const [selectedState, setSelectedState] = useState(undefined);
  const [data, setData] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [testAmount, setTestAmount] = useState("");
  const [concession, setConcession] = useState("0");
  const [concessionAmt, setConcessionAmt] = useState("");
  const [netAmount, setNetAmount] = useState(ECharges);
  const [homeCharges, setHomeCharges] = useState("");
  // const [selectedValues, setSelectedValues] = useState([]);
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
    first_name: "",
    middle_name: "",
    last_name: "",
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
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    dob: "",
    age: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    mobile: "",
    address: "",
    email: "",
  });

  const [balance, setBalance] = useState("");
  const [open, setOpen] = useState(false);
  const [otp, setOTP] = useState("");
  const [getOTP, setGetOTP] = useState("");
  const [otpError, setOTPError] = useState("");
  const [otpStatus, setOTPStatus] = useState(false);
  const [otpLoading, setOTPLoading] = useState(false);
  const [logo, setLogo] = useState("");
  const [isRelative, setIsRelative] = useState(false);
  const [authenticators, setAuthenticators] = useState([]);
  const [selectedPackage, setSelecetedPackage] = useState([]);
  const [concessionTests, setConcessionTests] = useState("");
  const [step, setStep] = useState(1);
  const [isAssignPhlebo, setIsAssignPhlebo] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState({});
  const [phleboDate, setPhleboDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedPhlebo, setSelectedPhlebo] = useState("");
  const [isAddDoctorModalOpen, setIsAddDoctorModalOpen] = useState(false);

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    watch,
    setValue,
    clearErrors,
  } = useForm();

  const streetAddress = watch("street_address");
  const pincode = watch("pincode");
  const city = watch("city");
  const cash = watch("cash");
  const online = watch("upi");
  const mobileNumber = watch("mobile");
  const email = watch("email");
  const center_uid = watch("lab_center_uid");
  const salutation = watch("patient_initial");

  const handlePriceChange = (key, value) => {
    setData((prevData) =>
      prevData.map((item) => {
        if (item.key === key) {
          return { ...item, test_price: value };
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
      dataIndex: "testname",
      render: (text, record) => (
        <div>
          <p className="font-bold">{text}</p>
          <span className="text-slate-400 text-sm">
            {record.is_out_lab && `(B2B | ${record.lab_name})`}
            {record.is_remote_outlab && `(Outlab | ${record.lab_name})`}
            {/* {!record.is_remote_outlab && !record.is_out_lab && `B2C`} */}
          </span>
        </div>
      ),
    },
    {
      title: <p className="text-center">Parameter Details</p>,
      render: (_, record) => (
        <Tooltip
          placement="top"
          title={record.params.map((param) => (
            <p key={param.id} className="gray-text">
              {param.parameter}
            </p>
          ))}
        >
          <InfoCircleOutlined className="text-lg cursor-pointer flex justify-center" />
        </Tooltip>
      ),
    },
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
    },
    {
      title: <p className="text-center">Discount</p>,
      render: (_, record) => {
        return (
          <div className="flex justify-center">
            {record.concession_applicable ? (
              <SuccessBadge title={"Applicable"} />
            ) : (
              <DangerBadge title={"Not Applicable"} />
            )}
          </div>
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
      title: <p className="text-center">Test Details</p>,
      render: (_, record) => {
        const tooltipContent = (
          <div>
            <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {Array.isArray(record.package_content) &&
                record.package_content.length > 0 ? (
                record.package_content.map((test, i) => (
                  <li key={i}>{test.testname}</li>
                ))
              ) : (
                <li>No tests available</li>
              )}
            </ol>
          </div>
        );
        return (
          <Tooltip placement="top" title={tooltipContent}>
            <InfoCircleOutlined className="text-lg cursor-pointer flex justify-center" />
          </Tooltip>
        );
      },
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
      title: "Discount",
      render: (_, record) => (
        <>
          {record.concession_applicable ? (
            <SuccessBadge title={"Applicable"} />
          ) : (
            <DangerBadge title={"Not Applicable"} />
          )}
        </>
      ),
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

  const calculateAge = (dob) => {
    const dobDate = new Date(dob);
    const today = new Date();

    const diffTime = today - dobDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30.4375); // average month length
    const diffYears = Math.floor(diffMonths / 12);

    if (diffYears >= 1) {
      return { age: diffYears, type: "year" };
    } else if (diffMonths >= 1) {
      return { age: diffMonths, type: "month" };
    } else {
      return { age: diffDays, type: "day" };
    }
  };

  const handleDobChange = (e) => {
    const newDob = e?.target?.value || e;
    setDob(newDob);

    setValue("dob", newDob, {
      shouldValidate: true,
      shouldDirty: true,
    });

    if (newDob) {
      const newAgeObj = calculateAge(newDob);
      setAge(newAgeObj);

      setValue("age", newAgeObj.age, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (newAgeObj.age >= 0) {
        clearErrors("age");
      }
    }
  };

  const handleAgeChange = (e) => {
    const { name, value } = e.target;
    const updatedAge = { ...age, [name]: value };
    setAge(updatedAge);

    const ageValue = Number(updatedAge.age);
    const ageType = updatedAge.type;

    if (!isNaN(ageValue) && ageValue !== "") {
      setValue("age", ageValue, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (ageValue >= 0) {
        clearErrors("age");
      }

      const today = new Date();
      let estimatedDob;

      if (ageType === "year") {
        estimatedDob = new Date(today.getFullYear() - ageValue, today.getMonth(), today.getDate());
      } else if (ageType === "month") {
        const newDate = new Date(today);
        newDate.setMonth(newDate.getMonth() - ageValue);
        estimatedDob = newDate;
      } else if (ageType === "day") {
        const newDate = new Date(today);
        newDate.setDate(newDate.getDate() - ageValue);
        estimatedDob = newDate;
      }

      const formattedDob = estimatedDob.toISOString().split("T")[0]; // "YYYY-MM-DD"

      setDob(formattedDob);
      setValue("dob", formattedDob, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setDob("");
      setAge({ age: "", type: "year" });
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };

  const onConcessionChange = (val) => {
    setConcession(val);
  };

  const onHomeChargeChange = (e) => {
    setHomeCharges(e.target.value);
  };

  const getDoctors = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DOCTORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDoctors(data.data.filter((item) => item.is_active));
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

  const onNext = async () => {
    const fieldsToValidate = [
      "patient_initial",
      "first_name",
      "middle_name",
      "last_name",
      "gender",
      "dob",
      "age",
      "mobile",
    ];

    const isValid = await trigger(fieldsToValidate);

    if (!isValid) {
      warnNotify();

      const currentErrors = errors;

      console.log("Validation errors:", currentErrors);

      if (Object.keys(currentErrors).length > 0) {
        const firstErrorField = document.querySelector(
          `[name="${Object.keys(currentErrors)[0]}"]`
        );
        if (firstErrorField) {
          firstErrorField.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          firstErrorField.focus();
        }
      }
    } else {
      dispatch(sidebarActions.toggleSidebar(true));
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSubmitForm = (values) => {
    if (!data.length && !selectedPackage.length) {
      warnAddTest();
    } else {
      setIsLoading(true);
      // const [centerName, centerId, centerAddress] = values.center.split('~');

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
        mobile: values.mobile,
        patient_initial: values.patient_initial,
        first_name: capitalizeWords(values.first_name),
        middle_name: capitalizeWords(values.middle_name),
        last_name: capitalizeWords(values.last_name),
        gender: values.gender,
        dob: dob,
        age: age.type !== "year" ? 0 : age.age,
        state: selectedState,
        district: values.district,
        city: capitalizeWords(values.city),
        pincode: values.pincode,
        email: values.email?.toLowerCase(),
        street_address: capitalizeWords(values.street_address),
        referred_by: values.referred_by || "SELF",
        is_phlebo_assigned: isAssignPhlebo,
        phlebo_appt_date: phleboDate,
        phlebo_time_slot: selectedSlot.timeSlot,
        phlebo_slot_details: selectedSlot.details,
        phlebo_assigned_uid: selectedPhlebo,
        test: inLabTests.map((item) => item.key),
        outlab: outLabTests.reduce((outLab, item) => {
          const labId = item.lab_uid;
          const testId = item.key;

          if (outLab[labId]) {
            outLab[labId].push(testId);
          } else {
            outLab[labId] = [testId];
          }
          return outLab;
        }, {}),

        remote_outlab: remoteOutlabTests.reduce((remoteOutlab, item) => {
          const labId = item.center_uid;
          const testId = item.key;

          if (remoteOutlab[labId]) {
            remoteOutlab[labId].push(testId);
          } else {
            remoteOutlab[labId] = [testId];
          }
          return remoteOutlab;
        }, {}),

        package: selectedPackage.map((item) => item.package_uid),
        e_locker_fee: center_uid === decodedToken.uid ? ECharges : 0,
        e_locker_is_active: decodedToken.e_locker_is_active,
        payment: {
          payment_date: selectedDate,
          home_charges: homeCharges,
          test_count: data.length,
          test_amt: testAmount,
          total_amt: totalAmount,
          concession: concession,
          concession_amt: concessionAmt || 0,
          net_pay: netAmount,
          balance: balance,
          payment_mode: {
            CASH: values.cash === "" ? 0 : values.cash,
            ONLINE: values.upi === "" ? 0 : values.upi,
          },
          package_count: selectedPackage.length,
          remote_outlab_count: remoteOutlabTests.length,
          test_price_breakdown: testPriceBreakdown,
        },

        is_registered: prefillData.status,
        in_relation: prefillData.in_relation,
        is_relation_registered: prefillData.is_relation_registered,
        patient_uid: prefillData.patient_uid,
        relation_uid: prefillData.relation_uid,

        have_abha_uid: false,
        abha_uid: null,

        lab_uid: decodedToken.uid,
        lab_name: decodedToken.lab_name,
        is_own_lab: center_uid === decodedToken.uid ? true : false,
        center_uid: center_uid,
        // lab_center_name: centerName,
        // center_address: centerAddress,
        time_of_booking: currentTime,
      };

      const postLabPatient = async () => {
        try {
          const { data: apidata } = await axiosInstance.post(
            ADD_LAB_PATIENT_V5,
            postData,
            {
              headers: {
                Authorization: `Bearer ${authToken}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (apidata.status) {
            // if (center_uid === decodedToken.uid) {
              const selectedDoctor = doctors.find(
                (doctor) => doctor.doctor_uid === values.referred_by
              );

              const base64 = await BarcodeToBase64(apidata.data.patient_uid);

              setDocumentData({
                ...documentData,
                ...postData,
                test: data,
                cash: values.cash === "" ? 0 : values.cash,
                upi: values.upi === "" ? 0 : values.upi,
                ref_by: selectedDoctor ? selectedDoctor.doctor_name : "SELF",
                package: selectedPackage,
                patient_uid: apidata.data.patient_uid,
                barcode: base64,
                lab_uid: decodedToken.uid,
              });
              setOpen(true);
              notify();
            // } else {
            //   navigate("/");
            //   notify();
            // }
          } else {
            setIsLoading(false);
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
    }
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

      getDoctors();
      // getbase64();
      fetchAuthenticators(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    const testAmount = data.reduce(
      (sum, test) => sum + Number(test.test_price),
      0
    );

    const packageAmount = selectedPackage.reduce(
      (sum, pkg) => sum + Number(pkg.package_price),
      0
    );

    const totalAmount =
      testAmount + packageAmount + ECharges + Number(homeCharges);

    const concessionBaseAmount =
      data
        .filter((test) => test.concession_applicable)
        .reduce((sum, test) => sum + Number(test.test_price), 0) +
      selectedPackage
        .filter((pkg) => pkg.concession_applicable)
        .reduce((sum, pkg) => sum + Number(pkg.package_price), 0);

    let concessionAmount = 0;
    if (concession?.includes("%")) {
      const percent = parseInt(concession, 10);
      concessionAmount = Math.floor(concessionBaseAmount * (percent / 100));
    } else {
      concessionAmount = Number(concession);
    }

    setTotalAmount(totalAmount);
    setNetAmount(totalAmount - concessionAmount);
    if (concessionBaseAmount !== 0) {
      setConcessionTests(1);
    }
    setConcessionAmt(concessionAmount);
    setTestAmount(testAmount + packageAmount);

    if (!data.length && !selectedPackage.length) {
      setTotalAmount(ECharges);
      setNetAmount(ECharges - concession);
      setConcessionTests(0);
      setConcessionAmt(0);
      setTestAmount(0);
    }
  }, [data, selectedPackage, concession, homeCharges]);

  useEffect(() => {
    setBalance(netAmount - cash - online);
  }, [cash, online, netAmount]);

  useEffect(() => {
    setNetAmount(ECharges);
    setTotalAmount(ECharges);
  }, [ECharges]);

  useEffect(() => {
    trigger("street_address");
    trigger("pincode");
    trigger("city");
  }, [isAssignPhlebo, trigger, streetAddress, pincode, city]);

  useEffect(() => {
    if (center_uid !== decodedToken?.uid) {
      setECharges(0);
    } else {
      if (!decodedToken?.e_locker_is_active) {
        setECharges(0);
      } else {
        setECharges(ECharge);
      }
    }
  }, [center_uid, decodedToken]);

  useEffect(() => {
    if (salutation === "Mr." || salutation === "Ms.") {
      setValue("gender", "male");
    } else if (salutation === "Mrs." || salutation === "Miss") {
      setValue("gender", "female");
    }
  }, [salutation]);

  useEffect(() => {
    if (Object.keys(errors).length !== 0) {
      warnNotify();
    }
  }, [errors]);

  useEffect(() => {
    if (prefillData.status) {
      Object.keys(prefillData).forEach((key) => {
        setValue(key, prefillData[key]);
      });
      setSelectedState(prefillData.state);
    }
  }, [prefillData, setValue]);

  const emptyPrefillData = {
    status: null,
    is_registered: false,
    in_relation: false,
    is_relation_registered: false,
    patient_uid: null,
    relation_uid: null,
    patient_initial: null,
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    dob: "",
    age: "",
    state: "",
    district: "",
    city: "",
    pincode: "",
    mobile: "",
    street_address: "",
    email: "",
  };

  const [savedPreFillData, setSavedPreFillData] = useState(emptyPrefillData);

  useEffect(() => {
    if (prefillData && prefillData.state) {
      setSelectedState(prefillData.state);
    } else {
      setSelectedState(undefined);
    }
  }, [prefillData]);

  useEffect(() => {
    if (center_uid !== decodedToken?.uid) {
      setSavedPreFillData((prevState) => {
        return { ...prefillData };
      });

      setPreFillData(emptyPrefillData);

      if (setValue) {
        Object.keys(emptyPrefillData).forEach((key) => {
          setValue(key, emptyPrefillData[key]);
        });
      }

      setDob("");
      setAge({ age: "", type: "year" });
    } else {
      setPreFillData(savedPreFillData);

      if (setValue) {
        Object.keys(savedPreFillData).forEach((key) => {
          setValue(key, savedPreFillData[key]);
        });
      }

      setDob(savedPreFillData.dob || "");
      setAge({ age: savedPreFillData.age || "", type: "year" });
    }
  }, [center_uid, decodedToken, setValue]);

  return (
    <div className=" bg-white">
      {isLoading ? (
        <div className="pt-16 bg-white">
          <Spinner />
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit(onSubmitForm)}>
            <div className={`${step !== 1 && "hidden"} mt-4 mx-8`}>
              <div className="space-y-6">
                <div className="w-1/3">
                  <p className="mb-1 font-medium">
                    Center Lab (Not In Theranize)
                  </p>
                  <SelectLabCenter
                    reg={{ ...register("lab_center_uid") }}
                    watch={watch}
                    decodedToken={decodedToken}
                    authToken={authToken}
                    setValue={setValue}
                    className="w-full   py-2 px-3"
                    placeholder="Select Center Lab"
                  />
                </div>
                <p className="font-bold text-lg ">
                  Search patient by mobile number for previous information
                </p>
                <HorizontalLine />
                <div>
                  <p className="font-medium">Search Number</p>
                  <CheckRegisteredPatient
                    setDob={setDob}
                    setPreFillData={setPreFillData}
                    prefillData={prefillData}
                    isRelative={isRelative}
                    setIsRelative={setIsRelative}
                    setECharges={setECharges}
                    setAge={setAge}
                    ECharges={ECharges}
                    setOTPStatus={setOTPStatus}
                    trigger={trigger}
                    setValue={setValue}
                    placeholder="Mobile Number"
                    className="w-full border rounded py-2 px-3"
                    disable={center_uid != decodedToken?.uid}
                    handleDobChange={handleDobChange}
                  />
                </div>
              </div>
            </div>

            <div className={`${step !== 1 && "hidden"} mx-8`}>
              <PatientBasicDetails
                register={register}
                errors={errors}
                setValue={setValue}
                watch={watch}
                currentDate={currentDate}
                dob={dob}
                handleDobChange={handleDobChange}
                handleAgeChange={handleAgeChange}
                age={age}
              />

              <AddressAndContact
                register={register}
                setValue={setValue}
                watch={watch}
                errors={errors}
                selectedState={selectedState}
                setSelectedState={setSelectedState}
                isAssignPhlebo={isAssignPhlebo}
                prefillData={prefillData}
                getOTP={getOTP}
                otpStatus={otpStatus}
                otpLoading={otpLoading}
                sendOTP={sendOTP}
                setGetOTP={setGetOTP}
                otp={otp}
                setOTP={setOTP}
                setOTPStatus={setOTPStatus}
                otpError={otpError}
                disable={center_uid != decodedToken?.uid || prefillData.mobile !== ""}
              />

              <SelectDoctor
                setValue={setValue}
                watch={watch}
                doctors={doctors}
                setIsAddDoctorModalOpen={setIsAddDoctorModalOpen}
                // disabled={center_uid != decodedToken?.uid}
              />

              {isAssignPhlebo && (
                <PhleboAssignment
                  selectedSlot={selectedSlot}
                  setSelectedSlot={setSelectedSlot}
                  phleboDate={phleboDate}
                  setPhleboDate={setPhleboDate}
                  selectedPhlebo={selectedPhlebo}
                  setSelectedPhlebo={setSelectedPhlebo}
                />
              )}

              <div className="flex justify-end mt-4">
                <NextBtn onClick={onNext} />
              </div>
            </div>

            <div className={`flex gap-8 bg-white ${step !== 2 && "hidden"}`}>
              <div className="flex-grow ps-8">
                <Title title={"Test Details"} />
                <HorizontalLine />
                <div className="py-2">
                  <SearchTest
                    data={data}
                    setData={setData}
                    authToken={authToken}
                    isCenterSelected={
                      center_uid === decodedToken?.uid ? false : true
                    }
                    center_uid={center_uid}
                  />
                </div>

                {center_uid === decodedToken?.uid && (
                  <div className="flex gap-4 items-center mb-8">
                    <p>Packages: </p>
                    <PackageList
                      data={selectedPackage}
                      setSelecetedPackage={setSelecetedPackage}
                    />
                  </div>
                )}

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

                {center_uid === decodedToken?.uid && (
                  <Table
                    columns={packageColumns}
                    dataSource={selectedPackage}
                    pagination={false}
                    className="mt-4"
                  />
                )}

                <div className="mt-4 pb-4 flex justify-between">
                  <PrevBtn onClick={() => setStep(1)} />
                </div>
              </div>

              <div className="w-[400px] bg-[#F1F1F1]">
                <div
                >
                  <div>
                    {/* Payment Details */}
                    <p className="font-bold text-xl px-6 pt-4">
                      Payment Summary
                    </p>

                    {/* Table Container for Responsiveness */}
                    <div className="mx-6 overflow-x-auto rounded-lg bg-white mt-4">
                      <div className="mx-4 py-2 border-b-[1px] border-b-slate-200">
                        <p className="font-normal text-base mt-2">
                          Payment Details
                        </p>
                      </div>
                      <table className="table-fixed border-collapse w-full my-2">
                        {/* Define Column Widths */}
                        <colgroup>
                          <col style={{ width: "40%" }} />
                          <col style={{ width: "10%" }} />
                          <col style={{ width: "50%" }} />
                        </colgroup>

                        <tbody>
                          {/* Test Amount */}
                          <tr>
                            <td className="p-2">
                              <Label title="Test Amount" />
                            </td>
                            <td className="p-2 text-center"></td>
                            <td className="p-2">
                              <InputContainer style={{ background: "#e9e9e9" }}>
                                <input
                                  type="number"
                                  className="w-full focus:outline-none border-0"
                                  value={testAmount}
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
                              <InputContainer style={{ background: "#e9e9e9" }}>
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
                          <tr className={`${center_uid != decodedToken?.uid && "hidden"}`}>
                            <td className="p-2">
                              <Label title="Home Collection" />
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
                              <InputContainer style={{ background: "#e9e9e9" }}>
                                <input
                                  type="number"
                                  className="w-full focus:outline-none border-0"
                                  value={totalAmount}
                                  disabled
                                />
                                <p>In&nbsp;₹</p>
                              </InputContainer>
                            </td>
                          </tr>

                          {/* Test Discount */}
                          <tr className={`${center_uid != decodedToken?.uid && "hidden"}`}>
                            <td className="p-2">
                              <Label title="Test Discount" />
                              <Label title="(In ₹ or %)" />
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
                                    onConcessionChange(e.target.value)
                                  }
                                  value={concession}
                                  disabled={!concessionTests}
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
                              <InputContainer style={{ background: "#e9e9e9" }}>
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
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Payment modes */}
                <div
                  className={`mt-4 flex gap-4 mx-6 rounded-lg bg-white `}
                >
                  <div className="flex-grow mx-4">
                    <div className="py-2 border-b-[1px] border-b-slate-200">
                      <p className="font-normal text-base mt-2">
                        Payment Modes
                      </p>
                    </div>

                    <div className="flex-grow mt-4">
                      <Label title="Cash" />
                      <Input
                        placeholder="Enter Cash"
                        type="number"
                        className="w-full focus:outline-none"
                        {...register("cash")}
                      />
                    </div>

                    <div className="flex-grow mt-2">
                      <Label title="Online" />
                      <Input
                        placeholder="Enter UPI Amount"
                        type="number"
                        className="w-full focus:outline-none"
                        {...register("upi")}
                      />
                    </div>

                    <div className="flex-grow mt-2 mb-4">
                      <Label title="Balance Amount" />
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
                          onChange={() => { }}
                          disabled
                        />
                        <p>In&nbsp;₹</p>
                      </InputContainer>
                    </div>
                  </div>
                </div>


                <div className="mt-4 mx-6 flex justify-end">
                  <ButtonUni type="submit" title={"Submit"} />
                </div>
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
        onCancel={() => navigate("/")}
      >
        <PDFDownloadLink
          document={
            <NewBill
              authenticators={authenticators}
              profile={imageURL + decodedToken?.lab_profile?.replace(/^\./, "")}
              Header={
                imageURL + decodedToken?.lab_report_header?.replace(/^\./, "")
              }
              documentData={documentData}
            />
          }
          filename={`PATIENT_${currentDate + "-" + currentTime.replace(":", "-")
            }`}
          download={`PATIENT_${currentDate + "-" + currentTime.replace(":", "-")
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

      <AddDoctorModal
        isAddDoctorModalOpen={isAddDoctorModalOpen}
        setIsAddDoctorModalOpen={setIsAddDoctorModalOpen}
        getDoctors={getDoctors}
      />
    </div>
  );
};

export default PatientGenInfo;
