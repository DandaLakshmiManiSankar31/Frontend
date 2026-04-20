import React, { useEffect, useState } from "react";
import { addressLookup } from "../../../utils/address";
import styled from "styled-components";
import Label from "../../styled/Label";
import HorizontalLine from "../../Universal/HorizontalLine";
import Title from "../patiententry/Title";
import { UserAuthError } from "../../styled/UserAuthError";
import capitalizeWords from "../../../utils/capitalizeWords";
import { Select as AntSelect } from "antd";
import { Input } from "../../styled/StyledComponents";
import AgeInput from "../patiententry/AgeInput";

const salutations = [
  { label: "Mr.", value: "Mr." },
  { label: "Mrs.", value: "Mrs." },
  { label: "Ms.", value: "Master" },
  { label: "Miss", value: "Miss" },
  { label: "Dr.", value: "Dr." },
  { label: "Baby", value: "Baby" },
  { label: "Baby Of", value: "Baby Of" }
];

const genders = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const currentDate = new Date().toISOString().split("T")[0];

const PatientInfo = (
  { register, watch, errors, setValue, decodedToken, doctors, age, setAge }
) => {
  const isDisabled = decodedToken?.user_type !== "ADMIN" && !decodedToken?.permissions.includes("edit-patient-details");
  const selectedState = watch("state");
  const { Option } = AntSelect;
  const [gotDob, setGotDob] = useState(false);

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

    setValue("dob", newDob, {
      shouldValidate: true,
      shouldDirty: true,
    });

    if (newDob) {
      const newAgeObj = calculateAge(newDob);
      setAge(newAgeObj);
    }
  };

  const handleAgeChange = (e) => {
    const { name, value } = e.target;
    const updatedAge = { ...age, [name]: value };
    setAge(updatedAge);

    const ageValue = Number(updatedAge.age);
    const ageType = updatedAge.type;

    if (!isNaN(ageValue) && ageValue !== "") {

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

      setValue("dob", formattedDob, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setDob("");
      setAge({ age: "", type: "year" });
    }
  };

  useEffect(()=> {
    if(!gotDob && watch("dob")){
      setGotDob(true);
      handleDobChange(watch("dob"));
    }
  },[watch("dob")])


  return (
    <div className="ps-8">
      <Title title={"Patient Basic Details"} />
      <HorizontalLine />
      <div className="flex gap-4 mt-4">
        {/* Salutation */}
        <div className="flex-grow">
          <Label title={"Salutation"} />
          <AntSelect
            id="salutation"
            className="h-12 w-full"
            value={watch("patient_initial")}
            onChange={(value) => setValue("patient_initial", value)}
            disabled={isDisabled}
            showSearch
          >
            {salutations.map((item) => (
              <Option key={item.value} value={item.value}>
                {item.label}
              </Option>
            ))}
          </AntSelect>
          {errors?.patient_initial && (
            <UserAuthError>Please select salutation</UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"First Name*"} />
          <Input
            id="first_name"
            type="text"
            placeholder="Enter Patient First Name"
            className="focus:outline-none w-full"
            {...register("first_name", {
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("first_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
            disabled={isDisabled}
          />
          {errors.first_name && (
            <UserAuthError>Please enter first name</UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"Middle Name"} />
          <Input
            id="middle_name"
            type="text"
            placeholder="Enter Patient Middle Name"
            className="focus:outline-none w-full"
            {...register("middle_name", {
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("middle_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
            disabled={isDisabled}
          />
        </div>

        <div className="flex-grow">
          <Label title={"Last Name*"} />
          <Input
            id="last_name"
            type="text"
            placeholder="Enter Patient Last Name"
            className="focus:outline-none w-full"
            {...register("last_name", {
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("last_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
            disabled={isDisabled}
          />
          {errors.last_name && (
            <UserAuthError>Please enter last name</UserAuthError>
          )}
        </div>
      </div>

      <div className="mt-4 flex gap-4">
        <div className="flex-grow">
          <Label title={"Gender"} />
          <AntSelect
            id="gender"
            className="h-12 w-full"
            value={watch("gender")}
            placeholder="Select Gender"
            onChange={(value) => setValue("gender", value)}
            disabled={isDisabled}
            showSearch
          >
            {genders.map((gender) => (
              <Option key={gender.value} value={gender.value}>
                {gender.label}
              </Option>
            ))}
          </AntSelect>
          {errors.gender && <UserAuthError>Please select gender</UserAuthError>}
        </div>

        <div className="flex-grow">
          <Label title={"DOB"} />
          <Input
            id="dob"
            type="date"
            max={currentDate}
            value={watch("dob")}
            onChange={handleDobChange}
            className="focus:outline-none"
            disabled={isDisabled}
          />
        </div>

        <AgeInput age={age} handleAgeChange={handleAgeChange} />
      </div>

      <Title title={"Address and Contact"} />
      <HorizontalLine />

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Select State"} />
          <AntSelect
            id="state"
            className="h-12 w-full"
            placeholder="Select State"
            value={watch("state")}
            onChange={(value) => setValue("state", value)}
            disabled={isDisabled}
            showSearch
          >
            <Option value="" className="hidden">
              Select State
            </Option>
            {Object.keys(addressLookup).map((state) => (
              <Option key={state} value={state}>
                {state}
              </Option>
            ))}
          </AntSelect>
        </div>

        <div className="flex-grow">
          <Label title={"Select District"} />
          <AntSelect
            id="district"
            className="h-12 w-full"
            placeholder="Select District"
            value={watch("district")}
            onChange={(value) => setValue("district", value)}
            disabled={isDisabled}
            showSearch
          >
            <Option value="" className="hidden">
              Select District
            </Option>
            {selectedState &&
              Object.keys(addressLookup[selectedState] || {}).map(
                (district) => (
                  <Option
                    key={district}
                    value={district}
                    selected={district === watch("district")}
                  >
                    {district}
                  </Option>
                )
              )}
          </AntSelect>
          {errors.district && (
            <UserAuthError>Please select district</UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"City"} />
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
            disabled={isDisabled}
          />
          {errors.city && <UserAuthError>Please enter city</UserAuthError>}
        </div>

        <div className="flex-grow">
          <Label title={"Mobile Number"} />
          <div className="flex gap-2 items-center">
            <Input
              type="number"
              placeholder="Enter Phone Number"
              className="focus:outline-none w-full"
              disabled
              {...register("mobile", {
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
            disabled={isDisabled}
          />
        </div>

        <div className="flex-grow">
          <Label title={"Address"} />
          <Input
            type="text"
            placeholder="Enter Address Here"
            className="focus:outline-none w-full"
            {...register("street_address", {
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("street_address", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
            disabled={isDisabled}
          />
          {errors.street_address && (
            <UserAuthError>Please enter address</UserAuthError>
          )}
        </div>
      </div>

      <div className="w-1/2 my-4">
        <Label title="Referred By" />
        <AntSelect
          value={watch("referred_by") || "SELF"}
          onChange={(e) => {
            setValue("referred_by", e);
          }}
          placeholder="Select Referred By"
          className="h-12 w-full"
          showSearch
          optionFilterProp="children"
          filterOption={(input, option) => {

            if (typeof option?.label === 'string') {
              return option.label.toLowerCase().includes(input.toLowerCase());
            } else if (option?.children && typeof option.children === 'string') {
              return option.children.toLowerCase().includes(input.toLowerCase());
            }
            return false;
          }}
          disabled={isDisabled}
        >
          <Option value="SELF">Self</Option>
          {
            doctors.map((doctor) => (
              <Option
                key={doctor.doctor_uid}
                value={doctor.doctor_uid}
              >
                {doctor.doctor_name}
              </Option>
            ))
          }
        </AntSelect>
      </div>

    </div>
  );
};

export default PatientInfo;
