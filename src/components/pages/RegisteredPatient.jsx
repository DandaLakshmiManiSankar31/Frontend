import React, { useState } from "react";
import { Modal, Spin } from "antd";
import { axiosInstance } from '@config/axiosconfig'
import { GET_LAB_PATIENTS, UPDATE_LAB_PATIENT_DETAILS } from "../../config";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import SearchTable from "../Universal/SearchTable";
import { EditFilled, PhoneOutlined, MailOutlined } from "@ant-design/icons";
import Label from "../styled/Label";
import { Input, Select } from "../styled/StyledComponents";
import { addressLookup } from "../../utils/address";
import Button from "../Universal/Button";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Location from "../../assets/icons/location-sign.svg";
import moment from "moment";
import HorizontalLine from "../Universal/HorizontalLine";
import capitalizeWords from "../../utils/capitalizeWords";
import { calculateAgeWithDetails } from "../../utils/calculateAgeWithDetails";
import AgeInput from "../UI/patiententry/AgeInput";

const RegisteredPatient = () => {
  const [open, setOpen] = useState(false);
  const [dob, setDob] = useState("");
  const [age, setAge] = useState({
    age: "",
    type: "year"
  });

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const { register,
    handleSubmit,
    setValue,
    clearErrors
  } = useForm();

  const [stateData, setStateData] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [isDataUpdating, setIsDataUpdating] = useState(false);

  const columns = [
    {
      title: "S.No.",
      render: (_, record, index) => {
        const { current, pageSize } = record.pagination;
        return <p>{(current - 1) * pageSize + index + 1}</p>;
      },
    },
    {
      title: "Patient Details",
      dataIndex: "patient_name",
      render: (text, record) => (
        <div>
          <p>UID: {record.patient_uid}</p>
          <div className="flex gap-1">
            <p>{text}</p>
          </div>
          <p className="gray-text">{record.gender} / {calculateAgeWithDetails(record.dob).age + " " + calculateAgeWithDetails(record.dob).type}</p>
        </div>
      )
    },
    {
      title: "Contact & Address",
      render: (_, record) => (
        <div>
          <p>
            <MailOutlined />
            {" : "}{" "}
            {record.email ? (
              record.email
            ) : (
              <span className="gray-text">No email available</span>
            )}
          </p>
          <p>
            <PhoneOutlined />
            {" : "} {record.mobile}
          </p>
          <div className="flex gap-1 items-start">
            <img src={Location} className="w-[14px] h-[17px] mt-[3px]" />
            <div>
              <p>
                {" "}
                : {record.street_address}, {record.city}
              </p>
              <p>
                {record.district}, {record.state}, {record.pincode}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Time Stamp",
      render: (_, record) => (
        <div>
          <p>
            Date: {moment(record?.created_at?.split(" ")[0])?.format("DD/MM/YYYY")}
          </p>
          <p>Time: {moment(record?.created_at).format("hh:mm A")}</p>
        </div>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <EditFilled
          className="text-lg"
          onClick={() => {
            setOpen(true);
            setValue("patient_initial", record.saluation);
            setValue("patient_uid", record.patient_uid);
            setValue("patient_name", record.patient_name);
            setValue("first_name", record.first_name);
            setValue("middle_name", record.middle_name);
            setValue("last_name", record.last_name);
            setValue("mobile", record.mobile);
            setValue("email", record.email);
            setValue("gender", record.gender);
            setValue("city", record.city);
            setDob(record.dob);
            handleDobChange(record.dob);
            setStateData(record.state);
            setDistrictData(record.district);
            setValue("street_address", record.street_address);
            setValue("pincode", record.pincode);
          }}
        />
      ),
    },
  ];

  const errorNotify = () =>
    toast.error("Something went wrong. Try again later!", {
      theme: "dark",
    });

  const updatedNotify = () =>
    toast.success("Data updated Successfully!", {
      theme: "dark",
    });

  const alreadyUpdatedNotify = () =>
    toast.error("Data already updated!", {
      theme: "dark",
    });

  const getPatients = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_PATIENTS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        return data.data.map((item) => {
          return { ...item, key: item.id };
        });
      } else {
        console.log(data);
        return null;
      }
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  const {
    data: patientData,
    isLoading,
    refetch,
  } = useQuery({
    queryFn: getPatients,
    queryKey: ["patients"],
    enabled: !!authToken,
  });

  const onFormSubmit = async (values) => {
    const data = {
      ...values,
      state: stateData,
      district: districtData,
      dob: dob,
      age: age.type !== "year" ? 0 : age.age
    };
    setIsDataUpdating(true);
    updateLabPatientDetails(data);
  };

  const updateLabPatientDetails = async (postData) => {
    try {
      const { data: apidata } = await axiosInstance.post(
        UPDATE_LAB_PATIENT_DETAILS,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (apidata.status) {
        refetch();
        setIsDataUpdating(false);
        updatedNotify();
        setOpen(false);
      } else {
        setIsDataUpdating(false);
        alreadyUpdatedNotify();
      }
    } catch (error) {
      setIsDataUpdating(false);
      errorNotify();
      console.log(error);
    }
  };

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

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <h1 className="font-bold text-lg">Registered Patients</h1>
      <div className="break-line mt-4 mb-4"></div>
      {isLoading && (
        <Spin className="bg-white pt-32" tip="Loading" size="large">
          Loading...
        </Spin>
      )}

      {!isLoading && <SearchTable columns={columns} dataSource={patientData} />}

      <Modal
        title="Edit Patient Details"
        centered
        open={open}
        okButtonProps={{ style: { display: "none" } }}
        width={"80%"}
        cancelButtonProps={{ style: { display: "none" } }}
        onCancel={() => setOpen(false)}
      >
        <HorizontalLine />
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="flex gap-4">
            <input type="text" {...register("patient_uid")} hidden />
            <div>
              <Label title={"Salutation"} />
              <Select
                className="focus:outline-none"
                reg={{ ...register("patient_initial") }}
              >
                <option value="" className="hidden">
                  Select Salutation
                </option>
                <option value="Mr.">Mr.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Ms.">Master</option>
                <option value="Miss">Miss</option>
                <option value="Dr.">Dr.</option>
                <option value="Baby">Baby</option>
                <option value="Baby Of">Baby Of</option>
              </Select>
            </div>

            <div className="flex-grow">
              <Label title={"Enter Patient First name*"} />
              <Input
                type="text"
                placeholder="Enter First Name"
                className="focus:outline-none w-full"
                // defaultValue={prefillData.first_name}
                {...register("first_name", {
                  onChange: (e) => {
                    const capitalizedValue = capitalizeWords(e.target.value);
                    setValue("first_name", capitalizedValue, { shouldValidate: true });
                  }
                })}
                required
              />
            </div>

            <div className="flex-grow">
              <Label title={"Enter Patient Middle name"} />
              <Input
                type="text"
                placeholder="Enter Middle Name"
                className="focus:outline-none w-full"
                // defaultValue={prefillData.middle_name}
                {...register("middle_name", {
                  onChange: (e) => {
                    const capitalizedValue = capitalizeWords(e.target.value);
                    setValue("middle_name", capitalizedValue, { shouldValidate: true });
                  }
                })}
              />
            </div>

            <div className="flex-grow">
              <Label title={"Enter Patient Last name*"} />
              <Input
                type="text"
                placeholder="Enter Last Name"
                className="focus:outline-none w-full"
                // defaultValue={prefillData.last_name}
                {...register("last_name", {
                  onChange: (e) => {
                    const capitalizedValue = capitalizeWords(e.target.value);
                    setValue("last_name", capitalizedValue, { shouldValidate: true });
                  }
                })}
                required
              />
            </div>

            {/* <div className="flex-grow">
              <Label title="Patient Name" />
              <Input
                placeholder="Patient Name"
                {...register("patient_name")}
                required
              />
            </div> */}
          </div>
          <div className="flex gap-4 my-4">
            <div className="">
              <Label title="DOB" />
              <Input
                placeholder="DOB"
                type="date"
                value={dob}
                onChange={handleDobChange}
                required
              />
            </div>
            <AgeInput age={age} handleAgeChange={handleAgeChange} />

            <div className="">
              <Label title={"Gender"} />
              <Select
                className="focus:outline-none w-fit"
                // defaultValue={
                //   prefillData.gender !== "" ? prefillData.gender : undefined
                // }
                reg={{
                  ...register("gender"),
                }}
                required
              >
                <option value="" className="hidden">
                  Select Gender
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Select>
            </div>
            <div className="flex-grow hidden">
              <Label title="Mobile" />
              <Input
                disabled
                placeholder="Mobile No."
                // value={age}
                onChange={handleAgeChange}
                {...register("mobile")}
              />
            </div>
            <div className="flex-grow">
              <Label title={"Email (Optional)"} />
              <Input
                type="email"
                placeholder="Enter Email"
                className="focus:outline-none w-full"
                {...register("email")}
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-grow">
              <Label title="State" required />
              <Select
                defaultValue={stateData}
                onChange={(e) => setStateData(e.target.value)}
                required
              >
                <option value="" className="hidden">
                  Select State
                </option>
                {Object.keys(addressLookup).map((state) => (
                  <option
                    key={state}
                    value={state}
                    selected={stateData === state}
                  >
                    {state}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex-grow">
              <Label title="District" />
              <Select
                defaultValue={districtData}
                onChange={(e) => setDistrictData(e.target.value)}
              >
                <option value="" hidden>
                  Select district
                </option>
                {stateData != null &&
                  Object.keys(addressLookup[stateData]).map((district) => (
                    <option key={district} selected={districtData === district}>
                      {district}
                    </option>
                  ))}
              </Select>
            </div>

            <div className="flex-grow">
              <Label title="City" />
              <Input placeholder="City" {...register("city", {
                onChange: (e) => {
                  const capitalizedValue = capitalizeWords(e.target.value);
                  setValue("city", capitalizedValue, { shouldValidate: true });
                }
              })} required />
            </div>
          </div>

          <div className="flex gap-4 my-4">
            <div className="flex-grow">
              <Label title="Street address" />
              <Input
                placeholder="Street address"
                {...register("street_address", {
                  onChange: (e) => {
                    const capitalizedValue = capitalizeWords(e.target.value);
                    setValue("street_address", capitalizedValue, { shouldValidate: true });
                  }
                })}
                required
              />
            </div>
            <div>
              <Label title="Pincode" />
              <Input placeholder="Pincode" {...register("pincode")} required />
            </div>
          </div>
          <div className="flex justify-end items-end">
            <Button
              disable={isDataUpdating}
              title={isDataUpdating ? "Loading..." : "Submit"}
              type={"submit"}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RegisteredPatient;
