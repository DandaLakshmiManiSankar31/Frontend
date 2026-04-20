import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useForm } from "react-hook-form";
import { UserAuthError } from "../styled/UserAuthError";
import Button from "../Universal/Button";
import { useSelector } from "react-redux";
import { jwtDecode } from "jwt-decode";
import {
  ADD_LAB_REFFER_DOCTOR,
  EDIT_LAB_REFFER_DOCTOR,
  GET_LAB_AREAS,
} from "../../config";
import Spinner from "../Universal/Spinner";
import { axiosInstance } from "@config/axiosconfig";
import { useDispatch } from "react-redux";
import { doctorListActions } from "../../store/getDoctorsSlice";
import { toast } from "react-toastify";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import ScannerIcon from "../Universal/ScannerIcon";
import { Input, Select } from "../styled/StyledComponents";
import Label from "../styled/Label";
import OutlinedButton from "../Universal/OutlinedButton";
import { CloseOutlined } from "@ant-design/icons";
import SelectedItem from "../UI/doctor/SelectedItem";
import { addressLookup } from "../../utils/address";
import { calculateAge } from "../../utils/calculateAge";
import { useLocation } from "react-router-dom";
import capitalizeWords from "../../utils/capitalizeWords";

// const Input = styled.input`
//   border-radius: 4px;
//   border: 1px solid #adadad;
//   background: #fafafa;
//   padding: 14px 14px;
// `;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

// const Select = styled.select`
//   border-radius: 12px;
//   border: 1px solid #adadad;
//   background: #fafafa;
//   padding: 14px 14px;
// `;

const Suggestions = styled.p`
  border-radius: 4px;
  background: #e8faff;
  padding: 8px 16px;
  white-space: nowrap;
  cursor: pointer;
`;

const deptSuggestions = ["Pathology", "Radiology", "Orthopedic", "Cardiology"];
const designationSuggestions = [
  "Jr. Consultant",
  "Sr. Consultant",
  "Consultant",
  "Director",
];
const roleSuggestions = ["Prescription", "Authorized Test Result", "Examiner"];

const notify = () => toast.success("Doctor added succesfully!");
const updateNotify = () => toast.success("Doctor updated succesfully!");
const errorNotify = () => toast.error("Something went wrong. Try again later!");

