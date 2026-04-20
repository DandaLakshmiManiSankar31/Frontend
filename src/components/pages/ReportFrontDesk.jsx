import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Table, Spin } from "antd";
import Label from "../styled/Label";
import { Input, Select } from "../styled/StyledComponents";
import Button from "../Universal/Button";
import { EyeFilled } from "@ant-design/icons";
import { Link } from "react-router-dom";
import {
  FETCH_PUBLISHED_REPORTS_V2,
  imageURL,
  SEARCH_PUBLISHED_REPORTS,
} from "../../config";
import { axiosInstance } from "@config/axiosconfig";
import {
  AwaitedBadge,
  DangerBadge,
  SuccessBadge,
  WarnBadge,
} from "../Universal/Badges";
import ReportPreviewIcon from "../../assets/icons/carbon_report.svg";
import moment from "moment";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import SearchTable from "../Universal/SearchTable";
import { calculateAgeWithDetails } from "../../utils/calculateAgeWithDetails";

function getPreviousDay() {
  const today = new Date();
  const previousDay = new Date(today);
  previousDay.setDate(today.getDate() - 1);
  return previousDay.toISOString().slice(0, 10);
}

const notify = () => toast.success("Search Found!");

const errorNotify = () => toast.error("Something went wrong. Try again later!");

const warnNotify = () => toast.warn("No Patient Found!");

