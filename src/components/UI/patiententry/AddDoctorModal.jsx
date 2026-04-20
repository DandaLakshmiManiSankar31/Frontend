import { Modal } from "antd";
import React, { useEffect, useState } from "react";
import HorizontalLine from "../../Universal/HorizontalLine";
import { useForm } from "react-hook-form";
import Label from "../../styled/Label";
import { Input, Select } from "../../styled/StyledComponents";
import { addressLookup } from "../../../utils/address";
import Button from "../../Universal/Button";
import Title from "./Title";
import { axiosInstance } from "@config/axiosconfig";
import { ADD_DOCTOR, SEARCH_DOCTOR_BY_NUMBER } from "../../../config";
import { toast } from "react-toastify";
import { calculateAge } from "../../../utils/calculateAge";
import capitalizeWords from "../../../utils/capitalizeWords";

const notify = () => toast.success("Doctor added succesfully!");
const errorNotify = () => toast.error("Something went wrong. Try again later!");
const searchNotify = () => toast.success("Doctor found!");
const searchErrorNotify = () => toast.warn("Doctor not found!");
const mobileWarn = () => toast.warn("Enter valid mobile");

const AddDoctorModal = ({
  setIsAddDoctorModalOpen,
  isAddDoctorModalOpen,
  getDoctors,
}) => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [mobile, setMobile] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [dob, setDob] = useState("");
  const [age, setAge] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm();

  const handleStateChange = (event) => {
    const newState = event.target.value;
    setSelectedState(newState);
  };

  const searchDoctor = async () => {
    if (mobile.length !== 10) {
      mobileWarn();
      return;
    }
    setIsSearchLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `${SEARCH_DOCTOR_BY_NUMBER}=${mobile}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        searchNotify();
        setDob(data.data.dob || "");
        setAge(data.data.age || "");
        setSelectedState(data.data.state || "");
        setValue("first_name", data.data.first_name || "");
        setValue("middle_name", data.data.middle_name || "");
        setValue("last_name", data.data.last_name || "");
        setValue("mobile", data.data.mobile || "");
        setValue("address", data.data.address || "");
        setValue("registration_no", data.data.registration_no || "");
        setValue("department", data.data.department || "");
        setValue("email", data.data.email || "");
        setValue("gender", data.data.gender || "");
        setValue("district", data.data.district || "");
        setValue("city", data.data.city || "");
        setValue("experience", data.data.experience || "");
        setValue("pincode", data.data.pincode || "");
      } else {
        searchErrorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsSearchLoading(false);
    }
  };

  const onSubmitForm = async (values) => {
    setIsLoading(true);

    try {
      const formData = new FormData();

      for (const key in values) {
        formData.append(key, values[key]);
      }

      formData.append("state", selectedState);
      formData.append("dob", dob);
      formData.append("age", age);

      const { data } = await axiosInstance.post(ADD_DOCTOR, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        getDoctors();
        notify();
        setIsAddDoctorModalOpen(false);
        reset();
        setSelectedState("");
        setDob("");
        setAge("");
        setMobile("");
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

  const onCancel = () => {
    setIsAddDoctorModalOpen(false);
    reset();
    setSelectedState("");
    setDob("");
    setAge("");
    setMobile("");
  };

  useEffect(() => {
    if (dob) {
      const age = calculateAge(dob);
      setAge(age);
    }
  }, [dob]);

  return (
    <Modal
      open={isAddDoctorModalOpen}
      title="Add Doctor"
      onCancel={onCancel}
      cancelButtonProps={{ style: { display: "none" } }}
      okButtonProps={{ style: { display: "none" } }}
      centered
      width={"80%"}
    >
      <HorizontalLine />
      <div>
        <Label title={"Search Doctor"} />

        <div className="flex items-center gap-8">
          <Input
            value={mobile}
            type="number"
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Mobile Number"
            style={{ width: "40%" }}
          />
          <Button
            type={"button"}
            title={isSearchLoading ? "Loading..." : "Search"}
            disable={isSearchLoading}
            onClick={searchDoctor}
          />
        </div>
      </div>
      <div className="mt-8">
        <Title title={"Doctor Details"} />
      </div>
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
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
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
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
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
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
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
            <Label title={"Gender"} />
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
            {selectedState ? (
              <Label title={`State : ${selectedState}`} />
            ) : (
              <Label title={"State (Optional)"} />
            )}
            <Select
              className="focus:outline-none w-full"
              onChange={(e) => handleStateChange(e)}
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
            <Label title={"District (Optional)"} />
            <Select
              className="focus:outline-none w-full"
              reg={{ ...register("district") }}
            >
              <option value="" className="hidden">
                Select District
              </option>
              {selectedState &&
                Object?.keys(addressLookup[selectedState])?.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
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
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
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
                  setValue("address", capitalizedValue, {
                    shouldValidate: true,
                  });
                },
              })}
              value={watch("address") || ""}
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
      </form>
    </Modal>
  );
};

export default AddDoctorModal;
