import React from "react";
import Title from "./Title";
import Label from "../../styled/Label";
import { Select as AntSelect } from "antd";
import { UserAuthError } from "../../styled/UserAuthError";
import { Input } from "../../styled/StyledComponents";
import HorizontalLine from "../../Universal/HorizontalLine";
import capitalizeWords from "../../../utils/capitalizeWords";
import styled from "styled-components";
import AgeInput from "./AgeInput";

const Select = styled(AntSelect)`
  width: 100%;
  height: 48px;
  border-radius: 4px;
  background: #fafafa;
`;

const salutations = [
  { label: "Mr.", value: "Mr." },
  { label: "Mrs.", value: "Mrs." },
  { label: "Ms.", value: "Master" },
  { label: "Miss", value: "Miss" },
  { label: "Dr.", value: "Dr." },
  { label: "Baby", value: "Baby" },
  { label: "Baby Of", value: "Baby Of" },
];

const PatientBasicDetails = ({
  register,
  errors,
  setValue,
  watch,
  currentDate,
  dob,
  handleDobChange,
  handleAgeChange,
  age
}) => {
  const { Option } = Select;

  // Register salutation with validation rules
  React.useEffect(() => {
    register("patient_initial", { required: "Please select salutation" });
    register("gender", { required: "Please select gender" });
  }, [register]);

  return (
    <>
      <Title title={"Patient Basic Details"} />
      <HorizontalLine />
      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Salutation*"} />
          <Select
            placeholder="Select Salutation"
            value={watch("patient_initial")}
            onChange={(value) => {
              setValue("patient_initial", value, { shouldValidate: true });
            }}
            showSearch
          >
            {salutations.map((salutation) => (
              <Option key={salutation.value} value={salutation.value}>
                {salutation.label}
              </Option>
            ))}
          </Select>

          {errors.patient_initial && (
            <UserAuthError>
              {errors.patient_initial.message || "Please select salutation"}
            </UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"First name*"} />
          <Input
            type="text"
            placeholder="Enter First Name"
            {...register("first_name", {
              required: "Please enter first name",
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("first_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
          />

          {errors.first_name && (
            <UserAuthError>
              {errors.first_name.message || "Please enter first name"}
            </UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"Middle name"} />
          <Input
            type="text"
            placeholder="Enter Middle Name"
            {...register("middle_name", {
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("middle_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
          />
        </div>

        <div className="flex-grow">
          <Label title={"Last name*"} />
          <Input
            type="text"
            placeholder="Enter Last Name"
            {...register("last_name", {
              required: "Please enter last name",
              onChange: (e) => {
                const capitalizedValue = capitalizeWords(e.target.value);
                setValue("last_name", capitalizedValue, {
                  shouldValidate: true,
                });
              },
            })}
          />
          {errors.last_name && (
            <UserAuthError>
              {errors.last_name.message || "Please enter last name"}
            </UserAuthError>
          )}
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Gender*"} />
          <Select
            value={watch("gender") || null}
            onChange={(value) =>
              setValue("gender", value, { shouldValidate: true })
            }
            placeholder="Select Gender"
            showSearch
          >
            <Option value="male">Male</Option>
            <Option value="female">Female</Option>
          </Select>
          {errors.gender && (
            <UserAuthError>
              {errors.gender.message || "Please select gender"}
            </UserAuthError>
          )}
        </div>

        <div className="flex-grow">
          <Label title={"DOB*"} />
          <Input
            {...register("dob", {
              required: "Please enter date of birth",
            })}
            type="date"
            max={currentDate}
            value={dob}
            onChange={handleDobChange}
            className="w-full"
          />
          {errors.dob && (
            <UserAuthError>
              {errors.dob.message || "Please select gender"}
            </UserAuthError>
          )}
        </div>

        {/* <div className="flex-grow">
          <Label title={"Age (In Years)*"} />
          <Input
            type="number"
            value={age}
            onChange={handleAgeChange}
            placeholder="Enter age"
            className="focus:outline-none w-full"
            required
          />
          {errors.age && (
            <UserAuthError>
              {errors.age.message || "Please select gender"}
            </UserAuthError>
          )}
        </div> */}
        <AgeInput age={age} handleAgeChange={handleAgeChange} />
      </div>
    </>
  );
};

export default PatientBasicDetails;