const ReportFrontDesk = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [fromDate, setFromDate] = useState(getPreviousDay());
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const { register, handleSubmit } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [decodedToken, setDecodedToken] = useState({});
  const [data, setData] = useState([]);
  const [logo, setLogo] = useState("");
  const [header, setHeader] = useState("");

  const columns = [
    {
      title: "S. No."
    },
    {
      title: "Patient Details",
      render: (_, record) => (
        <div>
          <p className="whitespace-nowrap">Report ID : {record.report_uid}</p>
          <p className="font-semibold">{record.patient_details.patient_name}</p>

          <p className="whitespace-nowrap">
            Patient ID: {record.patient_details.patient_uid}
          </p>
          <p>
            D.O.B : {moment(record.patient_details.dob).format("DD/MM/YYYY")}
          </p>
          <p>
            Age/Gender : {calculateAgeWithDetails(record?.patient_details?.dob).age + " " + calculateAgeWithDetails(record?.patient_details?.dob).type} /
            {record.patient_details.gender}
          </p>

          <p>Mobile : {record.patient_details.mobile}</p>
        </div>
      ),
    },
    {
      title: "Test count / Test name",
      render: (_, record) => (
        <>
          <p>Test count : {record?.test_details?.length}</p>
          {record?.test_details?.map((item, index) => (
            <p key={String(item.test_uid) + String(index)}>
              {index + 1}. {item.test}{" "}
              <span className="gray-text">
                {/* {item.business_type === "B2C" && "(B2C)"} */}
                {item.business_type === "B2B" && `(B2B | ${item.lab_name})`}
                {item.business_type === "outlab" && "(Outlab)"}
              </span>
            </p>
          ))}
        </>
      ),
      width: 270,
    },

    // {
    //   title: "B2B status",
    //   render: (_, record) => (
    //     <>
    //       {record.b2b_status == "PENDING" && <AwaitedBadge title={"Pending"} />}
    //       {record.b2b_status == "FINAL" && <SuccessBadge title={"Final"} />}
    //       {record.b2b_status == "INPROGRESS" && (
    //         <WarnBadge title={"Inprogress"} />
    //       )}
    //       {!record.b2b_status && <AwaitedBadge title={"NA"} />}
    //     </>
    //   ),
    // },

    {
      title: "Sample Processing Log",
      render: (_, record) => (
        <>
          <p>{record.center_name && `From : ${record.center_name}`}</p>
          <p>
            Sample Collected at :{" "}
            <span className="gray-text">
              {record.sample_processing_log.sample_collected_at}
            </span>
          </p>
          <p>
            Registered On :{" "}
            <span className="gray-text">
              {moment(
                record.sample_processing_log.patient_registered_on.split(" ")[0]
              ).format("DD/MM/YYYY")}{" "}
              {record.sample_processing_log.patient_registered_on.split(" ")[1]}
            </span>
          </p>
          <p>
            Sample Collected on :{" "}
            <span className="gray-text">
              {moment(
                record?.sample_processing_log?.sample_collected_on?.split(
                  " "
                )[0]
              ).format("DD/MM/YYYY")}{" "}
              {
                record?.sample_processing_log?.sample_collected_on?.split(
                  " "
                )[1]
              }
            </span>
          </p>

          <p>
            Report Released on :{" "}
            <span className="gray-text">
              {record?.sample_processing_log?.report_released_on ===
                "on hold" ||
                !moment(
                  record?.sample_processing_log?.report_released_on?.split(
                    " "
                  )[0],
                  "YYYY-MM-DD",
                  true
                ).isValid()
                ? "Unreleased"
                : `${moment(
                  record?.sample_processing_log?.report_released_on?.split(
                    " "
                  )[0]
                ).format("DD/MM/YYYY ")} ${record?.sample_processing_log?.report_released_on?.split(
                  " "
                )[1] || ""
                }`}
            </span>
          </p>
        </>
      ),
    },
    {
      title: "Report status",
      render: (_, record) => {
        return (
          <div>
            {record.b2c_status == "PENDING" && (
              <AwaitedBadge title={"Pending"} />
            )}
            {record.b2c_status == "FINAL" && <SuccessBadge title={"Final"} />}
            {record.b2c_status == "CANCELLED" && (
              <DangerBadge title={"Cancelled"} />
            )}
            {record.b2c_status == "INPROGRESS" && (
              <WarnBadge title={"Interim"} />
            )}
            {!record.b2c_status && <AwaitedBadge title={"NA"} />}
          </div>
        );
      },
    },
    {
      title: "Report Preview",
      render: (_, record) => {
        return (
          record.test_details ? <Link
            to={"/newreport"}
            state={{
              report_uid: record?.report_uid,

              patient_uid: record?.patient_details?.patient_uid,
              patient_name: record?.patient_details?.patient_name,
              sample_processing_log: record?.sample_processing_log,
              report_status: record?.b2c_status,
            }}
          >
            <img src={ReportPreviewIcon} alt="" />
          </Link> : <img src={ReportPreviewIcon} alt="" className="opacity-35 cursor-not-allowed" />
        );
      },
    },
    {
      title: "Bill Preview",
      render: (_, record) => (
        // record.center_name ? <EyeFilled className="text-lg text-slate-400 cursor-not-allowed" /> :
         <Link
          to={"/billpreview"}
          state={{
            report_uid: record.report_uid,
            patient_uid: record.patient_details.patient_uid,
            patient_name: record.patient_details.patient_name,
            authToken,
            lab_uid: decodedToken?.uid,
            logo,
            lab_header: header,
          }}
        >
          <EyeFilled className="text-lg" />
        </Link>
      ),
    },
  ];

  const fetchPublishedData = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(FETCH_PUBLISHED_REPORTS_V2, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setData(
          data.data.map((item, index) => {
            return {
              ...item,
              key: index,
            };
          })
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (postData) => {
    const updatedPostData = {
      ...postData,
      status: postData.status ? postData.status : "All",
      mobile: postData.mobile ? postData.mobile : null,
      from: fromDate,
      to: toDate,
      patient_uid: postData.patient_uid === "" ? "null" : postData.patient_uid,
    };
    setIsLoading(true);

    const formData = new FormData();

    for (const key in updatedPostData) {
      formData.append(key, updatedPostData[key]);
    }

    try {
      const { data } = await axiosInstance.post(
        SEARCH_PUBLISHED_REPORTS,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        notify();
        setData(
          data.data.map((item, index) => {
            return {
              ...item,
              key: index,
            };
          }).reverse()
        );
      } else {
        setData(data.data);
        warnNotify();
      }
    } catch (error) {
      errorNotify();
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      const decodedToken = jwtDecode(authToken);
      setDecodedToken(decodedToken);
      setLogo(`${imageURL}${decodedToken?.lab_profile?.replace(/^\./, "")}`);
      setHeader(
        `${imageURL}${decodedToken?.lab_report_header?.replace(/^\./, "")}`
      );
      fetchPublishedData();
    }
  }, [authToken]);

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex gap-4 items-center">
          {/* From Date */}
          <div className="flex-grow">
            <Label title={"Date From"} />
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          {/* To Date */}
          <div className="flex-grow">
            <Label title={"Date To"} />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          {/* Patient ID */}
          <div className="flex-grow">
            <Label title={"Patient ID"} />
            <Input
              placeholder="Enter Patient ID"
              className="w-full"
              {...register("patient_uid")}
            />
          </div>

          {/* Patient Mobile */}
          <div className="flex-grow">
            <Label title={"Patient Mobile"} />
            <Input
              placeholder="Enter Patient Mobile"
              type="number"
              className="w-full"
              {...register("mobile")}
            />
          </div>

          {/* Status */}
          <div className="flex-grow">
            <Label title={"Status"} />
            <Select reg={{ ...register("status") }}>
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Inprogress">Inprogress</option>
              <option value="Cancelled">Cancelled</option>
              <option value="FINAL">Completed</option>
            </Select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-4 flex justify-end">
          <Button type="submit" title={isLoading ? "Loading..." : "Search"} />
        </div>
      </form>

      {/* Table */}
      <div className="mt-6">
        {isLoading ? (
          <Spin tip="Loading..." size="large" className="flex justify-center">
            Loading...
          </Spin>
        ) : (
          <SearchTable columns={columns} dataSource={data} />
        )}
      </div>
    </div>
  );
};

export default ReportFrontDesk;
