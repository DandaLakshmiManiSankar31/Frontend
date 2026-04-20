import React, { useEffect, useState } from "react";
import Label from "../styled/Label";
import styled from "styled-components";
import Button from "../Universal/Button";
import { Modal, Table, Tooltip } from "antd";
import { Controller, useForm } from "react-hook-form";
import { axiosInstance } from "@config/axiosconfig";
import {
  EDIT_BOOKING_LIST,
  FETCH_PATIENT_REPORTS,
  GET_LAB_DOCTORS,
  UPDATE_LAB_PATIENT_DETAILS_WITH_DOCTOR,
} from "../../config";
import { Select as AntSelect } from "antd";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import { EditOutlined, PhoneOutlined, MailOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { addressLookup } from "../../utils/address";
import {
  Input,
  Select,
  Input as StyledInput,
  Select as StyledSelect,
} from "../styled/StyledComponents";
import { render } from "react-dom";
import {
  WarnBadge,
  DangerBadge,
  SuccessBadge,
  AwaitedBadge,
} from "../Universal/Badges";
import Location from "../../assets/icons/location-sign.svg";
import moment from "moment";
import AntSpinner from "../Universal/AntSpinner";
import HorizontalLine from "../Universal/HorizontalLine";
import { jwtDecode } from "jwt-decode";
import SearchTable from "../Universal/SearchTable";
import { calculateAgeWithDetails } from "../../utils/calculateAgeWithDetails";
import AgeInput from "../UI/patiententry/AgeInput";

const notify = () => toast.success("Search Found!");

const notifyEmpty = () => toast.success("No Patients Found!");

const errorNotify = () => toast.error("Something went wrong. Try again later!");

const updatedNotify = () => toast.success("Data updated Successfully!");

const alreadyUpdatedNotify = () => toast.error("Data already updated!");

const EditBooking = () => {
  const [open, setOpen] = useState(false);
  const [dob, setDob] = useState("");
  const [age, setAge] = useState({
    age: "",
    type: "year"
  });
  const [stateData, setStateData] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [isDataUpdating, setIsDataUpdating] = useState(false);

  const [fromDate, setFromDate] = useState(getPreviousDay());
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [error, setError] = useState(null);
  const [getLatestPatientReportsLoading, setGetLatestPatientReportsLoading] =
    useState(false);
  const [doctors, setDoctors] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [decodedToken, setDecodedToken] = useState(null);

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  function getPreviousDay() {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay.toISOString().slice(0, 10);
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control
  } = useForm({
    defaultValues: {
      mobile: "",
      patient_uid: "",
      status: "All",
    },
  });

  const {
    register: updatePatientDetailsRegister,
    handleSubmit: updatePatientDetailsHandleSubmit,
    setValue,
    watch,
    clearErrors
  } = useForm();

  const searchFunc = async (values) => {
    setIsLoading(true);
    const postData = {
      ...values,
      mobile: "null",
      from: fromDate,
      to: toDate,
      patientName: "null",
      patient_uid: values.patient_uid === "" ? "null" : values.patient_uid,
    };

    try {
      const { data } = await axiosInstance.post(
        FETCH_PATIENT_REPORTS,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.status) {
        setData(
          data.data?.map((item) => {
            return { ...item, key: item.id };
          })
        );
        notify();
        reset();
      } else {
        console.log(data.message);
        setData([]);
        notifyEmpty();
        setError(data.message);
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    {
      title: "S.No."
    },
    {
      title: "Patient Details",
      dataIndex: "patient_uid",
      key: "patientDetails",
      // width: 350,
      render: (text, record) => (
        <div
          style={{ wordWrap: "break-word", wordBreak: "break-word" }}
          className="text-sm"
        >
          <p className="font-bold text-sm">
            {record.patient_details.patient_name}
          </p>
          <p className="text-sm whitespace-nowrap">
            Patient ID: ({record.patient_details.patient_uid})
          </p>
          <p className="text-sm whitespace-nowrap">
            Report ID: ({record.report_uid})
          </p>
          <p className="text-sm">
            D.O.B :{" "}
            <span className="gray-text">
              {moment(record?.patient_details?.dob?.split(" ")[0]).format(
                "DD/MM/YYYY"
              )}
            </span>
          </p>
          <p>
            Age / Gender :{" "}
            <span className="gray-text">
              {calculateAgeWithDetails(record?.patient_details?.dob).age + " " + calculateAgeWithDetails(record?.patient_details?.dob).type}
              {" / " + record.patient_details.gender}
            </span>
          </p>
        </div>
      ),
    },
    {
      title: "Address & Contact Info.",
      dataIndex: "patient_details",
      key: "contactInfo",
      // width: 150,
      render: (text, record) => (
        <div className="text-sm">
          <p style={{ gap: "5px" }} className="whitespace-nowrap">
            <MailOutlined />
            {" : "}
            {text.email ? (
              <span>{text.email}</span>
            ) : (
              <span className="gray-text">No email available</span>
            )}
          </p>
          <p>
            <PhoneOutlined />
            {" : "} {text.mobile}
          </p>
          <div className="flex items-start">
            <img src={Location} className="w-[14px] h-[17px] mt-[3px]" />
            <div>
              <p>
                {" "}
                : {text.street_address}, {text.city},
              </p>
              <p>
                {text.district}, {text.state}, {text.pincode}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Test Name",
      dataIndex: "testDetails",
      key: "testName",
      render: (text, record) => {
        let sno = 1;

        return (
          <>
            {record?.test_details?.map((item, index) => {
              return (
                <div key={item.key + index}>
                  <p>
                    {sno++}. {item.testname}{" "}
                    {item.business_type != "OUTLAB" ? (
                      <span></span>
                    ) : (
                      <span className="gray-text">({item.business_type})</span>
                    )}
                  </p>
                </div>
              );
            })}
            {record?.package?.map((item, index) => (
              <div key={item.package_uid + index}>
                <p>
                  {sno++}. {item.package_name}
                </p>
              </div>
            ))}
            {!record?.test_details?.length && !record?.package?.length && (
              <div>No Test Found !</div>
            )}
          </>
          // <div className="flex">
          //   <div className=" flex flex-col">
          //     <ol>
          //       {text.length ? (
          //         text?.map((a, index) => (
          //           <>
          //             <li key={index}>
          //               <p className="text-nowrap text-black">{a.testname}</p>
          //             </li>
          //           </>
          //         ))
          //       ) : (
          //         <div className="ml-10">No Test</div>
          //       )}
          //     </ol>
          //   </div>
          // </div>
        );
      },
    },
    {
      title: "Assigned Phlebotomist",
      dataIndex: "phlebo_type",
      key: "phlebotomist",
      render: (text, record) => {
        return (
          <div className="text-sm">
            <p>
              {record.transaction_details.lab_uid !== record.center_uid &&
                `From : ${record?.center_name}`}
            </p>
            <p>
              Assigned:<li>{record?.phlebotomist_name}</li>{" "}
              <li>
                <span className="text-center gray-text capitalize">
                  (
                  {text?.charAt(0)?.toUpperCase() +
                    text?.slice(1)?.toLowerCase()}
                  )
                </span>
              </li>
            </p>
          </div>
        );
      },
    },
    {
      title: "Status/Time Stamp",
      key: "status",
      width: 50,
      render: (_, record) => {
        // Extract and format the creation date
        const createdAt = record?.timestamp?.patient_registered_on || "";
        const dateObj = createdAt ? new Date(createdAt) : null;

        // Format date and time if `createdAt` exists
        const formattedDate = dateObj
          ? dateObj.toLocaleDateString("en-GB")
          : "N/A";
        const formattedTime = dateObj
          ? dateObj.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          })
          : "N/A";

        // Determine badge based on status
        const reportStatus = record?.report_status.toUpperCase();
        return (
          <div className="p-4">
            {/* Render status badge */}
            <p className="">
              {reportStatus === "INPROGRESS" ? (
                <WarnBadge title="Interim" />
              ) : reportStatus === "PENDING" ? (
                <AwaitedBadge title="Pending" />
              ) : reportStatus === "CANCELLED" ? (
                <DangerBadge title="Cancelled" />
              ) : (
                <SuccessBadge title="Final" />
              )}
            </p>

            {/* Render formatted date and time */}
            <p className="mt-2 text-xs font-medium">
              Date:{" "}
              <span className="text-gray-600 text-xs">{formattedDate}</span>
            </p>
            <p className="mt-1 text-sm font-medium">
              Time:{" "}
              <span className="text-gray-600 text-xs">{formattedTime}</span>
            </p>
          </div>
        );
      },
    },
    {
      title: "Edit",
      key: "action",
      width: 50,
      align: "center",
      render: (_, record) => {
        if (
          record.report_status === "INPROGRESS" ||
          record.report_status === "FINAL"
        ) {
          return (
            <Tooltip title="Edit">
              <EditOutlined
                className="text-lg cursor-pointer"
                onClick={() => {
                  setOpen(true);
                  setValue("patient_uid", record.patient_details.patient_uid);
                  setValue("first_name", record.patient_details.first_name);
                  setValue("middle_name", record.patient_details.middle_name);
                  setValue("last_name", record.patient_details.last_name);
                  setValue(
                    "patient_initial",
                    record.patient_details.patient_initial
                  );
                  setDob(record.patient_details.dob);
                  handleDobChange(record.patient_details.dob);
                  setStateData(record.patient_details.state);
                  setDistrictData(record.patient_details.district);
                  setValue("gender", record.patient_details.gender);
                  setValue("city", record.patient_details.city);
                  setValue(
                    "patient_initial",
                    record.patient_details.salutation
                  );
                  setValue(
                    "street_address",
                    record.patient_details.street_address
                  );
                  setValue("pincode", record.patient_details.pincode);
                  setValue("referred_by", record.referred_by);
                  setValue("report_uid", record.report_uid);
                }}
              />
            </Tooltip>
          );
        } else if (record.report_status === "CANCELLED") {
          return (
            <Tooltip title="Action Disabled">
              <EditOutlined className="text-lg text-gray-400" />
            </Tooltip>
          );
        } else {
          return (
            <Link
              to={"/editbookingandpatientdetails"}
              state={{ record, doctors }}
            >
              <EditOutlined className="text-lg cursor-pointer" />
            </Link>
          );
        }
      },
    },
  ];

  // const getDeptApi = async () => {
  //   try {
  //     const { data } = await axiosInstance.get(GET_LAB_DEPARTMENTS, {
  //       headers: {
  //         Authorization: `Bearer ${authToken}`,
  //       },
  //     });

  //     if (data.status) {
  //       setDeptData(data.data);
  //     } else {
  //       setData([]);
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const getLatestPatientReports = async () => {
    setGetLatestPatientReportsLoading(true);
    try {
      const { data } = await axiosInstance.get(EDIT_BOOKING_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      console.log(data);
      if (data) {
        setData(
          data.data?.map((item) => {
            return { ...item, key: item.id };
          })
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setGetLatestPatientReportsLoading(false);
    }
  };

  // const getLabCenters = async () => {
  //   try {
  //     const { data } = await axiosInstance.get(GET_LAB_CENTERS, {
  //       headers: {
  //         Authorization: `Bearer ${authToken}`,
  //       },
  //     });

  //     if (data.status) {
  //       setLabCenters(
  //         data.data.map((item) => {
  //           return {
  //             ...item,
  //             key: item.lab_center_uid,
  //           };
  //         })
  //       );
  //     } else {
  //       setLabCenters([]);
  //       console.log(data);
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const onFormSubmit = async (values) => {
    const data = {
      ...values,
      state: stateData,
      district: districtData,
      dob: dob,
      age: age.type !== "year" ? 0 : age.age,
    };
    setIsDataUpdating(true);
    updateLabPatientDetails(data);
  };

  const updateLabPatientDetails = async (postData) => {
    try {
      const { data: apidata } = await axiosInstance.post(
        UPDATE_LAB_PATIENT_DETAILS_WITH_DOCTOR,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (apidata.status) {
        getLatestPatientReports();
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

  const getDoctors = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DOCTORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDoctors(data.data.filter((item) => item.is_active));
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (authToken) {
      getDoctors();
      getLatestPatientReports();
    }
  }, [authToken]);

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <div className="">
        <form onSubmit={handleSubmit(searchFunc)}>
          <div>
            <div className="flex m-2 gap-4">
              <div className="flex gap-4">
                <div>
                  <Label title="From" />
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label title="To" />
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex-grow">
                <Label title="Patient ID" />
                <Input
                  type="text"
                  placeholder="Enter Patient ID"
                  className="focus:outline-none w-full"
                  {...register("patient_uid")}
                />
              </div>

              <div className="flex-grow">
                <Label title="Patient Mobile" />
                <Input
                  type="number"
                  placeholder="Enter Patient Mobile"
                  className="focus:outline-none w-full"
                  {...register("mobile")}
                />
              </div>

              <div className="flex-grow">
                <Label title="Status" />
                <Controller
                  name="status"
                  control={control}
                  defaultValue={selectedStatus}
                  render={({ field }) => (
                    <Select
                      {...field}
                      className="focus:outline-none w-full"
                      value={selectedStatus}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        setSelectedStatus(e.target.value);
                      }}
                    >
                      <option value="All">All</option>
                      <option value="Pending">Pending</option>
                      <option value="INPROGRESS">Interim</option>
                      <option value="Final">Final</option>
                      <option value="Cancelled">Cancelled</option>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end mr-2">
              <Button
                type="submit"
                title={isLoading ? "Loading..." : "Search"}
                background="#15C2D5"
                disable={isLoading}
              />
            </div>
          </div>
        </form>
        <div className="mb-4 text-[#1F1F1F] font-bold text-2xl">
          <h1>Patient Booking Details</h1>
        </div>

        {getLatestPatientReportsLoading ? (
          <AntSpinner />
        ) : (
          <SearchTable columns={columns} dataSource={data} />
        )}
      </div>
      <Modal
        title="Edit Patient Details"
        centered
        open={open}
        okButtonProps={{ style: { display: "none" } }}
        width={"100%"}
        cancelButtonProps={{ style: { display: "none" } }}
        onCancel={() => setOpen(false)}
      >
        <HorizontalLine />
        <form onSubmit={updatePatientDetailsHandleSubmit(onFormSubmit)}>
          <div className="flex gap-4">
            <input
              type="text"
              {...updatePatientDetailsRegister("patient_uid")}
              hidden
            />
            <div className="flex-grow">
              <Label title={"Salutation"} />
              <AntSelect
                className="w-full h-12"
                value={watch("patient_initial")}
                onChange={(e) => setValue("patient_initial", e)}
                showSearch
                required
              >
                <AntSelect.Option value="" className="hidden">
                  Select Salutation
                </AntSelect.Option>
                <AntSelect.Option value="Mr.">Mr.</AntSelect.Option>
                <AntSelect.Option value="Mrs.">Mrs.</AntSelect.Option>
                <AntSelect.Option value="Ms.">Master</AntSelect.Option>
                <AntSelect.Option value="Miss">Miss</AntSelect.Option>
                <AntSelect.Option value="Dr.">Dr.</AntSelect.Option>
                <AntSelect.Option value="Baby">Baby</AntSelect.Option>
                <AntSelect.Option value="Baby Of">Baby Of</AntSelect.Option>
              </AntSelect>
            </div>
            <div className="flex-grow">
              <Label title="First Name" />
              <StyledInput
                placeholder="Enter First Name"
                {...updatePatientDetailsRegister("first_name")}
                required
              />
            </div>
            <div className="flex-grow">
              <Label title="Middle Name" />
              <StyledInput
                placeholder="Enter Middle Name"
                {...updatePatientDetailsRegister("middle_name")}
              />
            </div>
            <div className="flex-grow">
              <Label title="Last Name" />
              <StyledInput
                placeholder="Enter Last Name"
                {...updatePatientDetailsRegister("last_name")}
                required
              />
            </div>
            <div className="flex-grow">
              <Label title={"Gender"} />
              <Select
                reg={{ ...updatePatientDetailsRegister("gender") }}
                required
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </Select>
            </div>
            <div className="flex-grow">
              <Label title="DOB" />
              <StyledInput
                placeholder="DOB"
                type="date"
                value={dob}
                onChange={handleDobChange}
                required
              />
            </div>
            <AgeInput age={age} handleAgeChange={handleAgeChange} />
          </div>

          <div className="flex gap-4 mt-4">
            <div className="flex-grow">
              <Label title="State" required />
              <AntSelect
                defaultValue={stateData}
                className="w-full h-12"
                onChange={(e) => setStateData(e.target.value)}
                showSearch
                required
              >
                <AntSelect.Option value="" className="hidden">
                  Select State
                </AntSelect.Option>
                {Object.keys(addressLookup).map((state) => (
                  <AntSelect.Option
                    key={state}
                    value={state}
                    selected={stateData === state}
                  >
                    {state}
                  </AntSelect.Option>
                ))}
              </AntSelect>
            </div>
            <div className="flex-grow">
              <Label title="District" />
              <AntSelect
                defaultValue={districtData}
                className="w-full h-12"
                onChange={(e) => setDistrictData(e.target.value)}
                showSearch
              >
                <AntSelect.Option value="" className="hidden">
                  Select district
                </AntSelect.Option>
                {stateData != null &&
                  Object.keys(addressLookup[stateData]).map((district) => (
                    <AntSelect.Option
                      key={district}
                      value={district}
                      selected={districtData === district}
                    >
                      {district}
                    </AntSelect.Option>
                  ))}
              </AntSelect>
            </div>
            <div className="flex-grow">
              <Label title="City" />
              <StyledInput
                placeholder="City"
                {...updatePatientDetailsRegister("city")}
                required
              />
            </div>
            <div className="flex-grow">
              <Label title="Street address" />
              <StyledInput
                placeholder="Street address"
                {...updatePatientDetailsRegister("street_address")}
                required
              />
            </div>
            <div className="flex-grow">
              <Label title="Pincode" />
              <StyledInput
                placeholder="Pincode"
                {...updatePatientDetailsRegister("pincode")}
                required
              />
            </div>
          </div>

          <div className="w-[20%] my-4">
            <Label title="Referred By" />
            <AntSelect
              className="w-full h-12"
              value={watch("referred_by")}
              onChange={(e) => {
                setValue("referred_by", e);
              }}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) => {
                if (typeof option?.label === "string") {
                  return option.label
                    .toLowerCase()
                    .includes(input.toLowerCase());
                } else if (
                  option?.children &&
                  typeof option.children === "string"
                ) {
                  return option.children
                    .toLowerCase()
                    .includes(input.toLowerCase());
                }
                return false;
              }}
            >
              <AntSelect.Option value="SELF">Self</AntSelect.Option>
              {doctors.map((doctor) => (
                <AntSelect.Option
                  key={doctor.doctor_uid}
                  value={doctor.doctor_uid}
                >
                  {doctor.doctor_name}
                </AntSelect.Option>
              ))}
            </AntSelect>
          </div>

          <Button
            disable={isDataUpdating}
            title={isDataUpdating ? "Loading..." : "Submit"}
            type={"submit"}
            background={"#15C2D5"}
          />
        </form>
      </Modal>
    </div>
  );
};

export default EditBooking;