const AddDoctor = () => {
  const [concession, setConcession] = useState("");
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [decodedToken, setDecodedToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  // const [data, setData] = useState([]);
  // const [selectedDept, setSelectedDept] = useState([]);
  // const [selectedRole, setSelectedRole] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [dob, setDob] = useState("");
  const [age, setAge] = useState("");

  const dispatch = useDispatch();
  const location = useLocation();
  const record = location.state;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm();

  const onSubmitForm = (values) => {
    setIsLoading(true);
    const postData = {
      ...values,
      lab_uid: decodedToken.uid,
      dob,
      age,
      state: selectedState,
    };

    const formData = new URLSearchParams();

    if (record) {
      formData.append("doctor_uid", record.doctor_uid);
    }

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    const addDoctorFunc = async () => {
      const API = record ? EDIT_LAB_REFFER_DOCTOR : ADD_LAB_REFFER_DOCTOR;
      try {
        const { data } = await axiosInstance.post(API, formData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          // dispatch(doctorListActions.addDoctorList({ ...postData, doctorName: values.doctor_name, key: values.mobile }))
          // setConcession(0);
          if (record) {
            updateNotify();
          } else {
            notify();
            reset();
            setAge("");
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

    addDoctorFunc();
  };

  const handleStateChange = (event) => {
    const newState = event.target.value;
    setSelectedState(newState);
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    if (dob) {
      const age = calculateAge(dob);
      setAge(age);
    }
  }, [dob]);

  useEffect(() => {
    if (record) {
      setValue("first_name", record.first_name || "");
      setValue("middle_name", record.middle_name || "");
      setValue("last_name", record.last_name || "");
      setValue("gender", record.gender || "");
      setValue("mobile", record.mobile || "");
      setValue("email", record.email || "");
      setValue("district", record.district || "");
      setValue("city", record.city || "");
      setValue("pincode", record.pincode || "");
      setValue("address", record.address || "");
      setValue("registration_no", record.registration_no || "");
      setValue("department", record.department || "");
      setValue("experience", record.experience || "");
      setDob(record.dob || "");
      setAge(record.age || "");
      setSelectedState(record.state || "");
      setValue("department", record.department || "");
    }
  }, [record]);

  // useEffect(() => {
  //     console.log(errors)
  // }, [errors])

  return (
    <div className="bg-white px-8">
      <div className="flex justify-between">
        <Title title={"Doctor Registration"} />
        {/* <div className="flex gap-4">
                    <Input placeholder='Doctor ID' />
                    <ScannerIcon />
                </div> */}
      </div>
      <HorizontalLine />

      <form onSubmit={handleSubmit(onSubmitForm)}>
        <div className="flex gap-4">
          <div className="flex-grow">
            <Label title={"First Name"} />
            <Input
              type="text"
              placeholder="Enter First Name"
              className="focus:outline-none w-full"
              {...register("first_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("first_name", capitalizedValue, { shouldValidate: true });
                },
              })}
              required={true}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Middle Name (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Middle Name"
              className="focus:outline-none w-full"
              {...register("middle_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("middle_name", capitalizedValue, { shouldValidate: true });
                },
              })}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Last Name"} />
            <Input
              type="text"
              placeholder="Enter Last Name"
              className="focus:outline-none w-full"
              {...register("last_name", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("last_name", capitalizedValue, { shouldValidate: true });
                },
              })}
              required={true}
            />
          </div>
        </div>

        {/* <div className="flex gap-8 mt-4">
                    <div className="flex items-center">
                        <input type="radio" name="doctor_type" id="" defaultChecked />
                        <Label title={"Resident Doctor"} />
                    </div>
                    <div className="flex items-center">
                        <input type="radio" name="doctor_type" id="" />
                        <Label title={"Non-Resident Doctor"} />
                    </div>
                </div> */}

        <div className="flex gap-4 mt-4">
          <div className="w-1/3">
            <Label title={"Gender (Optional)"} />
            <Select reg={{ ...register("gender") }} required={true}>
              <option value="" className="hidden">
                Select Gender
              </option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
          </div>

          <div className="w-1/3">
            <Label title={"D.O.B (Optional)"} />
            <Input
              type="date"
              className="focus:outline-none w-full"
              // {...register("dob")}
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <div className="w-1/3">
            <Label title={"Age (Optional)"} />
            <Input
              type="number"
              placeholder="Enter age"
              className="focus:outline-none w-full"
              value={age}
              disabled
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <div className="w-1/3">
            {<Label title={"State (Optional)"} />}
            <Select
              className="focus:outline-none w-full"
              onChange={(e) => handleStateChange(e)}
              value={selectedState}
            >
              <option value="" className="hidden">
                Select State
              </option>
              {Object?.keys(addressLookup)?.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-1/3">
            {<Label title={"District (Optional)"} />}
            <Select
              className="focus:outline-none w-full"
              reg={{ ...register("district") }}
            >
              <option value="" className="hidden">
                {record?.district ? record?.district : "Select District"}
              </option>
              {selectedState &&
                Object?.keys(addressLookup[selectedState] || "")?.map(
                  (district) => (
                    <option
                      key={district}
                      value={district}
                      selected={watch(district || record?.district)}
                    >
                      {district}
                    </option>
                  )
                )}
            </Select>
          </div>

          <div className="w-1/3">
            <Label title={"City (Optional)"} />
            <Input
              type="text"
              placeholder="Enter City"
              className="focus:outline-none w-full"
              {...register("city", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("city", capitalizedValue, { shouldValidate: true });
                },
              })}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-2/3">
            <Label title={"Address (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Address Here"
              className="focus:outline-none w-full"
              {...register("address", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("address", capitalizedValue, { shouldValidate: true });
                },
              })}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Pincode (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Pincode"
              className="focus:outline-none w-full"
              {...register("pincode")}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={"MCI / Registration no. (Optional)"} />
            <Input
              type="text"
              placeholder="Enter MCI / Registration no."
              className="focus:outline-none w-full"
              {...register("registration_no")}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Department (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Department"
              className="focus:outline-none w-full"
              {...register("department")}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Work Experience (Optional)"} />
            <Input
              type="text"
              placeholder="Enter Experience"
              className="focus:outline-none w-full"
              {...register("experience")}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={"Email (Optional)"} />
            <Input
              type="email"
              placeholder="Enter Email"
              className="focus:outline-none w-full"
              {...register("email")}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Mobile"} />
            <Input
              type="number"
              placeholder="Enter Phone Number"
              className="focus:outline-none w-full"
              {...register("mobile", {
                pattern: {
                  value: /^[6-9]\d{9}$/,
                  message: "Please enter a valid Indian phone number",
                },
              })}
              disabled={record?.mobile ? true : false}
              required={true}
            />
          </div>
        </div>

        <div className="flex pt-8 justify-end">
          <Button
            type="submit"
            title={isLoading ? "Loading..." : "Submit"}
            background="bg-primary"
            disable={isLoading}
          />
        </div>
        {/* <Title title={"Advance Settings"} />
                <HorizontalLine />

                <div className='w-1/4'>
                    <Label title={"Role"} />
                    <Select>
                        <option value="INHOUSE">In House</option>
                        <option value="MOBILE">Mobile</option>
                    </Select>
                </div>

                <div className='mt-6'>
                    <Label title={"Select Department"} />
                    <div className="flex gap-4">
                        <div className='flex-grow py-2 px-4 flex gap-4 border-[1px] rounded-md items-center'>
                            {selectedDept.map(item => (
                                <SelectedItem title={item} key={item + 'a'} onClick={() => setSelectedDept(selectedDept.filter(dept => dept !== item))} />
                            ))}
                        </div>
                        <OutlinedButton title={"Reset"} onClick={() => setSelectedDept([])} />
                    </div>
                </div>
                <div className="flex flex-wrap gap-4 items-center mt-4">
                    {deptSuggestions.map(item => (
                        <Suggestions key={item} onClick={() => setSelectedDept(prevData => { return [...prevData, item] })}>
                            {item}
                        </Suggestions>
                    ))}
                </div>

                <div className='mt-6'>
                    <Label title={"Select Designation"} />

                    <div className="flex gap-4 mt-3">
                        {designationSuggestions.map(item => (
                            <div className="flex items-center" key={item}>
                                <input type="radio" name="designation" id="" />
                                <Label title={item} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6">
                    <Label title={"Select Role"} />
                    <div className='py-2 px-4 flex gap-4 border-[1px] rounded-md items-center min-h-10'>
                        {selectedRole.map(item => (
                            <SelectedItem title={item} key={item + 'a'} onClick={() => setSelectedRole(selectedRole.filter(role => role !== item))} />
                        ))}
                    </div>
                </div>
                <div className="flex flex-wrap gap-4 items-center mt-4">
                    {roleSuggestions.map(item => (
                        <Suggestions key={item} onClick={() => setSelectedRole(prevData => { return [...prevData, item] })}>
                            {item}
                        </Suggestions>
                    ))}
                </div> */}
      </form>
    </div>
  );
};

export default AddDoctor;
