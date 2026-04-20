import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Title from "../UI/patiententry/Title";
import Label from "../styled/Label";
import HorizontalLine from "../Universal/HorizontalLine";
import { addressLookup } from "../../utils/address";
import Button from "../Universal/Button";
import { Select } from "../styled/StyledComponents";
import { useForm } from "react-hook-form";
import {axiosInstance} from '@config/axiosconfig'
import {
  ADD_PHLEBOTOMIST,
  CHECK_PHLEBOTOMIST_NUMBER,
  GET_PHLEBOTOMIST_LIST,
} from "../../config";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Spin, Table } from "antd";
import { BarcodeOutlined } from "@ant-design/icons";
import { calculateAge } from "../../utils/calculateAge";
import { EyeInvisibleOutlined, EyeOutlined } from "@ant-design/icons";
import capitalizeWords from "../../utils/capitalizeWords";

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 12px 12px;
  width: 100%;
  &:focus {
    outline: none;
  }
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  height: 48px;
  padding: 0px 10px;
`;

const notify = () => toast.success("Phlebotomist added successfully!");
const errorNotify = () => toast.error("Something went wrong, Try again later!");
const warningNotify = () => toast.warning("Number not found!");

const PhlebotomistRegister = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [selectedState, setSelectedState] = useState("");
  const [phleboType, setPhleboType] = useState("INHOUSE_PHLEBOTOMIST");
  const [otp, setOTP] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState(false);
  const [disable, setDisable] = useState(false);
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setValue, reset, watch } = useForm();

  const dob = watch("dob");

  const validateMobile = () => {
    // Regular expression for valid 10-digit Indian mobile number starting with 6-9
    const mobileRegex = /^[6-9]\d{9}$/;

    if (mobileRegex.test(mobile)) {
      checkPhleboNumber();
    } else {
      setError(true);
    }
  };

  const handleMobileChange = (e) => {
    let value = e.target.value;

    // Remove any non-digit characters
    value = value.replace(/\D/g, "");

    // Ensure the value does not exceed 10 digits
    if (value.length > 10) {
      value = value.slice(0, 10);
    }

    // Set the mobile value
    setMobile(value);
  };

  const checkPhleboNumber = async () => {
    const formData = new FormData();
    formData.append("mobile", mobile);

    setIsLoading(true);

    try {
      const { data } = await axiosInstance.post(CHECK_PHLEBOTOMIST_NUMBER, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDisable(true);
        setIsAlreadyRegistered(true);
        setValue("salutation", data.data.salutation);
        setValue("first_name", data.data.first_name);
        setValue("middle_name", data.data.middle_name);
        setValue("last_name", data.data.last_name);
        setValue("gender", data.data.gender);
        setValue("dob", data.data.dob);
        setValue("age", data.data.age);
        setValue("state", data.data.state);
        setValue("district", data.data.district);
        setValue("address", data.data.address);
        setValue("pincode", data.data.pincode);
        setValue("qualification", data.data.qualification);
        setValue("work_exp", data.data.work_exp);
        setValue("user_email", data.data.user_email);
        setValue("password", data.data.password);
        setValue("user_mobile", data.data.user_mobile);
        setValue("user_uid", data.data.user_uid);
        setSelectedState(data.data.state);
        setPhleboType(data.data.user_type);
      } else {
        warningNotify();
      }
    } catch ({ error }) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (values) => {
    setIsLoading(true);

    const postData = {
      ...values,
      user_type: phleboType,
      state: selectedState,
      is_already_registered: isAlreadyRegistered,
    };

    const formData = new FormData();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    try {
      const { data } = await axiosInstance.post(ADD_PHLEBOTOMIST, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        notify();
        reset();
        setIsAlreadyRegistered(false);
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

  useEffect(() => {
    if (dob) {
      const age = calculateAge(dob);
      setValue("age", age);
    }
  }, [dob]);

  return (
    <div className="bg-white px-8">
      <div className="flex justify-between items-center">
        <Title title={"Phlebotomist Registration"} />
      </div>
      <HorizontalLine />

      <div className="flex gap-4 items-center mt-4 w-2/3">
        <div className="flex-grow">
          <Label title={"Search with mobile number"} />
          <Input
            placeholder="Search by Mobile Number"
            type="number"
            value={mobile}
            onChange={handleMobileChange}
          />
        </div>

        <div className="flex gap-4 mt-6 items-center">
          <Button
            title={isLoading ? "Loading..." : "Search"}
            onClick={validateMobile}
            disable={isLoading}
          />
          <div className="p-2 rounded-lg border-[1px] border-tertiary flex flex-col justify-center w-16 h-12 items-center">
            <BarcodeOutlined className="text-xl" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-4 items-center">
        <p className="text-base">Phlebotomist Type : </p>
        <div className="flex gap-1">
          <input
            type="radio"
            name="phlebotype"
            value={"INHOUSE_PHLEBOTOMIST"}
            onChange={(e) => setPhleboType(e.target.value)}
            checked={phleboType === "INHOUSE_PHLEBOTOMIST"}
          />
          <p>In Lab</p>
        </div>
        <div className="flex gap-1">
          <input
            type="radio"
            name="phlebotype"
            value={"MOBILE_PHLEBOTOMIST"}
            onChange={(e) => setPhleboType(e.target.value)}
            checked={phleboType === "MOBILE_PHLEBOTOMIST"}
          />
          <p>Mobile</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="text" {...register("user_uid")} className="hidden" />
        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={"Salutation"} />
            <Select
              className="focus:outline-none"
              required={true}
              reg={{ ...register("salutation") }}
              disabled={disable}
            >
              <option value="" className="hidden text-tertiary">
                Select Salutation
              </option>
              <option value="Mr.">Mr.</option>
              <option value="Mrs.">Mrs.</option>
              <option value="Ms.">Ms.</option>
            </Select>
          </div>

          <div className="flex-grow">
            <Label title={"First Name"} />
            <Input
              placeholder="Enter phlebotomist First Name"
              {...register("first_name",{
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("first_name", capitalizedValue, { shouldValidate: true });
                }})}
              required
              disabled={disable}
            />
          </div>

          <div className="flex-grow">
            <Label title={"Middle Name"} />
            <Input
              placeholder="Enter phlebotomist middle Name"
              {...register("middle_name",{
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("middle_name", capitalizedValue, { shouldValidate: true });
                }})}
              disabled={disable}
            />
          </div>

          <div className="flex-grow">
            <Label title={"Last Name"} />
            <Input
              placeholder="Enter phlebotomist last Name"
              {...register("last_name",{
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("last_name", capitalizedValue, { shouldValidate: true });
                }})}
              required
              disabled={disable}
            />
          </div>
        </div>
        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={"Gender"} />
            <Select
              className="focus:outline-none"
              required
              reg={{ ...register("gender") }}
              disabled={disable}
            >
              <option value="" className="hidden">
                Select Gender
              </option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </Select>
          </div>

          <div className="flex-grow">
            <Label title={"D.O.B"} />
            <Input
              type="date"
              {...register("dob")}
              required
              disabled={disable}
            />
          </div>

          <div className="flex-grow">
            <Label title={"Age (In years)"} />
            <Input
              placeholder="Enter Age"
              {...register("age")}
              required
              disabled={disable}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={`State`} />
            <Select
              className="focus:outline-none w-full"
              onChange={(e) => setSelectedState(e.target.value)}
              disabled={disable}
            >
              <option value="" className="hidden">
                Select State
              </option>
              {Object.keys(addressLookup).map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex-grow">
            <Label title={"District"} />
            <Select
              className="focus:outline-none w-full"
              reg={{ ...register("district") }}
              required
              disabled={disable}
            >
              <option value="" className="hidden">
                Select District
              </option>
              {selectedState &&
                Object.keys(addressLookup[selectedState]).map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
            </Select>
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-[70%]">
            <Label title={"Address"} />
            <Input
              placeholder="Enter Address"
              {...register("address",{
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("address", capitalizedValue, { shouldValidate: true });
                }})}
              required
              disabled={disable}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Pincode"} />
            <Input
              placeholder="Enter Pincode"
              {...register("pincode")}
              required
              disabled={disable}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="w-[70%]">
            <Label title={"Qualification"} />
            <Input
              placeholder="Enter the highest Qualification"
              {...register("qualification")}
              required
              disabled={disable}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Work Experience"} />
            <Input
              placeholder="Enter no. of work ex."
              {...register("work_exp",{
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("work_exp", capitalizedValue, { shouldValidate: true });
                }})}
              required
              disabled={disable}
            />
          </div>
        </div>

        <div className="flex gap-4 mt-4 items-center">
          <div className="flex-grow">
            <Label title={"Email"} />
            <Input
              type="email"
              placeholder="Enter Email"
              {...register("user_email")}
              required
              disabled={disable}
              autoComplete="off"
            />
          </div>

          {
            phleboType === "INHOUSE_PHLEBOTOMIST" && (
              <div className="flex-grow">
                <Label title={"Password"} />
                <InputContainer>
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full focus:outline-none bg-transparent"
                    name="password"
                    placeholder="Enter password"
                    {...register("password")}
                    disabled={disable}
                    autoComplete="off"
                  />
                  {showPassword ? (
                    <EyeOutlined
                      className="text-tertiary text-xl"
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  ) : (
                    <EyeInvisibleOutlined
                      className="text-tertiary text-xl"
                      onClick={() => setShowPassword(!showPassword)}
                    />
                  )}
                </InputContainer>
              </div>
            )

            // <div className="flex-grow">
            //     <Label title={"Password"} />
            //     <Input placeholder='Set Password' {...register("password")} disabled={disable} />
            // </div>
          }

          <div className="flex-grow">
            <Label title={"Mobile Number"} />
            <Input
              type="number"
              placeholder="Enter Phone Number"
              {...register("user_mobile")}
              required
              disabled={disable}
            />
          </div>
          {/* {otp === "" ? (
                        <>
                            <div className="flex-grow">
                                <Label title={"Mobile Number"} />
                                <Input type='number' placeholder='Enter Phone Number' {...register("user_mobile")} required disabled={disable} />
                            </div>

                            <button className='px-6 h-12 py-2 mt-4 border-black border-[1px] rounded-lg' onClick={() => setOTP("s")}>
                                Send OTP
                            </button>
                        </>
                    ) : (
                        <>
                            <div className='flex-grow'>
                                <div className="flex justify-between">
                                    <Label title={"OTP"} />
                                    <p className='text-primary text-sm hover:cursor-pointer' onClick={() => setOTP("")}>Change number</p>
                                </div>
                                <Input
                                    type="number"
                                    placeholder="Enter OTP"
                                    className="focus:outline-none w-full h-max"
                                    {...register("otp")} required
                                />
                            </div>

                            <div className="flex flex-col gap-2 mt-4">
                                <Button title="Verify" type={"button"} />
                            </div>
                        </>
                    )} */}
        </div>

        <div className="flex justify-end my-4">
          <Button
            type={"submit"}
            title={isLoading ? "Loading..." : "Add"}
            disable={isLoading}
          />
        </div>
      </form>
    </div>
  );
};

export default PhlebotomistRegister;
