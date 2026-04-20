import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag } from "antd";
import styled from "styled-components";
import { axiosInstance } from "@config/axiosconfig";
import { LATEST_REPORTS } from "../../../config";
import { getData } from "../../../utils/local";
import { useQuery } from "@tanstack/react-query";
import { PhoneOutlined } from "@ant-design/icons";
import { DangerBadge, SuccessBadge, WarnBadge } from "../../Universal/Badges";
import moment from "moment";

const Select = styled.select`
  border-radius: 8.384px;
  border: 0.524px solid #adadad;
`;

const Button = styled.button`
  padding: 10.48px;
  border-radius: 8.384px;
  border: 0.524px solid #adadad;
`;

const getInitials = (name) => {
  // Split the name by spaces
  const nameParts = name?.split(" ");

  // Skip the first part (salutation) if it exists
  const startIndex =
    (nameParts && nameParts[0] === "Mr.") ||
    nameParts[0] === "Mrs." ||
    nameParts[0] === "Ms."
      ? 1
      : 0;

  // Extract the first letter of each word
  const initials = nameParts
    ?.slice(startIndex) // Skip the salutation if present
    ?.map((part) => part.charAt(0)) // Get the first letter of each part
    ?.join(""); // Join the letters together

  return initials ?? "";
};

const columns = [
  {
    title: "S.No.",
    render: (_, record, index) => <p>{index + 1}</p>,
  },
  {
    title: "PATIENT NAME",
    key: "name",
    render: (_, record) => {
      // const initials = getInitials(record.patient_details.patient_name);
      return (
        <>
          {
            <div className="flex gap-6">
              <div className="named-logo capitalize">
                {record?.patient_details?.first_name?.[0] || ""}
                {record?.patient_details?.last_name?.[0] || ""}
              </div>
              <div>
                <p className="font-bold">
                  {record?.patient_details?.patient_name}
                </p>
                <p>
                  <PhoneOutlined />
                  {" : "} {record?.patient_details?.mobile}
                </p>
                <div className="gray-text">
                  <span>
                    {moment(
                      record?.patient_details?.created_at?.split(" ")[0]
                    ).format("DD/MM/YYYY")}
                    {/* {moment(record.patient_details.created_at.split(' ')[0]).format("DD/MM/YYYY")} */}
                    •{" "}
                  </span>
                  <span>{record?.test?.length} Tests</span>
                </div>
              </div>
            </div>
          }
        </>
      );
    },
  },
  {
    title: "DEPARTMENT",
    key: "dept",
    render: (_, record) => <p>{record.department}</p>,
  },
  {
    title: "REFFERRED BY",
    key: "ref",
    render: (_, record) => (
      <>
        <p className="gray-text">({record?.referred_by})</p>
        <p>
          {record?.refferer_details?.doctor_name &&
            record.refferer_details.doctor_name.charAt(0).toUpperCase() +
              record.refferer_details.doctor_name.slice(1)}
        </p>
      </>
    ),
  },
  {
    title: "STATUS",
    key: "report_status",
    dataIndex: "report_status",

    render: (text) => (
      // let bg;
      // if(text === "INPROGRESS"){
      //   bg = "#FFC007"
      // }else if(text === "COMPLETED"){
      //   bg = "green"
      // }
      // else{
      //   bg = "red"
      // }
      // return (

      //   <Tag key={text} style={{ background: bg, color: "white" }}>
      //     {text.toUpperCase()}
      //   </Tag>
      // )
      <>
        {text === "INPROGRESS" && <WarnBadge title={"INPROGRESS"} />}
        {text === "FINAL" && <SuccessBadge title={"FINAL"} />}
        {text === "PENDING" && <DangerBadge title={"PENDING"} />}
      </>
    ),
  },
  // {
  //   title: '',
  //   key: 'action',
  //   render: () => (
  //     <Space size="middle">
  //       <Link className="text-xl">&gt;</Link>
  //     </Space>
  //   ),
  // },
];

const ReportOverview = () => {
  const authToken = getData("token");

  const getReports = async () => {
    try {
      const { data } = await axiosInstance.get(LATEST_REPORTS, {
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

  const { data, isLoading } = useQuery({
    queryFn: getReports,
    queryKey: ["latestReports"],
    enabled: !!authToken,
  });

  return (
    <div className="border-gray-custom mt-8 p-8">
      <div className="flex justify-between items-center">
        <div className="flex justify-between">
          <p className="title">Latest Reports</p>
        </div>
        <Link to="/report">
          <Button>View All</Button>
        </Link>

        {/* <Select name="reportFilter" id="reportFilter" className="p-2 focus:outline-none">
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="week">This Week</option>
        </Select> */}
      </div>

      <Table
        columns={columns}
        dataSource={data}
        className="mt-4 custom-table"
        pagination={{ pageSize: 5 }}
      />
    </div>
  );
};

export default ReportOverview;
