import React, { useRef } from "react";
import Title from "./Title";
import Label from "../../styled/Label";
import { Select as AntSelect, Spin } from "antd";
import { UserAuthError } from "../../styled/UserAuthError";
import { Input } from "../../styled/StyledComponents";
import HorizontalLine from "../../Universal/HorizontalLine";
import capitalizeWords from "../../../utils/capitalizeWords";
import styled from "styled-components";
import { addressLookup } from "../../../utils/address";
import Button from "../../Universal/Button";
import { toast } from "react-toastify";

const otpVerify = () => toast.success("OTP Verified");
const otpVerifyError = () => toast.error("OTP not matching!");

const Select = styled(AntSelect)`
  width: 100%;
  height: 48px;
  border-radius: 4px;
  background: #fafafa;
`;

const AddressAndContact = ({
  register,
  setValue,
  watch,
  errors,
  selectedState,
  setSelectedState,
  isAssignPhlebo,
  prefillData,
  getOTP,
  otpStatus,
  otpLoading,
  sendOTP,
  setGetOTP,
  otp,
  setOTP,
  setOTPStatus,
  otpError,
  disable,
}) => {
  const { Option } = AntSelect;
  const toastId = useRef(null);

  const handleStateChange = (event) => {
    const newState = event;
    setSelectedState(newState);
  };
  
  return (
    <>
      <Title title={"Address & Contact"} />
      <HorizontalLine />

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Select State"} />
          <Select
            className="focus:outline-none w-full"
            value={selectedState || undefined}
            onChange={(e) => handleStateChange(e)}
            placeholder="Select State"
            showSearch
          >
            {Object.keys(addressLookup).map((state) => (
              <Option key={state} value={state}>
                {state}
              </Option>
            ))}
          </Select>
        </div>

        <div className="flex-grow">
          <Label title={"Select District"} />
          <Select
            value={watch("district") || null}
            onChange={(e) => setValue("district", e)}
            placeholder="Select District"
            showSearch
          >
            {selectedState &&
              Object.keys(addressLookup[selectedState]).map((district) => (
                <Option key={district} value={district}>
                  {district}
                </Option>
              ))}
            {prefillData?.state !== "" &&
              Object?.keys(addressLookup[prefillData?.state])?.map(
                (district) => (
                  <Option
                    key={district}
                    value={district}
                    selected={prefillData?.district === district}
                  >
                    {district}
                  </Option>
                )
              )}
          </Select>
         
        </div>

        <div className="flex-grow">
          <Label title={"City"} />
          <Input
            type="text"
            placeholder="Enter City"
            {...register(
              "city",

              {
                required:
                  isAssignPhlebo && !prefillData.city
                    ? "Please enter city"
                    : false,
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("city", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              }
            )}
          />
       
        </div>

        <div className="flex-grow">
          <Label title={"Pincode"} />
          <Input
            type="text"
            placeholder="Enter Pincode"
            {...register("pincode", {
              required:
                isAssignPhlebo && !prefillData.pincode
                  ? "Please enter pincode"
                  : false,
            })}
          />
        
        </div>

        <div>
          <Label title={"Email"} />
          <Input
            type="email"
            placeholder="Enter Email"
            {...register("email")}
          />
        
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Address"} />
          <Input
            type="text"
            placeholder="Enter Address Here"
            {...register(
              "street_address",

              {
                required:
                  isAssignPhlebo && !prefillData.address
                    ? "Please Enter Address"
                    : false,
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("street_address", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              }
            )}
          />
          {/* {errors.street_address && (
            <>
              {!toastId.current &&
                (toastId.current = toast.error(errors.street_address.message))}
              <UserAuthError>{errors.street_address.message}</UserAuthError>
            </>
          )} */}
        </div>

        <div className="flex-grow">
          {getOTP === "" ? (
            <div>
              <Label title={"Enter Mobile Number"} />
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  placeholder="Enter Phone Number"
                  {...register("mobile", {
                    required: !disable ? true :false,
                    pattern: {
                      value: /^[6-9]\d{9}$/,
                      message: "Please enter a valid Indian phone number",
                    },
                    maxLength: 10,
                  })}
             
                />
                {prefillData.mobile === "" && (
                  <Button
                    title={otpLoading ? <Spin /> : "Send OTP"}

                    type={"button"}
                    onClick={sendOTP}
                    disable={otpLoading}
                  />
                )}
              </div>

              {!disable&&errors.mobile && (
                <UserAuthError>Please enter a valid number</UserAuthError>
              )}
              {otpError === "Enter valid number" && (
                <UserAuthError>Please enter a valid number</UserAuthError>
              )}
            </div>
          ) : (
            <div className="flex gap-2 items-center">
              <div className="flex gap-2 flex-grow">
                <div className="flex flex-col flex-grow">
                  <div className="flex justify-between">
                    <Label title={"Enter OTP"} />
                    <p
                      className="text-primary cursor-pointer"
                      onClick={() => setGetOTP("")}
                    >
                      Change Number
                    </p>
                  </div>
                  <Input
                    type="number"
                    placeholder="Enter OTP"
                    className="focus:outline-none w-full h-max flex-grow"
                    value={otp}
                    onChange={(e) => setOTP(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-6">
                <Button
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
          )}
        </div>
      </div>
    </>
  );
};

export default AddressAndContact;
