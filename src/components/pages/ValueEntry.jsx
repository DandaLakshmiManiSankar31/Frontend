// import ReactQuill from 'react-quill';
// import "react-quill/dist/quill.snow.css";
import React, { useEffect, useState } from "react";
import HorizontalLine from "../Universal/HorizontalLine";
import { Table, Collapse, Tooltip } from "antd";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";
import Button from "../Universal/Button";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import Delete from "../../assets/icons/delete.svg";
import {
  FETCH_COMPLETE_REPORT_DATAV2,
  UPDATE_REPORT_VALUE,
} from "../../config";
import { jwtDecode } from "jwt-decode";
import {
  EditOutlined,
  PlusOutlined,
  SettingFilled,
  WarningOutlined,
  PlusCircleOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import {
  ClassicEditor,
  Context,
  Bold,
  Essentials,
  Italic,
  Paragraph,
  ContextWatchdog,
  Heading,
  List,
} from "ckeditor5";
import { CKEditor, CKEditorContext } from "@ckeditor/ckeditor5-react";

import "ckeditor5/ckeditor5.css";
import { axiosInstance } from "@config/axiosconfig";
import Label from "../styled/Label";
import CommunicatePng from "../../assets/img/communicate.svg";
import OutlinedButton from "../Universal/OutlinedButton";
import Delta from "../../assets/img/delta.svg";
import DisabledInput from "../Universal/DisabledInput";
import ThreeToggleTab from "../Universal/ThreeToggleTab";
import RejectionSampleByTech from "../UI/rejectionSamples/RejectionSampleByTech";
import EditPng from "../../assets/img/edit.png";
import CollapseBtn from "../../assets/img/collapsebutton.png";
import AntSpinner from "../Universal/AntSpinner";
import ConfirmationModal from "../Universal/ConfirmationModal";
import moment from "moment";
import Formula from "../../assets/icons/formula.svg";
import Up from "../../assets/icons/up-arrow.png";
import Down from "../../assets/icons/down-arrow.png";
import Select from "../UI/valuentry/Select";
import { TextArea } from "../styled/StyledComponents";
import { set } from "react-hook-form";
// import { Select } from '../styled/StyledComponents';
import InterimSvg from "../../assets/confirmationicons/interim.svg";
import FinalSvg from "../../assets/confirmationicons/final-report.svg";
import { ExpandedContent } from "../UI/report/expandContent";

const Input = styled.input`
  background: #fafafa;
`;

const notify = () => toast.success("Values added succesfully!");
const feedNotify = () => toast.success("Feedback sent succesfully");
const warnCompleteNotify = () => toast.warn("Please fill all the values!");
const warnPendingNotify = () => toast.warn("Please fill atleast one value!");
const errorNotify = () =>
  toast.error("Something went wrong, Please try again later!");
const addOptionNotify = () => toast.success("Option added successfully!");
const deleteOptionNotify = () => toast.success("Option deleted successfully!");
const updateOptionNotify = () => toast.success("Option updated successfully!");

const ValueEntry = () => {
  const { state } = useLocation();

  const [data, setData] = useState([]);
  const [inputValues, setInputValues] = useState({});
  const [packageValues, setPackageValues] = useState({});
  const [totalInputs, setTotalInputs] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [decodedToken, setDecodedToken] = useState({});
  const [reportNote, setReportNote] = useState("");
  const [packages, setPackages] = useState([]);
  const [patientDetails, setPatientDetails] = useState({});
  const [rejectionModal, setRejectionModal] = useState({
    open: false,
    test_uid: "",
  });
  const [registeredAt, setRegisteredAt] = useState("");
  const [clicalHistory, setClinicalHistory] = useState([]);
  const [reportIsLoading, setReportIsLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    report_type: "",
  });
  const [sampleUid, setSampleqUid] = useState("");
  const [patientRegisteredAt, setPatientRegisteredAt] = useState("");
  const [textual_input_parameters, setTextualInputParameters] = useState({});
  const [remarkInputIds, setRemarkInputIds] = useState([]); // Track open input fields
  const [remarkInput, setRemarkInput] = useState({});
  const [notesData, setNotesData] = useState({});
  const [expandedRows, setExpandedRows] = useState({
    section1: [],
    section2: [],
    section3: [],
  });
  const [testInput, setTestInput] = useState("");

  const handleNoteRemark = (test_uid, type, value) => {
    setTestInput(value);
    setNotesData((prevData) => ({
      ...prevData,
      [test_uid]: {
        ...prevData[test_uid],
        [type]: value, // 'remark', 'note', or 'advice'
      },
    }));
  };

  const toggleExpand = (key, section, type) => {
    setExpandedRows((prev) => ({
      ...prev,
      [section]: prev[section].includes(key)
        ? prev[section].filter((id) => id !== key)
        : [...prev[section], key],
    }));
    clearField(key, type);
  };

  const clearField = (test_uid, type) => {
    setTestInput("");
    setNotesData((prevData) => ({
      ...prevData,
      [test_uid]: {
        ...prevData[test_uid],
        [type]: "",
      },
    }));
    setNotesData((prevData) => {
      const updatedData = { ...prevData };
      if (updatedData[test_uid]) {
        delete updatedData[test_uid][type];
        if (Object.keys(updatedData[test_uid]).length === 0) {
          delete updatedData[test_uid];
        }
      }
      return updatedData;
    });
  };

  const toggleRemarkField = (parameter_uid) => {
    if (remarkInput[parameter_uid]) {
      toast.error("Remark already added");
    } else {
      setRemarkInput((prevData) => ({
        ...prevData,
        [parameter_uid]: "",
      }));
    }
  };

  const clearRemarkField = (parameter_uid) => {
    setRemarkInputIds((prev) => prev.filter((id) => id !== parameter_uid)); // Hide input field
    setRemarkInput((prev) => {
      const updatedState = { ...prev };
      delete updatedState[parameter_uid]; // Removes the key from the object
      return updatedState;
    }); // Clear input text
  };

  const handleRemarkChange = (parameter_uid, value) => {
    setRemarkInput((prev) => ({ ...prev, [parameter_uid]: value }));
  };

  const handleInputChange = (e, parameter_uid, param, testDetails, isEdited) => {
    const newValue = e.target.value;

    setInputValues((prevState) => {
      const updatedValues = {
        ...prevState,
        [parameter_uid]: {
          ...prevState[parameter_uid],
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: newValue,
          isEdited:
            param.param_type === "FORMULATED" ||
              param.param_type === "FORMULATED_WITH_PLACEHOLDER"
              ? true
              : prevState[parameter_uid]?.isEdited,
        },
      };
      if (isEdited) {
        return updatedValues;
      }
      return calculateFormulatedParams(testDetails, updatedValues);
    });

    if ((param.is_refer_interpretation || param.is_empty_ref_range) && !inputValues[parameter_uid]?.observation_type) {
      console.log("first")
      handleObservationTypeChange(
        "NORMAL",
        parameter_uid
      )
    }
  };

  const handlePackageIpnutChange = (
    e,
    parameter_uid,
    param,
    package_uid,
    testDetails,
    isEdited
  ) => {
    const newValue = e.target.value;
    setPackageValues((prevState) => {
      const updatedValues = {
        ...prevState,
        [package_uid + "_" + parameter_uid]: {
          package_uid,
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: newValue,
          isEdited:
            param.param_type === "FORMULATED" || param.param_type === "FORMULATED_WITH_PLACEHOLDER"
              ? true
              : prevState[package_uid + "_" + parameter_uid]?.isEdited,
        },
      };

      if (isEdited) {
        return updatedValues;
      }
      return calculateFormulatedParamsForPackage(
        testDetails,
        updatedValues,
        package_uid
      );
    });

    if ((param.is_refer_interpretation || param.is_empty_ref_range) && !packageValues[package_uid + "_" + parameter_uid]?.observation_type) {
      handlePackageObservationTypeChange(
        "NORMAL",
        parameter_uid,
        package_uid
      )
    }
  };

  const handleResultChange = (e, parameter_uid, param) => {
    const newValue = e.target.value;

    setInputValues((prevState) => {
      const updatedValues = {
        ...prevState,
        [parameter_uid]: {
          ...prevState[parameter_uid],
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: newValue,
          isEdited:
            param.param_type === "FORMULATED"
              ? true
              : prevState[parameter_uid]?.isEdited,
        },
      };
      return updatedValues;
    });
  };

  const handlePackageResultChange = (e, parameter_uid, param, package_uid) => {
    const newValue = e.target.value;

    setPackageValues((prevState) => ({
      ...prevState,
      [package_uid + "_" + parameter_uid]: {
        ...prevState[package_uid + "_" + parameter_uid],
        package_uid,
        test_uid: param.test_uid,
        param_uid: parameter_uid,
        value: newValue,
        isEdited:
          param.param_type === "FORMULATED"
            ? true
            : prevState[parameter_uid]?.isEdited,
      },
    }));
  };

  const handleObservationTypeChange = (newValue, parameter_uid) => {
    setInputValues((prevState) => {
      const updatedValues = {
        ...prevState,
        [parameter_uid]: {
          ...prevState[parameter_uid],
          observation_type: newValue,
        },
      };
      return updatedValues;
    });
  };

  const handlePackageObservationTypeChange = (
    newValue,
    parameter_uid,
    package_uid
  ) => {

    setPackageValues((prevState) => {
      const updatedValues = {
        ...prevState,
        [package_uid + "_" + parameter_uid]: {
          ...prevState[package_uid + "_" + parameter_uid],
          observation_type: newValue,
        },
      };
      return updatedValues;
    });
  };

  function calculateFormulatedParams(testDetails, inputValues) {
    const updatedValues = { ...inputValues };
    const formulatedParams = testDetails.param.filter(
      (p) => p.param_type === "FORMULATED" || p.param_type === "FORMULATED_WITH_PLACEHOLDER"
    );

    const computeFormula = (param) => {
      const { formula, parameter_uid } = param;

      if (!formula) return false;

      const paramUids = formula.match(/\b(?:[A-Za-z_]+_[A-Za-z0-9]{13}|[A-Za-z0-9]{13})\b/g) || [];

      const allFilled = paramUids.every((uid) => {
        const value = parseFloat(updatedValues[uid]?.value);
        return !isNaN(value);
      });

      if (!allFilled) {
        updatedValues[parameter_uid] = {
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: "",
          isEdited: true,
        };
        return false;
      }

      let expr = formula;
      paramUids.forEach((uid) => {
        const value = parseFloat(updatedValues[uid]?.value) || 0;
        expr = expr.replace(new RegExp(`\\b${uid}\\b`, "g"), value);
      });

      try {
        const result = eval(expr);

        const rawRounded = Math.round(result * 100) / 100;
        const noTrailingZeros = parseFloat(rawRounded.toFixed(2));

        const previousValue = updatedValues[parameter_uid]?.value;
        if (previousValue !== noTrailingZeros.toString()) {
          updatedValues[parameter_uid] = {
            test_uid: param.test_uid,
            param_uid: parameter_uid,
            isEdited: true,
            value: noTrailingZeros.toString(),
          };
          return true;
        }

        return false;
      } catch (err) {
        console.error(`Error computing formula for ${parameter_uid}:`, err);
        updatedValues[parameter_uid] = {
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: "",
          isEdited: true,
        };
        return false;
      }
    };

    // Use a single pass to compute each formulated parameter only once
    let didCompute;
    do {
      didCompute = false;

      formulatedParams.forEach((param) => {
        const computed = computeFormula(param);
        if (computed) didCompute = true;
      });
    } while (didCompute);

    return updatedValues;
  };

  function calculateFormulatedParamsForPackage(
    testDetails,
    inputValues,
    package_uid
  ) {
    const updatedValues = { ...inputValues };
    const formulatedParams = testDetails.param.filter(
      (p) => p.param_type === "FORMULATED" || p.param_type === "FORMULATED_WITH_PLACEHOLDER"
    );

    const computeFormula = (param) => {
      const { formula, parameter_uid } = param;

      if (!formula) return false;

      const paramUids = formula.match(/\b(?:[A-Za-z_]+_[A-Za-z0-9]{13}|[A-Za-z0-9]{13})\b/g) || [];

      const allFilled = paramUids.every((uid) => {
        const value = parseFloat(updatedValues[package_uid + "_" + uid]?.value);
        return !isNaN(value);
      });

      if (!allFilled) {
        updatedValues[package_uid + "_" + parameter_uid] = {
          package_uid,
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: "",
          isEdited: true,
        };
        return false;
      }

      let expr = formula;
      paramUids.forEach((uid) => {
        const value =
          parseFloat(updatedValues[package_uid + "_" + uid]?.value) || 0;
        expr = expr.replace(new RegExp(`\\b${uid}\\b`, "g"), value);
      });

      try {
        const result = eval(expr);

        const rawRounded = Math.round(result * 100) / 100;
        const noTrailingZeros = parseFloat(rawRounded.toFixed(2));

        const previousValue =
          updatedValues[package_uid + "_" + parameter_uid]?.value;
        if (previousValue !== noTrailingZeros.toString()) {
          updatedValues[package_uid + "_" + parameter_uid] = {
            package_uid,
            test_uid: param.test_uid,
            param_uid: parameter_uid,
            isEdited: true,
            value: noTrailingZeros.toString(),
          };
          return true;
        }

        return false;
      } catch (err) {
        console.error(
          `Error computing formula for ${package_uid + "_" + parameter_uid}:`,
          err
        );
        updatedValues[parameter_uid] = {
          package_uid,
          test_uid: param.test_uid,
          param_uid: parameter_uid,
          value: "",
          isEdited: true,
        };
        return false;
      }
    };

    // Use a single pass to compute each formulated parameter only once
    let didCompute;
    do {
      didCompute = false;

      formulatedParams.forEach((param) => {
        const computed = computeFormula(param);
        if (computed) didCompute = true;
      });
    } while (didCompute);

    return updatedValues;
  };

  function calculateDaysFromDOB(dob) {
    const dobDate = new Date(dob);

    const currentDate = new Date();

    const differenceMs = currentDate - dobDate;

    const daysDifference = Math.floor(differenceMs / (1000 * 60 * 60 * 24));
    return daysDifference;
  };

  const dob = patientDetails.dob;
  const days = calculateDaysFromDOB(dob);

  const columns = [
    {
      title: "Sample Status",
      width: "10%",
      render: (_, record) => (
        <ThreeToggleTab
          onChange={() =>
            setRejectionModal({ open: true, test_uid: record.test_uid })
          }
          patient_uid={patientDetails.patient_uid}
          test_uid={record.test_uid}
          report_uid={state}
          lab_uid={decodedToken?.uid}
          fetchReportDetails={fetchReportDetails}
          lab_tech_status={record.lab_tech_status}
          accession_status={record.accession_status}
          token={authToken}
          rejectionModal={rejectionModal}
          setRejectionModal={setRejectionModal}
          phlebo_uid={record.phlebo_uid}
          patient_registered_at={registeredAt}
          enable_acception={record.enable_acception}
          investigation_type={"TEST"}
        />
      ),
    },
    {
      title: "Investigations",
      width: "20%",
      dataIndex: "testname",
      render: (text, record) => (
        <div>
          <p className="font-bold">
            {text} <span className="gray-text">({record.bussiness_type})</span>
          </p>
        </div>
      ),
    },
    {
      title: (
        <div className="flex gap-4">
          <p className="w-[60%]">Parameter / Observed Value</p>
          <p className="w-[10%]">Unit</p>
          <p className="w-[30%]">Bio. Reference Range</p>
        </div>
      ),
      render: (_, record) => {
        let prev_param_heading = "";

        return (
          <div className="mb-6">
            {record.param.map((param, index) => {
              const isNewHeading = prev_param_heading !== param.param_heading;
              const current_param_heading = isNewHeading
                ? param.param_heading
                : "";
              prev_param_heading = param.param_heading;

              return (
                <div key={param.parameter + index}>
                  {isNewHeading && current_param_heading && (
                    <p className="font-bold whitespace-nowrap text-base mt-4">
                      {current_param_heading}
                    </p>
                  )}

                  {param.ref_range?.map((item, index) => {
                    const parameter_uid = param.parameter_uid;

                    if (
                      item?.gender?.toLowerCase() ===
                      patientDetails?.gender[0]?.toLowerCase()
                    ) {
                      let dayto = Number(item.dayto);
                      let dayfrom = Number(item.dayfrom);
                      switch (item.entrytype) {
                        case "Y":
                          dayto = dayto * 365;
                          dayfrom = dayfrom * 365;
                          break;
                        case "M":
                          dayto = dayto * 30;
                          dayfrom = dayfrom * 30;
                          break;
                        case "D":
                          break;
                        default:
                          break;
                      }
                      if (dayfrom <= days && days < dayto) {

                        let placeholders = [];
                        if (param.param_type === "FORMULATED_WITH_PLACEHOLDER") {
                          const { formula } = param;
                          placeholders = formula.match(/\b[a-zA-Z_]+_[a-zA-Z0-9]+\b/g) || [];
                        }

                        let inputValue = inputValues[parameter_uid]?.value;
                        const placeholderValues = placeholders.reduce((acc, curr) => {
                          const value = inputValues[curr]?.value;
                          if (value !== undefined) {
                            acc[curr] = value;
                          }
                          return acc;
                        }, {});

                        if (!param.is_textual_report) {
                          const panic_high = item.panichigh;
                          const panic_low = item.paniclow;
                          let panic_type = "NORMAL";
                          if (
                            panic_high !== " " &&
                            panic_low !== " " &&
                            inputValue !== undefined
                          ) {
                            if (inputValue < parseFloat(panic_low)) {
                              panic_type = "LOW";
                            } else if (inputValue > parseFloat(panic_high)) {
                              panic_type = "HIGH";
                            }
                          }

                          if (inputValue === "") {
                            panic_type = "NORMAL";
                          }

                          return (
                            <div key={parameter_uid} className="flex gap-8">
                              <div className="w-[60%] flex gap-4">
                                <div className="w-3/4">
                                  {placeholders.map(placeholder => (
                                    <p key={placeholder + "a"} className="h-8">{placeholder.split("_")[0]}</p>
                                  ))}
                                  <p
                                    className={`h-8 ${placeholders.length && "mt-1"} ${(panic_type !== "NORMAL" || inputValues[parameter_uid]
                                      ?.observation_type === "ABNORMAL") && "font-bold"
                                      }`}
                                  >
                                    {param.parameter}
                                  </p>
                                </div>

                                <div className="flex gap-2 mt-1">
                                  <div>
                                    <div className="flex flex-col gap-1">
                                      {placeholders.map((placeholder, index) => (
                                        <div className="flex gap-2 items-center justify-end">
                                          <Input
                                            key={placeholder}
                                            type="text"
                                            className={`focus:outline-none px-1 max-w-[200px] w-fit h-8 border-[1px] border-[#adadad] rounded-md ms-7 ${panic_type !== "NORMAL" &&
                                              "ms-11"
                                              }`}
                                            value={placeholderValues[placeholder] || ""}
                                            placeholder={`${placeholder.split("_")[0]} as per reagent`}
                                            onChange={(e) => {
                                              handleInputChange(
                                                e,
                                                placeholder,
                                                param,
                                                record,
                                                false
                                              )
                                            }
                                            }
                                            disabled={
                                              !(
                                                decodedToken.uid ===
                                                record.lab_uid &&
                                                record.accession_status ===
                                                "ACCEPTED" &&
                                                record.lab_tech_status ===
                                                "ACCEPTED"
                                              )
                                            }
                                          />
                                          <Tooltip title="This will not appear in the final report.">
                                            <InfoCircleOutlined className="text-2xl text-gray-500" />
                                          </Tooltip>
                                        </div>
                                      ))}
                                      <div className="flex gap-2 items-center">
                                        {param.param_type !== "NORMAL" && (
                                          <Tooltip
                                            title={param.decrypted_formula}
                                            overlayClassName="text-xs"
                                          >
                                            <div className="bg-secondary w-5 h-5 rounded-md  flex flex-col justify-center items-center border-[#6a6a6a] border-[1px]">
                                              <img src={Formula} alt="" />
                                            </div>
                                          </Tooltip>
                                        )}

                                        {panic_type === "LOW" && <p>L</p>}
                                        {panic_type === "HIGH" && <p>H</p>}

                                        <Input
                                          type="text"
                                          className={`focus:outline-none px-1 max-w-[200px] h-8 border-[1px] border-[#adadad] rounded-md ${(panic_type !== "NORMAL" || inputValues[parameter_uid]
                                            ?.observation_type === "ABNORMAL") &&
                                            "text-red-600"
                                            }`}
                                          style={{
                                            borderColor:
                                              (param.param_type === "FORMULATED" ||
                                                param.param_type ===
                                                "FORMULATED_WITH_PLACEHOLDER") &&
                                              "#E69C1B",
                                          }}
                                          value={inputValue || ""}
                                          onChange={(e) =>
                                            handleInputChange(
                                              e,
                                              parameter_uid,
                                              param,
                                              record,
                                              param.param_type === "FORMULATED" ||
                                              param.param_type ===
                                              "FORMULATED_WITH_PLACEHOLDER",
                                            )
                                          }
                                          disabled={
                                            !(
                                              decodedToken.uid ===
                                              record.lab_uid &&
                                              record.accession_status ===
                                              "ACCEPTED" &&
                                              record.lab_tech_status ===
                                              "ACCEPTED"
                                            )
                                          }
                                        />
                                        <div
                                          className="rounded-full bg-primary text-white w-6 h-6 flex justify-center items-center cursor-pointer"
                                          onClick={() =>
                                            toggleRemarkField(parameter_uid)
                                          }
                                        >
                                          <PlusOutlined />
                                        </div>
                                      </div>
                                    </div>

                                    {Object.hasOwn(
                                      remarkInput,
                                      parameter_uid
                                    ) && (
                                        <div className="mt-2 flex space-x-1">
                                          <TextArea
                                            placeholder="Write Remark(max-100)"
                                            value={
                                              remarkInput[parameter_uid] || ""
                                            }
                                            // rows={5}
                                            maxLength={400}
                                            // width="180px"
                                            // height="120px"

                                            onChange={(e) =>
                                              handleRemarkChange(
                                                parameter_uid,
                                                e.target.value
                                              )
                                            }
                                          />
                                          <div
                                            onClick={() =>
                                              clearRemarkField(parameter_uid)
                                            }
                                          >
                                            <img
                                              src={Delete}
                                              alt=""
                                              className="cursor-pointer w-5 mt-2 "
                                            />
                                          </div>
                                        </div>
                                      )}

                                    {(param.is_empty_ref_range ||
                                      param.is_refer_interpretation) &&
                                      inputValue && (
                                        <form className="flex gap-4 items-center mt-2">
                                          <div className="bg-secondary rounded-full flex items-center py-1 pl-2 pr-4 gap-1">
                                            <input
                                              type="radio"
                                              name={param.parameter_uid}
                                              id={`${param.parameter_uid}_normal`}
                                              value={"NORMAL"}
                                              onChange={(e) =>
                                                handleObservationTypeChange(
                                                  e.target.value,
                                                  parameter_uid
                                                )
                                              }
                                              checked={
                                                inputValues[parameter_uid]
                                                  ?.observation_type ===
                                                "NORMAL"
                                              }
                                            />
                                            <label
                                              htmlFor={`${param.parameter_uid}_normal`}
                                              className="text-[10px]"
                                            >
                                              Normal
                                            </label>
                                          </div>

                                          <div className="bg-[#FFDDDD] rounded-full flex items-center py-1 pl-2 pr-4 gap-1">
                                            <input
                                              type="radio"
                                              name={param.parameter_uid}
                                              id={`${param.parameter_uid}_abnormal`}
                                              value={"ABNORMAL"}
                                              onChange={(e) =>
                                                handleObservationTypeChange(
                                                  e.target.value,
                                                  parameter_uid
                                                )
                                              }
                                              checked={
                                                inputValues[parameter_uid]
                                                  ?.observation_type ===
                                                "ABNORMAL"
                                              }
                                            />
                                            <label
                                              htmlFor={`${param.parameter_uid}_abnormal`}
                                              className="text-[10px] text-red-600"
                                            >
                                              Abnormal
                                            </label>
                                          </div>
                                        </form>
                                      )}

                                    {!isNaN(Number(inputValue)) &&
                                      inputValue.trim() !== "" &&
                                      panic_high !== " " &&
                                      Number(inputValue) >=
                                      Number(panic_high) * 5 && (
                                        <div className="text-red-600 text-xs mt-1 items-start flex gap-2 max-w-[200px]">
                                          <WarningOutlined className="mt-1" />
                                          <p>
                                            {inputValue} is{" "}
                                            {Math.floor(
                                              inputValue / panic_high
                                            )}{" "}
                                            times higher than {panic_high}.
                                            Kindly double check the result
                                            before reporting
                                          </p>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <div className="w-[13%]">
                                {placeholders.map(placeholder => (
                                  <p key={placeholder + "unit"} className="h-8"></p>
                                ))}
                                <p
                                  className={`${placeholders.length && "mt-1"} h-8 ${(panic_type !== "NORMAL" || inputValues[parameter_uid]
                                    ?.observation_type === "ABNORMAL") && "font-bold"
                                    }`}
                                >
                                  {param.parameter_units}
                                </p>
                              </div>
                              <div className="w-[27%]">
                                {placeholders.map(placeholder => (
                                  <p key={placeholder + "normalrange"} className="h-8"></p>
                                ))}
                                <p
                                  key={item.normalrange + index}
                                  className={`${placeholders.length && "mt-1"} ${(panic_type !== "NORMAL" || inputValues[parameter_uid]
                                    ?.observation_type === "ABNORMAL") && "font-bold"
                                    } min-h-8`}
                                >
                                  {item?.normalrange
                                    ?.split("|")
                                    ?.map((item, index) => (
                                      <span key={index}>{item}</span>
                                    ))}
                                </p>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div key={parameter_uid} className="flex gap-8 ">
                              <div className="w-[60%] flex gap-4 ">
                                <div className="w-3/4">
                                  <p
                                    className={`${!textual_input_parameters[
                                      parameter_uid
                                    ]?.normalresults?.includes(
                                      inputValues[parameter_uid]?.value
                                    ) &&
                                      inputValues[parameter_uid]?.value &&
                                      "font-bold"
                                      }`}
                                  >
                                    {param.parameter}
                                  </p>
                                </div>
                                <div className="flex flex-col">
                                  <div className="flex">
                                    <Select
                                      val={inputValues[parameter_uid]?.value}
                                      options={
                                        textual_input_parameters[parameter_uid]
                                          ?.possibleresults
                                      }
                                      onChange={(selectedValue) =>
                                        handleResultChange(
                                          { target: { value: selectedValue } },
                                          parameter_uid,
                                          param
                                        )
                                      }
                                      normalresults={
                                        textual_input_parameters[parameter_uid]
                                          ?.normalresults
                                      }
                                      test_uid={record.test_uid}
                                      parameter_uid={parameter_uid}
                                      textual_input_parameters={
                                        textual_input_parameters
                                      }
                                      setTextualInputParameters={
                                        setTextualInputParameters
                                      }
                                      token={authToken}
                                      addOptionNotify={addOptionNotify}
                                      deleteOptionNotify={deleteOptionNotify}
                                      updateOptionNotify={updateOptionNotify}
                                      errorNotify={errorNotify}
                                      disabled={
                                        !(
                                          decodedToken.uid ===
                                          record.lab_uid &&
                                          record.accession_status ===
                                          "ACCEPTED" &&
                                          record.lab_tech_status ===
                                          "ACCEPTED"
                                        )
                                      }
                                    />
                                    <div
                                      className="rounded-full bg-primary text-white w-6 h-6 flex justify-center items-center cursor-pointer ml-2 mt-2"
                                      onClick={() =>
                                        toggleRemarkField(parameter_uid)
                                      }
                                    >
                                      <PlusOutlined />
                                    </div>
                                  </div>
                                  <div>
                                    {Object.hasOwn(
                                      remarkInput,
                                      parameter_uid
                                    ) && (
                                        <div className="mt-2 flex space-x-1">
                                          <TextArea
                                            value={
                                              remarkInput[parameter_uid] || ""
                                            }
                                            onChange={(e) =>
                                              handleRemarkChange(
                                                parameter_uid,
                                                e.target.value
                                              )
                                            }
                                            placeholder="Write Remark(max-100)"
                                            rows={5}
                                            className="mt-1"
                                            maxLength={400}
                                            width="180px"
                                            height="120px"
                                          />
                                          <div
                                            onClick={() =>
                                              clearRemarkField(parameter_uid)
                                            }
                                          >
                                            <img
                                              src={Delete}
                                              alt=""
                                              className="cursor-pointer w-5 mt-2 "
                                            />
                                          </div>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <div className="w-[13%]">
                                <p
                                  className={`${!textual_input_parameters[
                                    parameter_uid
                                  ]?.normalresults?.includes(
                                    inputValues[parameter_uid]?.value
                                  ) &&
                                    inputValues[parameter_uid]?.value &&
                                    "font-bold"
                                    }`}
                                >
                                  {param.parameter_units}
                                </p>
                              </div>
                              <div className="w-[27%]">
                                <p
                                  key={item.normalrange + index}
                                  className={`${!textual_input_parameters[
                                    parameter_uid
                                  ]?.normalresults?.includes(
                                    inputValues[parameter_uid]?.value
                                  ) &&
                                    inputValues[parameter_uid]?.value &&
                                    "font-bold"
                                    } min-h-[24px]`}
                                >
                                  {item.normalrange
                                    .split("|")
                                    .map((item, index) => (
                                      <span key={index}>{item}</span>
                                    ))}
                                </p>
                              </div>
                            </div>
                          );
                        }
                      }
                    }
                  })}
                </div>
              );
            })}
          </div>
        );
      },
    },
  ];

  const packageColumns = [
    {
      title: "Investigations",
      width: "20%",
      dataIndex: "testname",
      render: (text, record) => (
        <div>
          <p>{text}</p>
        </div>
      ),
    },
    {
      title: (
        <div className="flex gap-4">
          <p className="w-[60%]">Parameter / Observed Value</p>
          <p className="w-[10%]">Unit</p>
          <p className="w-[30%]">Bio. Reference Range</p>
          {/* <p className='w-[10%]'>Delta</p> */}
        </div>
      ),
      render: (_, record) => {
        let prev_param_heading = "";

        return (
          <div className="mb-6">
            {record.param.map((param, index) => {
              const isNewHeading = prev_param_heading !== param.param_heading;
              const current_param_heading = isNewHeading
                ? param.param_heading
                : "";
              prev_param_heading = param.param_heading;

              return (
                <div key={param.parameter + index}>
                  {isNewHeading && current_param_heading && (
                    <p className="font-bold whitespace-nowrap text-base mt-4">
                      {current_param_heading}
                    </p>
                  )}

                  {param.ref_range?.map((item, index) => {
                    const parameter_uid = param.parameter_uid;

                    if (
                      item?.gender?.toLowerCase() ===
                      patientDetails?.gender[0]?.toLowerCase()
                    ) {
                      let dayto = Number(item.dayto);
                      let dayfrom = Number(item.dayfrom);
                      switch (item.entrytype) {
                        case "Y":
                          dayto = dayto * 365;
                          dayfrom = dayfrom * 365;
                          break;
                        case "M":
                          dayto = dayto * 30;
                          dayfrom = dayfrom * 30;
                          break;
                        case "D":
                          break;
                        default:
                          break;
                      }
                      if (dayfrom <= days && days < dayto) {
                        let placeholders = [];
                        if (param.param_type === "FORMULATED_WITH_PLACEHOLDER") {
                          const { formula } = param;
                          placeholders = formula.match(/\b[a-zA-Z_]+_[a-zA-Z0-9]+\b/g) || [];
                        }

                        let inputValue =
                          packageValues[
                            record.package_uid + "_" + parameter_uid
                          ]?.value;

                        const placeholderValues = placeholders.reduce((acc, curr) => {
                          const value = packageValues[record.package_uid + "_" + curr]?.value;
                          if (value !== undefined) {
                            acc[record.package_uid + "_" + curr] = value;
                          }
                          return acc;
                        }, {});

                        if (!param.is_textual_report) {
                          const panic_high = item.panichigh;
                          const panic_low = item.paniclow;
                          let panic_type = "NORMAL";
                          if (
                            panic_high !== " " &&
                            panic_low !== " " &&
                            inputValue !== undefined
                          ) {
                            if (inputValue < parseFloat(panic_low)) {
                              panic_type = "LOW";
                            } else if (inputValue > parseFloat(panic_high)) {
                              panic_type = "HIGH";
                            }
                          }

                          if (inputValue === "") {
                            panic_type = "NORMAL";
                          }
                          return (
                            <div key={parameter_uid} className="flex gap-8">
                              <div className="w-[60%] flex gap-4 ">
                                <div className="w-3/4">
                                  {placeholders.map(placeholder => (
                                    <p key={placeholder + "a"} className="h-8">{placeholder.split("_")[0]}</p>
                                  ))}
                                  <p
                                    className={`h-8 ${placeholders.length && "mt-1"} ${(panic_type !== "NORMAL" || packageValues[record.package_uid + "_" + parameter_uid]?.observation_type === "ABNORMAL") && "font-bold"
                                      }`}
                                  >
                                    {param.parameter}
                                  </p>

                                </div>
                                <div className="flex gap-2 mt-1">
                                  <div>
                                    <div className="flex flex-col gap-1">
                                      {placeholders.map((placeholder, index) => (
                                        <div className="flex gap-2 items-center justify-end" key={placeholder + index}>
                                          <Input
                                            key={placeholder}
                                            type="text"
                                            className={`focus:outline-none px-1 max-w-[200px] w-fit h-8 border-[1px] border-[#adadad] rounded-md ms-7 ${(panic_type !== "NORMAL" || packageValues[record.package_uid + "_" + parameter_uid]?.observation_type === "ABNORMAL") &&
                                              "ms-11 text-red-600"
                                              }`}
                                            value={placeholderValues[record.package_uid + "_" + placeholder] || ""}
                                            placeholder={`${placeholder.split("_")[0]} as per reagent`}
                                            onChange={(e) => {
                                              handlePackageIpnutChange(
                                                e,
                                                placeholder,
                                                param,
                                                record.package_uid,
                                                record,
                                                false
                                              )
                                            }
                                            }
                                            disabled={
                                              !(
                                                decodedToken.uid ===
                                                record.lab_uid &&
                                                record.accession_status ===
                                                "ACCEPTED" &&
                                                record.lab_tech_status ===
                                                "ACCEPTED"
                                              )
                                            }
                                          />
                                          <Tooltip title="This will not gonna shown in report">
                                            <InfoCircleOutlined className="text-2xl text-gray-500" />
                                          </Tooltip>
                                        </div>
                                      ))}
                                      <div className="flex gap-2 items-center">
                                        {param.param_type !== "NORMAL" && (
                                          <Tooltip
                                            title={param.decrypted_formula}
                                            overlayClassName="text-xs"
                                          >
                                            <div className="bg-secondary w-5 h-5 rounded-md  flex flex-col justify-center items-center border-[#6a6a6a] border-[1px]">
                                              <img src={Formula} alt="" />
                                            </div>
                                          </Tooltip>
                                        )}
                                        {panic_type === "LOW" && <p>L</p>}
                                        {panic_type === "HIGH" && <p>H</p>}
                                        <Input
                                          type="text"
                                          className={`focus:outline-none px-1 max-w-[200px] h-8 border-[1px] border-[#adadad] rounded-md ${(panic_type !== "NORMAL" || packageValues[record.package_uid + "_" + parameter_uid]?.observation_type === "ABNORMAL") &&
                                            "text-red-600"
                                            }`}
                                          style={{
                                            borderColor:
                                              param.param_type === "FORMULATED" &&
                                              "#E69C1B",
                                          }}
                                          value={inputValue || ""}
                                          onChange={(e) =>
                                            handlePackageIpnutChange(
                                              e,
                                              parameter_uid,
                                              param,
                                              record.package_uid,
                                              record,
                                              param.param_type === "FORMULATED" ||
                                              param.param_type ===
                                              "FORMULATED_WITH_PLACEHOLDER",
                                            )
                                          }
                                          disabled={
                                            !(
                                              decodedToken.uid ===
                                              record.lab_uid &&
                                              record.accession_status ===
                                              "ACCEPTED" &&
                                              record.lab_tech_status ===
                                              "ACCEPTED"
                                            )
                                          }
                                        />
                                        <div
                                          key={parameter_uid}
                                          className="rounded-full bg-primary text-white w-6 h-6 flex justify-center items-center cursor-pointer"
                                          onClick={() =>
                                            toggleRemarkField(parameter_uid)
                                          }
                                        >
                                          <PlusOutlined />
                                        </div>
                                      </div>
                                    </div>

                                    {Object.hasOwn(
                                      remarkInput,
                                      parameter_uid
                                    ) && (
                                        <div className="mt-2 flex space-x-1">
                                          <TextArea
                                            placeholder="Write Remark(max-100)"
                                            value={
                                              remarkInput[parameter_uid] || ""
                                            }
                                            // rows={5}
                                            maxLength={400}
                                            // width="180px"
                                            // height="120px"

                                            onChange={(e) =>
                                              handleRemarkChange(
                                                parameter_uid,
                                                e.target.value
                                              )
                                            }
                                          />
                                          <div
                                            onClick={() =>
                                              clearRemarkField(parameter_uid)
                                            }
                                          >
                                            <img
                                              src={Delete}
                                              alt=""
                                              className="cursor-pointer w-5 mt-2 "
                                            />
                                          </div>
                                        </div>
                                      )}

                                    {(param.is_empty_ref_range ||
                                      param.is_refer_interpretation) &&
                                      inputValue && (
                                        <form className="flex gap-4 items-center mt-2">
                                          <div className="bg-secondary rounded-full flex items-center py-1 pl-2 pr-4 gap-1">
                                            <input
                                              type="radio"
                                              name={param.parameter_uid}
                                              id={`${param.parameter_uid}_normal`}
                                              value={"NORMAL"}
                                              onChange={(e) =>
                                                handlePackageObservationTypeChange(
                                                  e.target.value,
                                                  parameter_uid,
                                                  record.package_uid
                                                )
                                              }
                                              checked={
                                                packageValues[
                                                  record.package_uid +
                                                  "_" +
                                                  parameter_uid
                                                ]?.observation_type === "NORMAL"
                                              }
                                            />
                                            <label
                                              htmlFor={`${param.parameter_uid}_normal`}
                                              className="text-[10px]"
                                            >
                                              Normal
                                            </label>
                                          </div>

                                          <div className="bg-[#FFDDDD] rounded-full flex items-center py-1 pl-2 pr-4 gap-1">
                                            <input
                                              type="radio"
                                              name={param.parameter_uid}
                                              id={`${param.parameter_uid}_abnormal`}
                                              value={"ABNORMAL"}
                                              onChange={(e) =>
                                                handlePackageObservationTypeChange(
                                                  e.target.value,
                                                  parameter_uid,
                                                  record.package_uid
                                                )
                                              }
                                              checked={
                                                packageValues[
                                                  record.package_uid +
                                                  "_" +
                                                  parameter_uid
                                                ]?.observation_type ===
                                                "ABNORMAL"
                                              }
                                            />

                                            <label
                                              htmlFor={`${param.parameter_uid}_abnormal`}
                                              className="text-[10px] text-red-600"
                                            >
                                              Abnormal
                                            </label>
                                          </div>
                                        </form>
                                      )}

                                    {!isNaN(Number(inputValue)) &&
                                      inputValue.trim() !== "" &&
                                      panic_high !== " " &&
                                      Number(inputValue) >=
                                      Number(panic_high) * 5 && (
                                        <div className="text-red-600 text-xs mt-1 items-start flex gap-2 max-w-[200px]">
                                          <WarningOutlined className="mt-1" />
                                          <p>
                                            {inputValue} is{" "}
                                            {Math.floor(
                                              inputValue / panic_high
                                            )}{" "}
                                            times higher than {panic_high}.
                                            Kindly double check the result
                                            before reporting
                                          </p>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <div className="w-[13%]">
                                {placeholders.map(placeholder => (
                                  <p key={placeholder + "unit"} className="h-8"></p>
                                ))}
                                <p
                                  className={`${placeholders.length && "mt-1"} h-8 ${(panic_type !== "NORMAL" || packageValues[record.package_uid + "_" + parameter_uid]?.observation_type === "ABNORMAL") && "font-bold"
                                    }`}
                                >
                                  {param.parameter_units}
                                </p>
                              </div>
                              <div className="w-[27%]">
                                {placeholders.map(placeholder => (
                                  <p key={placeholder + "normalrange"} className="h-8"></p>
                                ))}
                                <p
                                  key={item.normalrange + index}
                                  className={`${placeholders.length && "mt-1"} ${(panic_type !== "NORMAL" || packageValues[record.package_uid + "_" + parameter_uid]?.observation_type === "ABNORMAL") && "font-bold"
                                    } min-h-8`}
                                >
                                  {item.normalrange
                                    ?.split("|")
                                    ?.map((item, index) => (
                                      <span key={index}>{item}</span>
                                    ))}
                                </p>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div key={parameter_uid} className="flex gap-8 ">
                              <div className="w-[60%] flex gap-4 ">
                                <div className="w-3/4">
                                  <p
                                    className={`${!textual_input_parameters[
                                      parameter_uid
                                    ]?.normalresults?.includes(
                                      packageValues[
                                        record.package_uid +
                                        "_" +
                                        parameter_uid
                                      ]?.value
                                    ) &&
                                      packageValues[
                                        record.package_uid + "_" + parameter_uid
                                      ]?.value &&
                                      "font-bold"
                                      }`}
                                  >
                                    {param.parameter}
                                  </p>
                                </div>
                                <div className="flex flex-col">
                                  <div className="flex">
                                    <Select
                                      val={
                                        packageValues[
                                          record.package_uid +
                                          "_" +
                                          parameter_uid
                                        ]?.value
                                      }
                                      options={
                                        textual_input_parameters[parameter_uid]
                                          ?.possibleresults
                                      }
                                      onChange={(selectedValue) => {
                                        handlePackageResultChange(
                                          { target: { value: selectedValue } }, // Constructing event object
                                          parameter_uid,
                                          param,
                                          record.package_uid
                                        );
                                      }}
                                      normalresults={
                                        textual_input_parameters[parameter_uid]
                                          ?.normalresults
                                      }
                                      test_uid={record.test_uid}
                                      parameter_uid={parameter_uid}
                                      textual_input_parameters={
                                        textual_input_parameters
                                      }
                                      setTextualInputParameters={
                                        setTextualInputParameters
                                      }
                                      token={authToken}
                                      addOptionNotify={addOptionNotify}
                                      deleteOptionNotify={deleteOptionNotify}
                                      updateOptionNotify={updateOptionNotify}
                                      errorNotify={errorNotify}
                                      key={parameter_uid}
                                    />
                                    <div
                                      key={
                                        record.package_uid + "_" + parameter_uid
                                      }
                                      className="rounded-full bg-primary text-white w-6 h-6 flex justify-center items-center cursor-pointer ml-2 mt-2"
                                      onClick={() =>
                                        toggleRemarkField(parameter_uid)
                                      }
                                    >
                                      <PlusOutlined />
                                    </div>
                                  </div>
                                  <div>
                                    {Object.hasOwn(
                                      remarkInput,
                                      parameter_uid
                                    ) && (
                                        <div className="mt-2 flex space-x-1">
                                          <TextArea
                                            value={
                                              remarkInput[parameter_uid] || ""
                                            }
                                            onChange={(e) =>
                                              handleRemarkChange(
                                                parameter_uid,
                                                e.target.value
                                              )
                                            }
                                            placeholder="Write Remark(max-100)"
                                            rows={5}
                                            className="mt-1"
                                            maxLength={400}
                                            width="180px"
                                            height="120px"
                                          />
                                          <div
                                            onClick={() =>
                                              clearRemarkField(parameter_uid)
                                            }
                                          >
                                            <img
                                              src={Delete}
                                              alt=""
                                              className="cursor-pointer w-5 mt-2 "
                                            />
                                          </div>
                                        </div>
                                      )}
                                  </div>
                                </div>
                              </div>
                              <div className="w-[13%]">
                                <p
                                  className={`${!textual_input_parameters[
                                    parameter_uid
                                  ]?.normalresults?.includes(
                                    inputValues[parameter_uid]?.value
                                  ) &&
                                    inputValues[parameter_uid]?.value &&
                                    "font-bold"
                                    }`}
                                >
                                  {param.parameter_units}
                                </p>
                              </div>
                              <div className="w-[27%]">
                                <p
                                  key={item.normalrange + index}
                                  className={`${!textual_input_parameters[
                                    parameter_uid
                                  ]?.normalresults?.includes(
                                    inputValues[parameter_uid]?.value
                                  ) &&
                                    inputValues[parameter_uid]?.value &&
                                    "font-bold"
                                    } min-h-[24px]`}
                                >
                                  {item.normalrange
                                    .split("|")
                                    .map((item, index) => (
                                      <span key={index}>{item}</span>
                                    ))}
                                </p>
                              </div>
                            </div>
                          );
                        }
                      }
                    }
                  })}
                </div>
              );
            })}
          </div>
        );
      },
    },
  ];

  const updateValuesApi = async (postData, status) => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.post(UPDATE_REPORT_VALUE, postData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        // setReports(postData.test_report);
        // setPackageReports(postData.package_report_values);
        // setStatus(status.toUpperCase());
        setConfirmModal({ open: false, report_type: "" });
        notify();
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const finalData = (status) => {
    const updatedReportValue = (state.report_value || []).filter((report) => {
      return !(report?.parameter_uid in inputValues);
    });

    const updatedPackageReportValue = (
      state.package_report_values || []
    ).filter((report) => {
      return !(report?.package_uid + report?.parameter_uid in packageValues);
    });

    const postData = {
      patient_uid: patientDetails.patient_uid,
      lab_uid: decodedToken.uid,
      report_uid: state,
      report_status: status,
      test_report: [
        ...updatedReportValue,
        ...Object.keys(inputValues).map((parameter_uid) => {
          const reportItem = {
            test_uid: inputValues[parameter_uid].test_uid,
            parameter_uid: parameter_uid,
            value: inputValues[parameter_uid].value,
            param_remark: remarkInput[parameter_uid] || "",
            test_remark:
              notesData[inputValues[parameter_uid].test_uid]?.remark || "",
            notes: notesData[inputValues[parameter_uid].test_uid]?.note || "",
            advice:
              notesData[inputValues[parameter_uid].test_uid]?.advice || "",
          };

          if (inputValues[parameter_uid].observation_type !== undefined) {
            reportItem.observation_type =
              inputValues[parameter_uid].observation_type;
          }

          return reportItem;
        }),
      ],
      // test_note: testNote,
      // report_note: reportNote,
      package_report_values: [
        ...updatedPackageReportValue,
        ...Object.keys(packageValues).map((id) => {
          const reportItem = {
            package_uid: packageValues[id].package_uid,
            test_uid: packageValues[id].test_uid,
            parameter_uid: packageValues[id].param_uid,
            value: packageValues[id].value,
            param_remark: remarkInput[packageValues[id].param_uid] || "",
            test_remark: notesData[packageValues[id].test_uid]?.remark || "",
            notes: notesData[packageValues[id].test_uid]?.note || "",
            advice: notesData[packageValues[id].test_uid]?.advice || "",
          };

          if (packageValues[id].observation_type !== undefined) {
            reportItem.observation_type = packageValues[id].observation_type;
          }

          return reportItem;
        }),
      ],
    };

    if (status === "FINAL") {
      
      if (
        Number(postData.test_report.length) + Number(postData.package_report_values.length) ===
        Number(totalInputs)
      ) {
        updateValuesApi(postData, status);
      } else {
        warnCompleteNotify();
        setIsLoading(false);
      }
    } else {
      if (
        postData.test_report.length + postData.package_report_values.length ===
        0
      ) {
        warnPendingNotify();
      } else {
        updateValuesApi(postData, status);
      }
    }
  };

  const fetchReportDetails = async (lab_uid) => {
    const formData = new FormData();
    formData.append("report_uid", state);

    try {
      const { data } = await axiosInstance.post(
        FETCH_COMPLETE_REPORT_DATAV2,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setPatientDetails(data.data["patient_details"]);
        setSampleqUid(data.data["sample_uid"]);
        setPatientRegisteredAt(data.data.patient_registered_at);
        if (lab_uid === data.data.patient_registered_at) {
          const newData = Object.keys(data.data.completeTestData)
            .map((item) => {
              return data.data.completeTestData[item].testDetails.map(
                (test) => ({
                  key: test.test_uid + "test_details",
                  ...test,
                  accession_status:
                    data.data.completeReportAccessionStatus.accession_status[
                    test.test_uid
                    ],
                  lab_tech_status:
                    data.data.completeReportAccessionStatus.lab_tech_status[
                    test.test_uid
                    ],
                  phlebo_uid: data.data.operating_phlebotomist_uid,
                  bussiness_type: item === decodedToken.uid ? "B2C" : "B2B",
                  enable_acception: item === decodedToken.uid ? true : false,
                  lab_uid,
                })
              );
            })
            .flat();

          setData(newData);
          setRegisteredAt(data.data.patient_registered_at);
        } else {
          setData(
            data.data["completeTestData"][lab_uid].testDetails.map((test) => ({
              key: test.test_uid + "test_details",
              ...test,
              accession_status:
                data.data.completeReportAccessionStatus.accession_status[
                test.test_uid
                ],
              lab_tech_status:
                data.data.completeReportAccessionStatus.lab_tech_status[
                test.test_uid
                ],
              phlebo_uid: data.data.operating_phlebotomist_uid,
              bussiness_type: "B2B",
              enable_acception: true,
              lab_uid,
            }))
          );
        }

        if (
          lab_uid === data.data.patient_registered_at &&
          data.data.completePackageData.length
        ) {
          setPackages(
            data.data.completePackageData.map((item) => {
              return {
                package_uid: item.package_uid,
                package_name: item.package_name,
                test_data: item.test_data.map((test, index) => {
                  return {
                    key: index + "package_tests",
                    ...test,
                    accession_status:
                      data.data.completeReportAccessionStatus.accession_status[
                      item.package_uid
                      ],
                    lab_tech_status:
                      data.data.completeReportAccessionStatus.lab_tech_status[
                      item.package_uid
                      ],
                    package_uid: item.package_uid,
                    lab_uid,
                  };
                }),
                accession_status:
                  data.data.completeReportAccessionStatus.accession_status[
                  item.package_uid
                  ],
                lab_tech_status:
                  data.data.completeReportAccessionStatus.lab_tech_status[
                  item.package_uid
                  ],
                phlebo_uid: data.data.operating_phlebotomist_uid,
              };
            })
          );
        }

        const reportsData = data.data["completeReportvalues"];

        for (const labKey in reportsData) {
          if (reportsData.hasOwnProperty(labKey)) {
            const reports = reportsData[labKey];

            if (Array.isArray(reports)) {
              for (let i = 0; i < reports.length; i++) {
                setInputValues((prevData) => ({
                  ...prevData,
                  [reports[i].parameter_uid]: {
                    test_uid: reports[i].test_uid,
                    param_uid: reports[i].parameter_uid,
                    value: reports[i].value,
                    ...(reports[i].observation_type !== undefined && {
                      observation_type: reports[i].observation_type,
                    }),
                  },
                }));

                if (reports[i].param_remark) {
                  setRemarkInput((prevData) => ({
                    ...prevData,
                    [reports[i].parameter_uid]: reports[i].param_remark,
                  }));
                }
                if (reports[i].test_remark) {
                  setNotesData((prevData) => ({
                    ...prevData,
                    [reports[i].test_uid]: {
                      ...prevData[reports[i].test_uid],
                      ["remark"]: reports[i].test_remark, // 'remark', 'note', or 'advice'
                    },
                  }));
                }
                if (reports[i].notes) {
                  setNotesData((prevData) => ({
                    ...prevData,
                    [reports[i].test_uid]: {
                      ...prevData[reports[i].test_uid],
                      ["note"]: reports[i].notes, // 'remark', 'note', or 'advice'
                    },
                  }));
                }
                if (reports[i].advice) {
                  setNotesData((prevData) => ({
                    ...prevData,
                    [reports[i].test_uid]: {
                      ...prevData[reports[i].test_uid],
                      ["advice"]: reports[i].advice, // 'remark', 'note', or 'advice'
                    },
                  }));
                }
              }
            }
          }
        }

        const packageTransformed = data.data.completePackagevalues.reduce(
          (acc, param) => {
            const key = `${param.package_uid}_${param.parameter_uid}`;
            acc[key] = {
              package_uid: param.package_uid,
              test_uid: param.test_uid,
              param_uid: param.parameter_uid,
              value: param.value,
              ...(param.observation_type !== undefined && {
                observation_type: param.observation_type,
              }),
            };
            return acc;
          },
          {}
        );
        data.data.completePackagevalues.forEach((param) => {
          if (param.param_remark) {
            setRemarkInput((prevData) => ({
              ...prevData,
              [param.parameter_uid]: param.param_remark,
            }));
          }

          if (param.notes || param.test_remark || param.advice) {
            setNotesData((prevData) => ({
              ...prevData,
              [param.test_uid]: {
                ...prevData[param.test_uid],
                ...(param.notes && { note: param.notes }),
                ...(param.test_remark && { remark: param.test_remark }), //'remark', 'note', or 'advice'
                ...(param.advice && { advice: param.advice }),
              },
            }));
          }
        });

        setPackageValues(packageTransformed);
        setClinicalHistory(data.data.patient_clinical_history || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setReportIsLoading(false);
    }
  };

  const handleEditorChange = (event, editor) => {
    const data = editor.getData();
    setReportNote(data);
  };

 useEffect(() => {
  if (packages.length || data.length) {
    let totalInputs = 0;

    if (data.length) {
      totalInputs += data.reduce((total, item) => {
        return (
          total +
          item.param.reduce((count, param) => {
            let placeholderCount = 0;

            // Add null check before accessing param_type
            if (param && param.param_type === "FORMULATED_WITH_PLACEHOLDER") {
              // Add null check for formula
              const formula = param.formula || "";
              const placeholders = formula.match(/\b[a-zA-Z_]+_[a-zA-Z0-9]+\b/g) || [];
              placeholderCount = placeholders.length;
            }

            // Add null check for ref_range
            const refRangeCount = param && param.ref_range ? 
              param.ref_range.filter((rangeItem) => {
                if (
                  rangeItem.gender.toLowerCase() ===
                  patientDetails.gender[0].toLowerCase()
                ) {
                  let dayto = Number(rangeItem.dayto);
                  let dayfrom = Number(rangeItem.dayfrom);

                  // Adjust day range based on entrytype
                  switch (rangeItem.entrytype) {
                    case "Y":
                      dayto *= 365;
                      dayfrom *= 365;
                      break;
                    case "M":
                      dayto *= 30;
                      dayfrom *= 30;
                      break;
                    case "D":
                    default:
                      break;
                  }

                  // Check if the current `days` value is within the range
                  return dayfrom <= days && days < dayto;
                }
                return false;
              }).length : 0;

            return count + refRangeCount + placeholderCount;
          }, 0)
        );
      }, 0);
      console.log("Data total inputs:", totalInputs);
    }

    if (packages.length) {
      for (let i = 0; i < packages.length; i++) {
        totalInputs += packages[i].test_data.reduce((total, item) => {
          return (
            total +
            item.param.reduce((count, param) => {
              let placeholderCount = 0;

              // Add null check before accessing param_type
              if (param && param.param_type === "FORMULATED_WITH_PLACEHOLDER") {
                // Add null check for formula
                const formula = param.formula || "";
                const placeholders = formula.match(/\b[a-zA-Z_]+_[a-zA-Z0-9]+\b/g) || [];
                placeholderCount = placeholders.length;
              }

              // Add null check for ref_range
              const refRangeCount = param && param.ref_range ? 
                param.ref_range.filter((rangeItem) => {
                  if (
                    rangeItem.gender.toLowerCase() ===
                    patientDetails.gender[0].toLowerCase()
                  ) {
                    let dayto = Number(rangeItem.dayto);
                    let dayfrom = Number(rangeItem.dayfrom);

                    // Adjust day range based on entrytype
                    switch (rangeItem.entrytype) {
                      case "Y":
                        dayto *= 365;
                        dayfrom *= 365;
                        break;
                      case "M":
                        dayto *= 30;
                        dayfrom *= 30;
                        break;
                      case "D":
                      default:
                        break;
                    }

                    // Check if the current `days` value is within the range
                    return dayfrom <= days && days < dayto;
                  }
                  return false;
                }).length : 0;

              return count + refRangeCount + placeholderCount;
            }, 0)
          );
        }, 0);
      }
    }
    
    setTotalInputs(totalInputs);
  }

  if (data.length || packages.length) {
    let textual_input_parameters = {};

    if (data.length) {
      for (let i = 0; i < data.length; i++) {
        const item = data[i];

        for (let j = 0; j < item.param.length; j++) {
          const param = item.param[j];
          // Add null check
          if (param && param.is_textual_report) {
            // Add null check for ref_range
            const matchingRanges = param.ref_range ? 
              param.ref_range.filter((rangeItem) => {
                // Match gender
                if (
                  rangeItem.gender.toLowerCase() ===
                  patientDetails.gender[0].toLowerCase()
                ) {
                  let dayto = Number(rangeItem.dayto);
                  let dayfrom = Number(rangeItem.dayfrom);

                  // Adjust day range based on entrytype
                  switch (rangeItem.entrytype) {
                    case "Y":
                      dayto *= 365;
                      dayfrom *= 365;
                      break;
                    case "M":
                      dayto *= 30;
                      dayfrom *= 30;
                      break;
                    case "D":
                    default:
                      break;
                  }

                  // Check if the current `days` value is within the range
                  return dayfrom <= days && days < dayto;
                }
                return false;
              }) : [];
              
            if (matchingRanges.length > 0) {
              textual_input_parameters[param.parameter_uid] =
                matchingRanges.map((rangeItem) => ({
                  normalrange: rangeItem.normalrange,
                  normalresults: rangeItem.normalresults,
                  possibleresults: rangeItem.possibleresults,
                }))[0];
            }
          }
        }
      }
    }

    if (packages.length) {
      for (let i = 0; i < packages.length; i++) {
        const packageItem = packages[i];

        // Loop through the tests in the package
        for (let k = 0; k < packageItem.test_data.length; k++) {
          const test = packageItem.test_data[k];

          // Loop through the parameters in the test
          for (let j = 0; j < test.param.length; j++) {
            const param = test.param[j];

            // Add null check
            if (param && param.is_textual_report) {
              // Add null check for ref_range
              const matchingRanges = param.ref_range ? 
                param.ref_range.filter((rangeItem) => {
                  // Match gender
                  if (
                    rangeItem.gender.toLowerCase() ===
                    patientDetails.gender[0].toLowerCase()
                  ) {
                    let dayto = Number(rangeItem.dayto);
                    let dayfrom = Number(rangeItem.dayfrom);

                    // Adjust day range based on entrytype
                    switch (rangeItem.entrytype) {
                      case "Y":
                        dayto *= 365;
                        dayfrom *= 365;
                        break;
                      case "M":
                        dayto *= 30;
                        dayfrom *= 30;
                        break;
                      case "D":
                      default:
                        break;
                    }

                    // Check if the current `days` value is within the range
                    return dayfrom <= days && days < dayto;
                  }
                  return false;
                }) : [];

              if (matchingRanges.length > 0) {
                textual_input_parameters[param.parameter_uid] =
                  matchingRanges.map((rangeItem) => ({
                    normalrange: rangeItem.normalrange,
                    normalresults: rangeItem.normalresults,
                    possibleresults: rangeItem.possibleresults,
                  }))[0];
              }
            }
          }
        }
      }
    }

    setTextualInputParameters(textual_input_parameters);
  }
}, [data, packages, days, patientDetails.gender]);

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    if (Object.keys(decodedToken).length) {
      const lab_uid = decodedToken.uid;
      fetchReportDetails(lab_uid);
    }
  }, [decodedToken]);

  const CollapseItems = [
    {
      key: "1",
      label: (
        <>
          <div
            className="flex justify-between items-center"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <p className="font-bold text-lg">Patient Clinical History</p>
          </div>
        </>
      ),
      children: (
        <div className="flex flex-col gap-4">
          {!clicalHistory?.length && (
            <p>No patient clinical history found !!</p>
          )}
          {clicalHistory?.map((item, index) => (
            <div
              className="border-l-2 border-primary px-2"
              key={item.question + index}
            >
              <p>Q. {item.question}</p>
              <p>A. {item.answer ? "Yes" : "No"}</p>
              {item.ref_note !== "" && (
                <div dangerouslySetInnerHTML={{ __html: item.ref_note }} />
              )}
            </div>
          ))}
        </div>
      ),
    },
  ];

  if (reportIsLoading) {
    return <AntSpinner />;
  }

  return (
    <div className="bg-white px-8">
      <div>
        <h1 className="font-bold text-lg">Patient Details</h1>
        <HorizontalLine />
        <div className="flex gap-4 my-4">
          <div className="flex-grow">
            <Label title={"Patient ID"} />
            <DisabledInput>{patientDetails?.patient_uid}</DisabledInput>
          </div>
          <div className="flex-grow">
            <Label title={"Patient Name"} />
            <DisabledInput>{patientDetails?.patient_name}</DisabledInput>
          </div>
          <div className="flex-grow">
            <Label title={"D.O.B"} />
            <DisabledInput>
              {moment(patientDetails?.dob).format("DD/MM/YYYY")}
            </DisabledInput>
          </div>
          <div className="flex-grow">
            <Label title={"Gender"} />
            <DisabledInput>{patientDetails?.gender}</DisabledInput>
          </div>
          <div className="flex-grow">
            <Label title={"Sample ID"} />
            <DisabledInput>{sampleUid || "Not Found"}</DisabledInput>
          </div>
        </div>

        <Collapse
          defaultActiveKey={["1", "2"]}
          expandIconPosition={"end"}
          items={CollapseItems}
          className="bg-white mt-4"
          expandIcon={({ isActive }) => (
            <img
              src={CollapseBtn}
              className={`my-auto transition-transform duration-300 ${isActive ? "rotate-180" : ""
                }`}
            />
          )}
        />

        <div className="flex-grow px-2 mt-4">
          <div className="flex flex-col gap-8">
            <div>
              <h1 className="font-bold text-lg">
                Fill Observed Value of Individual Test
              </h1>
              <HorizontalLine />

              <div className="flex flex-wrap gap-8 text-xs">
                <div className="flex gap-2 items-center">
                  <div className="w-4 h-4 rounded-full bg-primary"></div>
                  <p>
                    Accept according to the guideline followed by <b>NABL</b>
                  </p>
                </div>

                <div className="flex gap-2 items-center">
                  <div className="w-4 h-4 rounded-full bg-red-600"></div>
                  <p>
                    Rejected Due to the Issues found by the{" "}
                    <b>Lab Technician</b>
                  </p>
                </div>

                <div className="flex gap-2 items-center">
                  <div className="w-4 h-4 rounded-full bg-[#7D7D7D]"></div>
                  <p>
                    Rejected Due to the Issues found by the{" "}
                    <b>Accession Department</b>
                  </p>
                </div>
              </div>

              {data.length > 0 && <Table
                columns={columns}
                dataSource={data}
                className="custom-table mt-4"
                pagination={false}
                expandedRowKeys={[
                  ...expandedRows.section1,
                  ...expandedRows.section2,
                  ...expandedRows.section3,
                ]}
                expandable={{
                  expandedRowRender: (record) => (
                    <div>
                      {expandedRows.section1.includes(record.key) && (
                        <ExpandedContent
                          record={record}
                          name="Remark"
                          notesData={notesData}
                          setNotesData={setNotesData}
                          onInputChange={handleNoteRemark}
                          clearField={() => {
                            toggleExpand(record.key, "section1");
                            clearField(record.test_uid, "remark");
                          }}
                        />
                      )}
                      {expandedRows.section2.includes(record.key) && (
                        <ExpandedContent
                          record={record}
                          name="Note"
                          notesData={notesData}
                          onInputChange={handleNoteRemark}
                          clearField={() => {
                            toggleExpand(record.key, "section2");
                            clearField(record.test_uid, "note");
                          }}
                        />
                      )}
                      {expandedRows.section3.includes(record.key) && (
                        <ExpandedContent
                          record={record}
                          name="Advice"
                          notesData={notesData}
                          onInputChange={handleNoteRemark}
                          clearField={() => {
                            toggleExpand(record.key, "section3");
                            clearField(record.test_uid, "advice");
                          }}
                        />
                      )}
                    </div>
                  ),
                  expandIcon: ({ record }) => (
                    <div className="absolute bottom-1 left-2 flex-nowrap text-nowrap flex gap-4">
                      {/* Expand Button for Section 1 */}
                      <div
                        className="cursor-pointer z-10  hover:text-white pt-1 "
                        onClick={() => toggleExpand(record.key, "section1")}
                      >
                        {
                          !expandedRows.section1.includes(record.key) && (
                            <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1">
                              <PlusCircleOutlined />
                              <span className="text-xs ">Add Remark</span>
                            </div>
                          )
                          // (
                          //   <div className="flex items-center gap-2">
                          //     <PlusCircleOutlined />
                          //     <span className="text">Remark</span>
                          //   </div>
                          // )
                        }
                      </div>
                      {/* Expand Button for Section 2 */}
                      <div
                        className="cursor-pointer z-10  hover:text-white pt-1 "
                        onClick={() => toggleExpand(record.key, "section2")}
                      >
                        {
                          !expandedRows.section2.includes(record.key) && (
                            <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1 ">
                              <PlusCircleOutlined />
                              <span className="text-xs  ">Add Notes</span>
                            </div>
                          )
                          // (
                          //   <div className="flex items-center gap-2">
                          //     <PlusCircleOutlined />
                          //     <span className="text">Notes</span>
                          //   </div>
                          // )
                        }
                      </div>
                      <div
                        className="cursor-pointer z-10  hover:text-white  pt-1"
                        onClick={() => toggleExpand(record.key, "section3")}
                      >
                        {
                          !expandedRows.section3.includes(record.key) && (
                            <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1">
                              <PlusCircleOutlined />
                              <span className="text-xs">Add Advice</span>
                            </div>
                          )
                          //  (
                          // <div className="flex items-center gap-2">
                          //   <PlusCircleOutlined />
                          //   <span className="text">Advice</span>
                          // </div>
                          // )
                        }
                      </div>
                    </div>
                  ),
                  expandIconColumnIndex: 1,
                  rowExpandable: (record) => record.param.length > 0, // Expand only if param exists
                }}
              />}
            </div>

            {packages.map((item) => (
              <div key={item.package_uid}>
                <div className="flex gap-4 items-center px-4">
                  <ThreeToggleTab
                    onChange={() =>
                      setRejectionModal({
                        open: true,
                        test_uid: item.package_uid,
                      })
                    }
                    patient_uid={patientDetails.patient_uid}
                    test_uid={item.package_uid}
                    report_uid={state}
                    lab_uid={decodedToken?.uid}
                    fetchReportDetails={fetchReportDetails}
                    lab_tech_status={item.lab_tech_status}
                    accession_status={item.accession_status}
                    token={authToken}
                    rejectionModal={rejectionModal}
                    setRejectionModal={setRejectionModal}
                    phlebo_uid={item.phlebo_uid}
                    patient_registered_at={registeredAt}
                    enable_acception={true}
                    investigation_type={"PACKAGE"}
                  />
                  <h1 className="font-bold text-lg">{item.package_name}</h1>
                </div>
                <Table
                  columns={packageColumns}
                  dataSource={item.test_data}
                  className="custom-table mt-4"
                  pagination={false}
                  expandedRowKeys={[
                    ...expandedRows.section1,
                    ...expandedRows.section2,
                    ...expandedRows.section3,
                  ]}
                  expandable={{
                    expandedRowRender: (record) => (
                      <div>
                        {expandedRows.section1.includes(record.key) && (
                          <ExpandedContent
                            record={record}
                            name="Remark"
                            notesData={notesData}
                            setNotesData={setNotesData}
                            onInputChange={handleNoteRemark}
                            clearField={() => {
                              toggleExpand(record.key, "section1");
                              clearField(record.test_uid, "remark");
                            }}
                          />
                        )}
                        {expandedRows.section2.includes(record.key) && (
                          <ExpandedContent
                            record={record}
                            name="Note"
                            notesData={notesData}
                            onInputChange={handleNoteRemark}
                            clearField={() => {
                              toggleExpand(record.key, "section2");
                              clearField(record.test_uid, "note");
                            }}
                          />
                        )}
                        {expandedRows.section3.includes(record.key) && (
                          <ExpandedContent
                            record={record}
                            name="Advice"
                            notesData={notesData}
                            onInputChange={handleNoteRemark}
                            clearField={() => {
                              toggleExpand(record.key, "section3");
                              clearField(record.test_uid, "advice");
                            }}
                          />
                        )}
                      </div>
                    ),
                    expandIcon: ({ record }) => (
                      <div className="absolute bottom-0 left-2 flex-nowrap text-nowrap flex gap-4 ml-4">
                        {/* Expand Button for Section 1 */}
                        <div
                          className="cursor-pointer z-10  hover:text-white pt-1 "
                          onClick={() => toggleExpand(record.key, "section1")}
                        >
                          {
                            !expandedRows.section1.includes(record.key) && (
                              <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1">
                                <PlusCircleOutlined />
                                <span className="text-xs ">Add Remark</span>
                              </div>
                            )
                            // (
                            //   <div className="flex items-center gap-2">
                            //     <PlusCircleOutlined />
                            //     <span className="text">Remark</span>
                            //   </div>
                            // )
                          }
                        </div>
                        {/* Expand Button for Section 2 */}
                        <div
                          className="cursor-pointer z-10  hover:text-white pt-1 "
                          onClick={() => toggleExpand(record.key, "section2")}
                        >
                          {
                            !expandedRows.section2.includes(record.key) && (
                              <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1 ">
                                <PlusCircleOutlined />
                                <span className="text-xs  ">Add Notes</span>
                              </div>
                            )
                            // (
                            //   <div className="flex items-center gap-2">
                            //     <PlusCircleOutlined />
                            //     <span className="text">Notes</span>
                            //   </div>
                            // )
                          }
                        </div>
                        <div
                          className="cursor-pointer z-10  hover:text-white  pt-1"
                          onClick={() => toggleExpand(record.key, "section3")}
                        >
                          {
                            !expandedRows.section3.includes(record.key) && (
                              <div className="flex items-center gap-2 hover:bg-primary rounded-xl p-1">
                                <PlusCircleOutlined />
                                <span className="text-xs">Add Advice</span>
                              </div>
                            )
                            //  (
                            // <div className="flex items-center gap-2">
                            //   <PlusCircleOutlined />
                            //   <span className="text">Advice</span>
                            // </div>
                            // )
                          }
                        </div>
                      </div>
                    ),
                    expandIconColumnIndex: 0,
                    rowExpandable: (record) => record.param.length > 0, // Expand only if param exists
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* <div className="bg-white py-4 px-4">
        <h1 className="font-bold text-lg mb-4">Report Note</h1>

        <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
          <CKEditor
            editor={ClassicEditor}
            config={{
              plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
              toolbar: [
                "undo",
                "redo",
                "|",
                "bold",
                "italic",
                "|",
                "heading",
                "bulletedList",
                "numberedList",
              ],
            }}
            data={reportNote}
            onChange={handleEditorChange}
          />
        </CKEditorContext>
      </div> */}

      <div className="flex gap-4 p-8 bg-white justify-end">
        {decodedToken.uid === patientRegisteredAt ? (
          <>
            <Link to="/report">
              <OutlinedButton
                title={"Cancel"}
                style={{
                  borderColor: "#B4150B",
                  color: "#B4150B",
                  width: "100px",
                }}
              />
            </Link>
            <Button
              title={"Interim Report"}
              onClick={() =>
                setConfirmModal({ open: true, report_type: "INPROGRESS" })
              }
              disable={isLoading}
              style={{ backgroundColor: "#E69C1B" }}
            />
            <Button
              title={"Final Report"}
              onClick={() =>
                setConfirmModal({ open: true, report_type: "FINAL" })
              }
              disable={isLoading}
              style={{ backgroundColor: "#0BB43B" }}
            />
          </>
        ) : (
          <Button
            title="Submit"
            onClick={() =>
              setConfirmModal({ open: true, report_type: "INPROGRESS" })
            }
            disable={isLoading}
          />
        )}
      </div>

      <ConfirmationModal
        title={`Send ${confirmModal.report_type === "INPROGRESS" ? "Interim" : "Final"
          } Report to Patient ?`}
        desc={`This is  ${confirmModal.report_type === "INPROGRESS" ? "an Interim" : "the Final"
          } version of the report. Once sent, it will be shared with the patient. Do you want to proceed ?`}
        open={confirmModal.open}
        onOk={() => {
          confirmModal.report_type === "INPROGRESS"
            ? finalData("INPROGRESS")
            : finalData("FINAL");
        }}
        onCancel={() => setConfirmModal({ open: false, report_type: "" })}
        isLoading={isLoading}
        confirmTitle={"Yes, Send"}
        cancelTitle={"Cancel"}
        svg={confirmModal.report_type === "INPROGRESS" ? InterimSvg : FinalSvg}
      />
    </div>
  );
};

export default ValueEntry;
