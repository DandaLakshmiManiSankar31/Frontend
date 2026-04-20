import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PatientInfo from "../UI/editbooking/PatientInfo";
import { useForm } from "react-hook-form";
import SearchTest from "../UI/tests/SearchTest";
import PackageList from "../UI/patiententry/PackageList";
import TestPreview from "../UI/editbooking/TestPreview";
import PackagePreview from "../UI/editbooking/PackagePreview";
import Refund from "../UI/tests/Refund";
import FeeSettings from "../UI/editbooking/FeeSettings";
import Button from "../Universal/Button";
import Spinner from "../Universal/Spinner";
import { axiosInstance } from "@config/axiosconfig";
import { EDIT_LAB_PATIENT_WHOLE_DETAILS } from "../../config";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";
import DownloadBillAndRefund from "../UI/editbooking/DownloadBillAndRefund";
import { toast } from "react-toastify";
import CancelBookingModal from "../UI/editbooking/CancelBookingModal";
import { jwtDecode } from "jwt-decode";

const notify = (msg) => toast.success(msg);
const errorNotify = () => toast.error("Something went wrong. Try again later!");

// Main App Component
const EditBookingAndPatientDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { record: state, doctors } = location.state || {};
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const is_own_lab = state?.center_uid === "";
  const nameParts = state?.patient_details?.patient_name.split(" ");
  const salutation = nameParts[0];
  const prevTests = is_own_lab
    ? state?.test_details?.map((test) => test?.test_uid)
    : [];
  const prevPackages = is_own_lab
    ? state?.package?.map((pack) => pack?.package_uid)
    : [];
  const [balance, setBalance] = useState("");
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
    state: "",
    have_abha_uid: false,
    abha_uid: null,
    dob: "",
    age: "",
    cash: 0,
    upi: 0,
    lab_uid: "",
    lab_name: "",
    // center_uid: "",
    // lab_center_name: "",

    time_of_booking: "",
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
  const [base64, setBase64] = useState("");
  const [open, setOpen] = useState(false);
  const [isCancelBookingOpen, setIsCancelBookingOpen] = useState(false);
  const [decodedToken, setDecodedToken] = useState({
    permissions: [],
  });
  const [age, setAge] = useState({
    age: "",
    type: "year"
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    clearErrors
  } = useForm();

  const cash_to_send = watch("cash_to_send");
  const online_to_send = watch("online_to_send");

  // Patient data state
  const [patientData, setPatientData] = useState({
    financials: {
      totalAmount: Number(state?.transaction_details?.total_amt),
      netPay: Number(state?.transaction_details?.net_pay),
      concessionPercent: state?.transaction_details?.concession,
      eLockerFee: Number(state?.transaction_details?.e_locker_fee),
      homeCharges: Number(state?.transaction_details?.home_charges),
      paidAmount:
        Number(state?.transaction_details?.payment_mode?.CASH) +
        Number(state?.transaction_details?.payment_mode?.ONLINE),
      balance: Number(state?.transaction_details?.balance),
      paymentModes: {
        CASH: Number(state?.transaction_details?.payment_mode?.CASH),
        ONLINE: Number(state?.transaction_details?.payment_mode?.ONLINE),
      },
    },
    modificationFee: 0,
  });

  const [data, setData] = useState(
    state.test_details.map((test) => {
      return {
        ...test,
        params: [],
      };
    })
  );

  const [selectedPackage, setSelecetedPackage] = useState(state?.package || []);

  // Financial calculations state
  const [financialResults, setFinancialResults] = useState({
    testAmount: 0,
    packageAmount: 0,
    concessionBaseAmount: 0,
    concessionAmount: 0,
    totalAmount: 0,
    netPayBasic: 0,
    netPayWithFee: 0,
    modificationFee: 0,
    paidAmount: 0,
    refundAmount: 0,
    newBalance: 0,
  });
  //Refund States
  const [refundReason, setRefundReason] = useState("");
  const [refundTests, setRefundTests] = useState([]);

  // Update fees
  const updateFee = (feeType, value) => {
    if (feeType === "modificationFee") {
      setPatientData({
        ...patientData,
        modificationFee: value,
      });
    } else {
      setPatientData({
        ...patientData,
        financials: {
          ...patientData.financials,
          [feeType]: value,
        },
      });
    }
  };

  const onSubmitForm = (values) => {
    if (refundTests.length > 0 && refundReason === "") {
      toast.warn("Please Enter the Refund Reason");
      return;
    }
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
          lab_uid: state?.transaction_details?.lab_uid,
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
          lab_uid: state?.transaction_details?.lab_uid,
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
      department: values.department,
      district: values.district,
      gender: values.gender,
      mobile: values.mobile,
      patient_initial: values.patient_initial,
      first_name: values.first_name,
      middle_name: values.middle_name,
      last_name: values.last_name,
      pincode: values.pincode,
      street_address: values.street_address,
      state: values.state,
      have_abha_uid: false,
      abha_uid: null,
      dob: values.dob,
      age: age.type !== "year" ? 0 : age.age,
      email: values.email,
      is_phlebo_assigned: false,
      report_uid: state.report_uid,
      transaction_uid: state.transaction_details.transaction_uid,
      registered_by: state?.registered_by,
      time_of_booking: state.time_of_booking,
      referred_by: values.referred_by,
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

      e_locker_fee: state?.transaction_details?.e_locker_fee,

      payment: {
        // payment_date: selectedDate,
        home_charges: patientData.financials.homeCharges,
        test_count: data.length,
        test_amt: financialResults.testAmount + financialResults.packageAmount,
        total_amt: financialResults.totalAmount,
        concession: patientData.financials.concessionPercent,
        net_pay: financialResults.netPayBasic,
        balance: balance,
        payment_mode: {
          CASH: cash_to_send,
          ONLINE: online_to_send,
        },
        package_count: selectedPackage.length,
        remote_outlab_count: remoteOutlabTests.length,
        test_price_breakdown: testPriceBreakdown,
        concession_amt: financialResults.concessionAmount || 0,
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
        cancellation_charge: patientData.modificationFee,
        refund_amount: financialResults.refundAmount,
      },
    };

    // console.log(postData)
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
          notify("Booking Edited successfully!");
          if (is_own_lab) {
            setDocumentData({
              ...documentData,
              ...postData,
              test: data,
              cash: cash_to_send,
              mobile: state?.patient_details?.mobile,
              upi: online_to_send,
              ref_by:
                values.referred_by !== "SELF"
                  ? doctors.find((doc) => doc.doctor_uid === values.referred_by)
                      .doctor_name
                  : "SELF",
              package: selectedPackage,
              patient_uid: state?.patient_details?.patient_uid,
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

      setValue("patient_initial", salutation);
      setValue("first_name", state?.patient_details?.first_name);
      setValue("middle_name", state?.patient_details?.middle_name);
      setValue("last_name", state?.patient_details?.last_name);
      setValue("dob", state?.patient_details?.dob);
      setValue("age", state?.patient_details?.age);
      setValue("gender", state?.patient_details?.gender);
      setValue("state", state?.patient_details?.state);
      setValue("district", state?.patient_details?.district);
      setValue("street_address", state?.patient_details?.street_address);
      setValue("city", state?.patient_details?.city);
      setValue("pincode", state?.patient_details?.pincode);
      setValue("mobile", state?.patient_details?.mobile);
      setValue("email", state?.patient_details?.email);
      setValue("cash_to_send", 0);
      setValue("online_to_send", 0);
      setValue("referred_by", state?.referred_by);
    };

    initializeData();
  }, []);

  useEffect(() => {
    // Calculate test amount
    const testAmount = data.reduce(
      (sum, test) => sum + Number(test.test_price),
      0
    );

    // Calculate package amount
    const packageAmount = selectedPackage.reduce(
      (sum, pkg) => sum + Number(pkg.package_price),
      0
    );

    // Calculate concession base amount (only on applicable items)
    const concessionBaseAmount =
      data
        .filter((test) => test.concession_applicable)
        .reduce((sum, test) => sum + Number(test.test_price), 0) +
      selectedPackage
        .filter((pkg) => pkg.concession_applicable)
        .reduce((sum, pkg) => sum + Number(pkg.package_price), 0);

    // Calculate concession amount
    let concessionAmount = 0;
    if (patientData?.financials?.concessionPercent?.includes("%")) {
      const percent = parseInt(patientData?.financials?.concessionPercent, 10);
      concessionAmount = Math.floor(concessionBaseAmount * (percent / 100));
    } else {
      concessionAmount = Number(patientData?.financials?.concessionPercent);
    }

    // Calculate totals
    const totalAmount =
      testAmount +
      packageAmount +
      patientData?.financials?.eLockerFee +
      patientData?.financials?.homeCharges;
    const netPayBasic = totalAmount - concessionAmount;
    const netPayWithFee = netPayBasic + patientData?.modificationFee;

    // Calculate refund or balance
    const paidAmount = patientData.financials.paidAmount;
    const refundAmount =
      paidAmount > netPayWithFee ? paidAmount - netPayWithFee : 0;
    const newBalance =
      paidAmount < netPayWithFee ? netPayWithFee - paidAmount : 0;

    // Update financial results
    setFinancialResults({
      testAmount,
      packageAmount,
      concessionBaseAmount,
      concessionAmount,
      totalAmount,
      netPayBasic,
      netPayWithFee,
      modificationFee: patientData.modificationFee,
      paidAmount,
      refundAmount,
      newBalance,
    });
  }, [data, selectedPackage, patientData]);

  useEffect(() => {
    if (!isNaN(cash_to_send) && !isNaN(online_to_send)) {
      setBalance(financialResults?.newBalance - cash_to_send - online_to_send);
    }
  }, [
    cash_to_send,
    online_to_send,
    data,
    selectedPackage,
    patientData,
    financialResults,
  ]);

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken({ ...decoded, permissions: decoded.permissions || [] });
    }
  }, [authToken]);

  if (isLoading) {
    return (
      <div className="pt-16 bg-white">
        <Spinner />
      </div>
    );
  }

  return (
    <form
      className="bg-white flex gap-2 pb-4"
      onSubmit={handleSubmit(onSubmitForm)}
    >
      <div className="flex-grow">
        {/* Patient Information */}
        <PatientInfo
          register={register}
          watch={watch}
          errors={errors}
          setValue={setValue}
          decodedToken={decodedToken}
          doctors={doctors}
          age={age}
          setAge={setAge}
        />

        {/* Add New Test */}
        {(decodedToken?.user_type === "ADMIN" ||
          decodedToken?.permissions?.includes("modify-tests")) && (
          <div className="mt-6 ps-8">
            <SearchTest
              data={data}
              setData={setData}
              authToken={authToken}
              center_uid={state.center_uid}
              isCenterSelected={!is_own_lab}
            />
          </div>
        )}

        {/* Add New Package */}
        {(decodedToken?.user_type === "ADMIN" ||
          decodedToken?.permissions.includes("modify-tests")) && (
          <div className="flex gap-4 flex-wrap items-center mb-8 mt-2 ps-8">
            <p>Packages: </p>
            <PackageList
              data={selectedPackage}
              setSelecetedPackage={setSelecetedPackage}
            />
          </div>
        )}

        {/* Test Preview */}
        {data.length > 0 && (
          <TestPreview
            data={data}
            setData={setData}
            prevTests={prevTests}
            setRefundTests={setRefundTests}
            setIsCancelBookingOpen={setIsCancelBookingOpen}
            decodedToken={decodedToken}
          />
        )}

        {/* Package Preview */}
        {selectedPackage.length > 0 && (
          <PackagePreview
            selectedPackage={selectedPackage}
            setSelectedPackage={setSelecetedPackage}
            prevPackages={prevPackages}
            setRefundTests={setRefundTests}
          />
        )}

        {/* Refund Preview */}
        {refundTests.length > 0 && (
          <Refund
            setRefundReason={setRefundReason}
            refundTests={refundTests}
            refundReason={refundReason}
          />
        )}
      </div>

      <div className="w-[400px] bg-[#F1F1F1]">
        <FeeSettings
          fees={{
            modificationFee: patientData.modificationFee,
            concessionPercent: patientData.financials.concessionPercent,
            homeCharges: patientData.financials.homeCharges,
            eLockerFee: patientData.financials.eLockerFee,
            testAmt:
              financialResults.testAmount + financialResults.packageAmount,
            totalAmt: financialResults.totalAmount,
            netAmt: financialResults.netPayBasic,
            paidAmt: patientData.financials.paidAmount,
            refundAmt: financialResults.refundAmount,
            balanceAmt: financialResults.newBalance,
          }}
          onChange={updateFee}
          is_own_lab={is_own_lab}
          refundTests={refundTests}
          register={register}
          watch={watch}
          setValue={setValue}
          balance={balance}
          setBalance={setBalance}
          cash_to_send={cash_to_send}
          online_to_send={online_to_send}
        />

        <div className="flex justify-end my-4 mx-6">
          <Button type={"submit"} title={"Submit"} />
        </div>
      </div>

      <DownloadBillAndRefund
        authToken={authToken}
        open={open}
        documentData={documentData}
        balance={balance}
        refundTests={refundTests}
        prevAmount={state?.transaction_details?.net_pay}
        paidAmt={patientData.financials.paidAmount}
        base64={base64}
        refundAmount={financialResults.refundAmount}
        cancellation_charge={patientData.modificationFee}
      />

      <CancelBookingModal
        prevAmount={Number(state?.transaction_details?.net_pay)}
        base64={base64}
        isCancelBookingOpen={isCancelBookingOpen}
        setIsCancelBookingOpen={setIsCancelBookingOpen}
        data={data}
        homeCharges={Number(state?.transaction_details?.home_charges)}
        selectedPackage={selectedPackage}
        refundTests={refundTests}
        paidAmount={
          Number(state?.transaction_details?.payment_mode?.CASH) +
          Number(state?.transaction_details?.payment_mode?.ONLINE)
        }
        report_uid={state.report_uid}
        authToken={authToken}
        is_own_lab={is_own_lab}
      />
    </form>
  );
};

export default EditBookingAndPatientDetails;
