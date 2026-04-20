import React, { useEffect, useRef, useState } from "react";
import HorizontalLine from "../../Universal/HorizontalLine";
import styled from "styled-components";
import Button from "../../Universal/Button";
import { CHECK_PATIENT_REGISTERED } from "../../../config";
import { axiosInstance } from "@config/axiosconfig";
import { useSelector } from "react-redux";
import { Spin } from "antd";
import { toast } from "react-toastify";

const Input = styled.input`
  border-radius: 4px;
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
  padding: 14px 14px;
`;

const CheckRegisteredPatient = ({
  setDob,
  setPreFillData,
  isRelative,
  prefillData,
  setIsRelative,
  setECharges,
  setAge,
  ECharges,
  setOTPStatus,
  setValue,
  disable,
  handleDobChange
}) => {
  const [number, setNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [error, setError] = useState("");
  const [copiedData, setCopiedData] = useState({
    status: false,
    data: [],
  });

  const [savedData, setSavedData] = useState({
    patientNumber: "",
    selectedPatient: null,
    patientData: {
      status: false,
      data: [],
    }
  });
  const [selectedPatient, setSelectedPatient] = useState(null);

  const foundNotify = () => toast.success("Mobile number found!");
  const notFoundNotify = () => toast.error("Mobile number not registered!");

  const getData = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `${CHECK_PATIENT_REGISTERED}?patientNumber=${number}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setCopiedData(data);
        // Save the data for later restoration
        setSavedData({
          patientNumber: number,
          selectedPatient: null, // Will be updated when patient is selected
          patientData: data
        });
        setIsLoading(false);
        foundNotify();
      } else {
        setPreFillData({
          status: false,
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
        });
        setIsLoading(false);
        notFoundNotify();
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    if (/^\d*$/.test(inputValue) && inputValue.length <= 10) {
      setNumber(inputValue);
    }
  };

  const isValidIndianMobileNumber = () => {
    const indianMobileNumberRegex = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;

    const valid = indianMobileNumberRegex.test(number);

    if (valid) {
      setError("");
      getData();
    } else {
      setError("Please enter a valid number");
    }
  };

  useEffect(() => {
    if (copiedData.data.length !== 0 && selectedPatient !== "new_relative") {
      const data = copiedData.data.filter(
        (item) => item.patient_uid === selectedPatient
      )[0];

      if (data) {
        const patient_name = data.patient_name;
        const nameParts = patient_name.split(" ");
        const salutation = nameParts[0];
        const last_visit = data.last_visit;

        const lastVisitDate = new Date(last_visit);
        const currentDate = new Date();

        const timeDifference = currentDate - lastVisitDate;
        const hoursDifference = timeDifference / (1000 * 60 * 60);

        if (hoursDifference < 24) {
          setECharges(0);
        } else {
          setECharges(ECharges);
        }

        setPreFillData({
          status: true,
          is_registered: true,
          in_relation: false,
          is_relation_registered: data.relation_uid === null ? false : true,
          patient_uid: data.patient_uid,
          relation_uid: data.relation_uid,
          patient_initial: salutation,
          first_name: data.first_name,
          middle_name: data.middle_name,
          last_name: data.last_name,
          gender: data.gender,
          dob: data.dob,
          age: data.age,
          state: data.state,
          district: data.district,
          city: data.city,
          pincode: data.pincode,
          mobile: data.mobile,
          street_address: data.street_address,
          email: data.email,
        });
        setDob(data.dob);
        handleDobChange(data.dob);

        setSavedData(prev => ({
          ...prev,
          selectedPatient: selectedPatient
        }));
      }
    }

    if (selectedPatient === "new_relative") {

      const primaryPatientDetails = copiedData.data.filter(
        (item) => item.relation_uid === null
      )[0];

      setPreFillData({
        status: true,
        is_registered: true,
        in_relation: true,
        is_relation_registered: false,
        patient_uid: null,
        relation_uid: primaryPatientDetails?.patient_uid,
        patient_initial: null,
        first_name: "",
        middle_name: "",
        last_name: "",
        gender: null,
        dob: null,
        age: null,
        state: primaryPatientDetails?.state,
        district: primaryPatientDetails?.district,
        city: primaryPatientDetails?.city,
        pincode: primaryPatientDetails?.pincode,
        mobile: primaryPatientDetails?.mobile,
        street_address: primaryPatientDetails?.street_address,
        email: "",
      });

      setDob("");
      setAge({ age: "", type: "year" });
      setECharges(ECharges);


      setSavedData(prev => ({
        ...prev,
        selectedPatient: "new_relative"
      }));
    }
  }, [selectedPatient]);

  useEffect(() => {
    if (disable) {

      setOTPStatus(false);
    } else {

      if (savedData.patientData.status) {
        setNumber(savedData.patientNumber);
        setCopiedData(savedData.patientData);
        setSelectedPatient(savedData.selectedPatient);


        if (savedData.selectedPatient) {
          setOTPStatus(true);
        }
      }
    }
  }, [disable]);

  return (
    <>
      <div className="py-1 flex gap-4 items-center ">
        <div className="w-1/3">
          <Input
            type="number"
            placeholder="Enter Phone Number"
            className="focus:outline-none w-full disabled:opacity-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
            value={number}
            onChange={handleInputChange}
            disabled={disable}
          />
        </div>
        <div>
          <Button
            title={isLoading ? "Loading..." : "Search"}
            onClick={isValidIndianMobileNumber}
            disable={isLoading || disable}
            type={"button"}
          />
        </div>
      </div>
      <p className="text-red-400">{error}</p>
      {!disable && copiedData.status && (
        <div className="flex gap-4 flex-wrap whitespace-nowrap my-4">
          {copiedData?.data?.map((item, index) => (
            <div
              className="flex gap-2 items-center"
              id={item.patient_uid}
              key={index}
            >
              <input
                type="radio"
                name="patients"
                value={item.patient_uid}
                onChange={(e) => {
                  setSelectedPatient(e.target.value);
                  setOTPStatus(true);
                }}
                checked={selectedPatient === item.patient_uid}
                style={{ width: "20px", height: "20px" }}
              />
              <label htmlFor="is_relative" className="text-md">
                {item.patient_name}
              </label>
            </div>
          ))}

          {copiedData.status && (
            <div className="flex gap-2 items-center">
              <input
                type="radio"
                name="patients"
                value="new_relative"
                onChange={(e) => {
                  if (copiedData.data.length >= 10) {
                    toast.warn("Too many patients registered with this number!");
                    return;
                  }
                  setSelectedPatient(e.target.value);
                  setOTPStatus(true);
                }}
                checked={selectedPatient === "new_relative"}
                style={{ width: "20px", height: "20px" }}
              />
              <label htmlFor="is_relative" className="text-md">
                Want to add new relative ?
              </label>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CheckRegisteredPatient;
