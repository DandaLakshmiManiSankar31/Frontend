import React, { useEffect, useRef, useState } from "react";
import Label from "../styled/Label";
import styled from "styled-components";
import Button from "../Universal/Button";
import { Table } from "antd";
import { Controller, useForm } from "react-hook-form";
import {
  FETCH_PATIENT_REPORTSV3,
  RECENT_PATIENT_REPORTSV2,
} from "../../config";
import { useSelector } from "react-redux";
import { Spin } from "antd";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import {
  SettingFilled,
  CheckCircleFilled,
  CloseCircleFilled,
  EyeFilled,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
  AwaitedBadge,
  DangerBadge,
  SuccessBadge,
  WarnBadge,
} from "../Universal/Badges";
import { axiosInstance } from "@config/axiosconfig";
import { Input, Select } from "../styled/StyledComponents";
import { B2BBadge, B2CBadge } from "../UI/report/Badges";
import EditReport from "../../assets/icons/edit-report.png";
import { jwtDecode } from "jwt-decode";
import moment from "moment";
import SearchTable from "../Universal/SearchTable";
import { calculateAgeWithDetails } from "../../utils/calculateAgeWithDetails";

const Report = () => {
  const [fromDate, setFromDate] = useState(getPreviousDay());
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentIsLoading, setRecentIsLoading] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [error, setError] = useState(null);
  const [deptData, setDeptData] = useState([]);
  const [labCenters, setLabCenters] = useState([]);
  const decodedToken = useRef(null);
  const navigate = useNavigate();

  function getPreviousDay() {
    const today = new Date();
    const previousDay = new Date(today);
    previousDay.setDate(today.getDate() - 1);
    return previousDay.toISOString().slice(0, 10);
  }

  const notify = () => toast.success("Search Found!");
  const warnNotify = () => toast.warn("Test sample not collected!");
  const notifyEmpty = () => toast.success("No Patients Found!");
  const errorNotify = () =>
    toast.error("Something went wrong. Try again later!");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    control,
  } = useForm();

  const searchFunc = async (values) => {

    setIsLoading(true);
    const postData = {
      ...values,
      status: values.status ? values.status : "All",
      mobile: values.mobile ? values.mobile : null,
      from: fromDate,
      to: toDate,
      patient_uid: values.patient_uid === "" ? "null" : values.patient_uid,
    };

    const formData = new FormData();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    try {
      const { data } = await axiosInstance.post(
        FETCH_PATIENT_REPORTSV3,
        formData,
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
        setData([]);
        notifyEmpty();
        setError("Something went wrong! Please try again.");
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
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Patient Details",
      dataIndex: "patient_uid",
      render: (text, record) => (
        <div>
          <p>{record.patient_details.patient_name}</p>
          <p className="whitespace-nowrap">
            Report ID :{" "}
            <span className="gray-text">
              {record.report_details.report_uid}
            </span>
          </p>
          <p className="whitespace-nowrap">
            Patient ID :{" "}
            <span className="gray-text">
              {record.patient_details.patient_uid}
            </span>
          </p>
          {/* <p>D.O.B : <span className='gray-text'>{record.patient_details.dob}</span></p> */}
          <p>
            Age / Gender :{" "}
            <span className="gray-text">
              {calculateAgeWithDetails(record?.patient_details?.dob).age + " " + calculateAgeWithDetails(record?.patient_details?.dob).type} /{" "}
              {record.patient_details.gender}
            </span>
          </p>
          {/* <p>Mobile : <span className='gray-text'>{record.patient_details.mobile}</span></p> */}
        </div>
      ),
    },
    {
      title: "Test count / Test name",
      render: (_, record) => (
        <div>
          <p>
            Test Count :{" "}
            <span className="gray-text">{record?.test_details?.length || 0}</span>
          </p>
          {record?.test_details?.map((test, index) => (
            <>
              {record.report_details.patient_registered_at ===
                decodedToken.current.uid ? (
                <p key={test.test}>
                  {index + 1}. {test.test}
                  {test.business_type === "B2C" ? (
                    <span className="gray-text"> ({test.business_type})</span>
                  ) : (
                    <span className="gray-text">
                      {" "}
                      ({test.business_type} | {test.lab_name})
                    </span>
                  )}
                </p>
              ) : (
                <p key={test.test}>
                  {index + 1}. {test.test}
                  {test.business_type === "B2C" ? (
                    <span className="gray-text"> ({test.business_type})</span>
                  ) : (
                    <span className="gray-text"> ({test.business_type})</span>
                  )}
                </p>
              )}
            </>
          ))}
        </div>
      ),
    },
    {
      title: "Sample Processing Log",
      render: (_, record) => (
        <div>
          <p>
            {record.report_details.lab_uid !==
              record.report_details.center_uid &&
              `From : ${record.report_details.center_name}`}
          </p>
          <p>Registered At: {record.report_details.lab_name}</p>
          <p>
            Registered On :{" "}
            {moment(
              record?.sample_processing_log.patient_registered_on?.split(" ")[0]
            )?.format("DD/MM/YYYY")}{" "}
            {record?.sample_processing_log.patient_registered_on?.split(" ")[1]}
          </p>
          <p>
            Sample Collected at :{" "}
            {record.sample_processing_log.sample_collected_at}
          </p>
          {/* <p>Sample Collected On : {record?.sample_collection_details?.created_at}</p>
                    <p>Report Released On : {record?.updated_at}</p> */}
        </div>
      ),
      width: "30%",
    },
    {
      title: "Report status",
      render: (_, record) => (
        <div>
          {record.report_details.report_status == "PENDING" && (
            <AwaitedBadge title={"Pending"} />
          )}
          {record.report_details.report_status == "FINAL" && (
            <SuccessBadge title={"Final"} />
          )}
          {record.report_details.report_status == "INPROGRESS" && (
            <WarnBadge title={"Interim"} />
          )}
          {!record.report_details.report_status && (
            <AwaitedBadge title={"NA"} />
          )}
          {record.report_details.report_status == "CANCELLED" && (
            <DangerBadge title={"Cancelled"} />
          )}
        </div>
      ),
    },
    {
      title: "Enter Report Value",
      // <div>
      //     <p className='text-center'>Action</p>
      //     <div className="flex justify-between gap-8 text-[#3B3B3B] text-xs mt-4">
      //         <p>Edit</p>
      //         <p>Preview</p>
      //     </div>
      // </div>,
      render: (_, record) => (
        <button
          className={`${record.report_details.report_status === "CANCELLED"
            ? "cursor-not-allowed opacity-70"
            : "cursor-pointer"
            }`}
          disabled={record.report_details.report_status == "CANCELLED"}
        >
          <img
            src={EditReport}
            alt=""
            className="w-9 h-9"
            // onClick={() => {
            //     if (record.allSampleCollected) {
            //         navigate("/valuentry", { state: record.report_uid });
            //     } else {
            //         warnNotify();
            //     }
            // }}
            onClick={() =>
              navigate("/valuentry", {
                state: record.report_details.report_uid,
              })
            }
          />
          {/* <EyeFilled className='text-2xl' /> */}
        </button>
      ),
    },
  ];

  // const getDeptApi = async () => {
  //     try {
  //         const { data } = await axiosInstance.get(GET_LAB_DEPARTMENTS, {
  //             headers: {
  //                 Authorization: `Bearer ${authToken}`
  //             },
  //         })

  //         if (data.status) {
  //             setDeptData(data.data)

  //         } else {
  //             setData([]);
  //             console.log(data)
  //         }

  //     } catch (error) {
  //         console.log(error)
  //     }
  // };

  // const getLabCenters = async () => {
  //     try {
  //         const { data } = await axiosInstance.get(GET_LAB_CENTERS, {
  //             headers: {
  //                 Authorization: `Bearer ${authToken}`
  //             },
  //         })

  //         if (data.status) {
  //             setLabCenters(data.data.map((item) => {
  //                 return {
  //                     ...item,
  //                     key: item.lab_center_uid
  //                 }
  //             }))

  //         } else {
  //             setLabCenters([]);
  //             console.log(data)
  //         }

  //     } catch (error) {
  //         console.log(error)
  //     }
  // };

  const getRecentPatients = async () => {
    setRecentIsLoading(true);
    try {
      const { data } = await axiosInstance.get(RECENT_PATIENT_REPORTSV2, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setData(
          data.data.map((item) => {
            return {
              ...item,
              key: item.report_details.report_uid,
              test_details: item?.test_details?.filter(
                (test) =>
                  !(
                    test.business_type === "B2C" &&
                    test.labuid !== decodedToken.current.uid
                  )
              ),
            };
          })
        );
      } else {
        setData([]);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setRecentIsLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      decodedToken.current = jwtDecode(authToken);
      getRecentPatients();
    }
  }, [authToken]);

  const [selectedStatus, setSelectedStatus] = useState("All");

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <div>
        <form onSubmit={handleSubmit(searchFunc)}>
          <div className="flex gap-4 items-center">
            <div className="flex-grow">
              <Label title="From" />
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex-grow">
              <Label title="To" />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full"
              />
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
              <Label title="Sample ID" />
              <Input
                type="text"
                placeholder="Enter Sample ID"
                className="focus:outline-none w-full"
                {...register("sample_uid")}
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
                    <option value="PENDING">Pending</option>
                    <option value="INPROGRESS">Interim</option>
                    <option value="FINAL">Final</option>
                    <option value="CANCELLED">Cancelled</option>
                  </Select>
                )}
              />
            </div>

            <div className="mt-4">
              <Button
                type="submit"
                title={isLoading ? "Loading..." : "Search"}
                disable={isLoading}
              />
            </div>
          </div>
        </form>

        <div className="flex-grow mt-4">
          {recentIsLoading ? (
            <Spin className="bg-white pt-32" tip="Loading" size="large">
              Loading...
            </Spin>
          ) : (
            <SearchTable
              columns={columns}
              dataSource={data}
              className="custom-table"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Report;
