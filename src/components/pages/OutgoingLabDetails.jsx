import { useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import { Button, DatePicker, Spin, Table, Tabs } from "antd";
// import styled from "styled-components";
// import AssociatedOutGoingLabData from "../UI/associatedlab/AssociatedOutGoingLabData";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  AssociatedOutGoingLabDetails,
  AssociatedOutGoingLabPatientDetails,
} from "../../Api/GetRequest";
import { CaretDownOutlined } from "@ant-design/icons";
import { imageURL } from "../../config";
import FaviconColor from "../../assets/img/Favicon-color.png";
import moment from "moment";

// const Select = styled.select`
//   border: 1px solid black;
//   border-radius: 20px;
//   padding-left: 10px;
//   width: 130px;

//   &:focus {
//     outline: none;
//   }
// `;

const { RangePicker } = DatePicker;

const OutgoingLabDetails = () => {
  const location = useLocation();
  const { accountDetail } = location.state;
  const authToken = useSelector((state) => state.userInfo?.data || null);
  const [labDetail, setLabDetail] = useState(null);
  const [patientDetail, setPatientDetail] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [filteredPatientDetail, setFilteredPatientDetail] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [isLoading, setIsLoading] = useState(false);

  const filterDataByDate = (data, dateRange) => {
    if (!dateRange || dateRange.length < 2) return data;

    const startDate = new Date(dateRange[0]).setHours(0, 0, 0, 0);
    const endDate = new Date(dateRange[1]).setHours(23, 59, 59, 999);

    return data.filter((item) => {
      const createdAt = new Date(item.patient_details.created_at).setHours(
        0,
        0,
        0,
        0
      );

      return createdAt >= startDate && createdAt <= endDate;
    });
  };

  useEffect(() => {
    if (patientDetail) {
      const filteredData = filterDataByDate(patientDetail, dateRange);
      setFilteredPatientDetail(filteredData);
    }
  }, [patientDetail, dateRange]);

  const labDetailsTableColumn = [
    {
      title: "Lab Center ID",
      dataIndex: "uid",
      key: "uid",
      render: (text, record) => (
        <>
          <p style={{ fontSize: "0.9rem" }}>
            {record.lab_details?.uid || "N/A"}
          </p>
        </>
      ),
    },
    {
      title: "Lab Center Name",
      dataIndex: "labCenterName",
      key: "labCenterName",
      render: (text, record) => (
        <>
          <p className="font-semibold" style={{ fontSize: "0.9rem" }}>
            {record.lab_details?.lab_name || "N/A"}
          </p>
        </>
      ),
    },
    {
      title: "Address",
      dataIndex: "address",
      key: "address",
      render: (text, record) => (
        <>
          <p style={{ fontSize: "0.9rem" }}>
            {record.lab_details?.address || "N/A"}
          </p>
        </>
      ),
    },
    {
      title: "Contact Person Name",
      dataIndex: "contactPerson",
      key: "contactPerson",
      render: (text, record) => (
        <>
          <p style={{ fontSize: "0.9rem" }}>
            {record.lab_details?.contact_person_name || "N/A"}
          </p>
        </>
      ),
    },
    {
      title: "Mobile Number",
      dataIndex: "mobileNumber",
      key: "mobileNumber",
      render: (text, record) => (
        <>
          <p style={{ fontSize: "0.9rem" }}>
            {record.lab_details?.phone || "N/A"}
          </p>
        </>
      ),
    },
  ];

  const testPreviewColumns = [
    {
      title: "S.No.",
      render: (_, record, index) => (
        <>
          <p style={{ fontSize: "0.9rem" }}>{index + 1}</p>
        </>
      ),
    },
    {
      title: "Test Code",
      dataIndex: "test_uid",
      key: "test_uid",
      render: (text) => (
        <p style={{ fontSize: "0.9rem", padding: "0px" }} className=" ">
          {text || "N/A"}
        </p>
      ),
    },
    {
      title: "Test Name & Params",
      dataIndex: "test_name",
      key: "test_name",
      render: (text, record) => (
        <div style={{ fontSize: "0.9rem" }}>
          <div className="flex">
            <div className="w-1/2 mr-2">
              <li>{record.test_name}</li>
            </div>

            <div className="w-1/2  flex flex-col pl-2 gray-text">
              {record.parameter.map((para, index) => {
                const words = para.parameter;

                return <li key={index}>{words}</li>;
              })}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "test_price",
      key: "test_price",
      render: (text) => (
        <p style={{ fontSize: "0.9rem" }}>{text ? `₹${text}` : "N/A"}</p>
      ),
    },
    {
      title: "Discount",
      dataIndex: "discount",
      key: "discount",
      render: (text, record) =>
        text >= 0 ? (
          <div className="" style={{ fontSize: "0.9rem" }}>
            {text ? `₹${text}` : "N/A"}
          </div>
        ) : (
          <div className="text-red-500" style={{ fontSize: "0.9rem" }}>
            Discount Not Applied
          </div>
        ),
    },
    {
      title: "Final Price",
      dataIndex: "final_price",
      key: "final_price",
      render: (text) => (
        <p style={{ fontSize: "0.9rem" }}>{text ? `₹${text}` : "N/A"}</p>
      ),
    },
  ];

  const associatedLabPatientDetails = [
    {
      title: "S.No",
      dataIndex: "sno",
      key: "sno",
      align: "center",
      render: (value, item, index) => (
        <p className="text-xs md:text-sm whitespace-nowrap">{index + 1}</p>
      ),
    },
    {
      title: "Patient ID & Name",
      dataIndex: "patient_details",
      key: "patient_details",
      render: (text, record) => (
        <div
          style={{ wordWrap: "break-word", wordBreak: "break-word" }}
          className="text-xs md:text-sm whitespace-nowrap"
        >
          <p className="">Patient ID: ({record.patient_uid})</p>
          <p className="font-bold">{record.patient_details.patient_name}</p>
        </div>
      ),
    },
    {
      title: "Reg. Date",
      dataIndex: "patient_details",
      key: "patient_details",
      render: (text, record) => (
        <p className="text-xs md:text-sm whitespace-nowrap">
          {moment(record.patient_details.created_at).format("DD-MM-YYYY")}
        </p>
      ),
    },
    {
      title: "Ref. Doctor",
      dataIndex: "reffered_doc",
      key: "reffered_doc",
      render: (text) => <p className="text-xs md:text-sm">{text}</p>,
    },
    {
      title: "Name of the Test",
      dataIndex: "testName",
      key: "testName",
      render: (text, record) => {
        const allTests = record?.test_details || [];
        const isDropdownOpen = openDropdown === record?.patient_uid;
        return (
          <>
            <ol>
              {allTests
                .slice(0, isDropdownOpen ? allTests.length : 2)
                .map((test, index) => (
                  <li key={index} className="text-nowrap">
                    {test}{" "}
                  </li>
                ))}
            </ol>

            <ul>
              {allTests.length > 2 && (
                <Button
                  type="link"
                  onClick={() =>
                    setOpenDropdown(isDropdownOpen ? null : record.patient_uid)
                  }
                  className="text-gray-500 w-1/2 flex items-center"
                  style={{ paddingLeft: 0 }}
                >
                  <span> {isDropdownOpen ? "See Less" : "See More"}</span>
                  <CaretDownOutlined
                    className={`transition-all duration-300 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              )}
            </ul>
            {!record?.test_details?.length && (
              <div className="whitespace-nowrap">No Test Found !</div>
            )}
          </>
        );
      },
    },
    {
      title: "MRP",
      dataIndex: "total_test_price",
      key: "total_test_price",
      render: (text) => (
        <p className="text-xs md:text-sm whitespace-nowrap text-center">
          {text ? `₹${text}` : "N/A"}
        </p>
      ),
    },
    {
      title: "Discount",
      dataIndex: "total_discount",
      key: "total_discount",
      render: (text) => (
        <p className="text-xs md:text-sm whitespace-nowrap text-center">
          {text ? `₹${text}` : "N/A"}
        </p>
      ),
    },
    {
      title: "Final MRP",
      dataIndex: "total_final_price",
      key: "total_final_price",
      render: (text) => (
        <p className="text-xs md:text-sm whitespace-nowrap text-center">
          {text ? `₹${text}` : "N/A"}
        </p>
      ),
    },
  ];

  const items = [
    {
      key: "1",
      label: "Test Preview",
      children: isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading
          </Spin>
        </div>
      ) : (
        <Table
          columns={testPreviewColumns}
          dataSource={labDetail ? labDetail.test_details : []}
        />
      ),
    },
    {
      key: "2",
      label: (
        <div className="flex justify-between items-center w-full">
          <span>Associated Lab Patient Detail</span>
          {/* Render the RangePicker only for the second tab */}
        </div>
      ),
      children: isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading
          </Spin>
        </div>
      ) : (
        <div>
          <Table
            columns={associatedLabPatientDetails}
            dataSource={filteredPatientDetail || []}
          />
          <div className="flex justify-end">
            <Button title="Download PDF" />
          </div>
        </div>
      ),
    },
  ];

  if (isLoading) {
    <div>
      <Spin className="bg-white pt-32" tip="Loading" size="large">
        Loading
      </Spin>
    </div>;
  }

  return (
    <div className="px-8 bg-white">
      <div className="flex gap-4 items-center">
        <img
          src={
            `${imageURL}/${accountDetail?.lab_details?.lab_profile}` ||
            FaviconColor
          }
          className="h-10 object-contain"
          alt="Logo"
        />
        <p className="font-bold text-lg">
          {accountDetail?.lab_details?.lab_name || "No Name"}
        </p>
      </div>
      <HorizontalLine />
      <Table
        columns={labDetailsTableColumn}
        dataSource={[accountDetail]}
        className="mt-4"

        // rowKey={(record) => record.labCenterId}
      />
      <Title title={"Lab Details"} />
      <hr />
      <Tabs
        activeKey={activeTabKey}
        defaultActiveKey="1"
        items={items}
        className="mt-2"
        tabBarExtraContent={
          activeTabKey === "2" && (
            <RangePicker
              onChange={(dates) => {
                if (dates && dates.length === 2) {
                  setDateRange(dates);
                } else {
                  setDateRange(null);
                }
              }}
              className="border border-gray-400"
            />
          )
        }
        onChange={(key) => setActiveTabKey(key)}
      />
      ;
      <AssociatedOutGoingLabDetails
        token={authToken}
        accountDetail={accountDetail}
        setLabDetail={setLabDetail}
        setIsLoading={setIsLoading}
      />
      <AssociatedOutGoingLabPatientDetails
        token={authToken}
        accountDetail={accountDetail}
        setLabDetail={setPatientDetail}
        setIsLoading={setIsLoading}
      />
    </div>
  );
};

export default OutgoingLabDetails;
