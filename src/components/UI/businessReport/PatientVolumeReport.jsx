import {
  Card,
  Table,
  Row,
  Col,
  Typography,
  Dropdown,
  //   Button,
  Menu,
  Select,
  Spin,
  DatePicker,
  Tooltip,
  Grid,
} from "antd";
import {
  UsergroupAddOutlined,
  ArrowUpOutlined,
  ReloadOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";
import moment from "moment";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useApiRequest } from "../../../Api/GetRequest";
import { PATIENT_VOLUME_REPORT } from "../../../config";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

const PatientVolumeReport = () => {
  const today = moment();
  const navigate = useNavigate();
  const authToken = useSelector((state) => state.userInfo?.data || "");

  const [filter, setFilter] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const [queryParams, setQueryParams] = useState({
    from_date: today.format("YYYY-MM-DD"),
    to_date: today.format("YYYY-MM-DD"),
  });

  const {
    data: PatientVolumeReport,
    loading,
    error,
  } = useApiRequest(PATIENT_VOLUME_REPORT, "POST", queryParams, authToken);

  const getFilterDates = (filter) => {
    const today = moment();

    switch (filter) {
      default: // Set "TODAY" as the default
        return {
          from_date: today.format("YYYY-MM-DD"),
          to_date: today.format("YYYY-MM-DD"),
        };
      case "7_DAYS":
        return {
          from_date: today.clone().subtract(7, "days").format("YYYY-MM-DD"),
          to_date: today.format("YYYY-MM-DD"),
        };
      case "15_DAYS":
        return {
          from_date: today.clone().subtract(15, "days").format("YYYY-MM-DD"),
          to_date: today.format("YYYY-MM-DD"),
        };
      case "30_DAYS":
        return {
          from_date: today.clone().subtract(30, "days").format("YYYY-MM-DD"),
          to_date: today.format("YYYY-MM-DD"),
        };
    }
  };

  const handleFilterChange = (value) => {
    setFilter(value);
    setDateRange(null); // Reset manual selection
    setQueryParams(getFilterDates(value));
  };

  // Handle manual date selection
  const handleDateChange = (dates) => {
    if (!dates || dates.length !== 2) return;
    setDateRange(dates);
    setFilter("CUSTOM"); // Indicate manual selection
    setQueryParams({
      from_date: dates[0].format("YYYY-MM-DD"),
      to_date: dates[1].format("YYYY-MM-DD"),
    });
  };

  const columns = [
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Patient Served As Per Gender
        </span>
      ),
      render: (record) => (
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            gap: "20px",
          }}
        >
          <div>
            <div className="flex gap-2">
              <svg
                width="18"
                height="25"
                viewBox="0 0 7 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g id="fa-solid:male" clipPath="url(#clip0_4747_2146)">
                  <path
                    id="Vector"
                    d="M3.5 0C4.60456 0 5.5 0.895437 5.5 2C5.5 3.10456 4.60456 4 3.5 4C2.39544 4 1.5 3.10456 1.5 2C1.5 0.895437 2.39544 0 3.5 0ZM5 4.5H4.645C3.93528 4.82634 3.09531 4.84044 2.355 4.5H2C1.17156 4.5 0.5 5.17156 0.5 6V10.25C0.5 10.6642 0.835781 11 1.25 11H1.75V15.25C1.75 15.6642 2.08578 16 2.5 16H4.5C4.91422 16 5.25 15.6642 5.25 15.25V11H5.75C6.16422 11 6.5 10.6642 6.5 10.25V6C6.5 5.17156 5.82844 4.5 5 4.5Z"
                    fill="#171717"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_4747_2146">
                    <rect
                      width="6"
                      height="16"
                      fill="white"
                      transform="translate(0.5)"
                    />
                  </clipPath>
                </defs>
              </svg>{" "}
              <h1 className="text-xl">M</h1>
              {/* <ManOutlined style={{ fontSize: 20 }} /> */}
            </div>
            <h1 className="text-lg text-center">
              {record.totalPatientServedMale}
            </h1>
          </div>
          <div>
            <div className="flex gap-2">
              <svg
                width="18"
                height="25"
                viewBox="0 0 9 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g id="fa-solid:female" clipPath="url(#clip0_4747_2150)">
                  <path
                    id="Vector"
                    d="M4.50032 0C5.60488 0 6.50032 0.895437 6.50032 2C6.50032 3.10456 5.60488 4 4.50032 4C3.39575 4 2.50032 3.10456 2.50032 2C2.50032 0.895437 3.39575 0 4.50032 0ZM8.22791 11.0681L6.72791 5.06809C6.68734 4.90583 6.5937 4.76178 6.46187 4.65885C6.33003 4.55591 6.16757 4.5 6.00032 4.5H5.64532C4.9356 4.82634 4.09563 4.84044 3.35532 4.5H3.00032C2.83306 4.5 2.6706 4.55591 2.53877 4.65885C2.40693 4.76178 2.31329 4.90583 2.27272 5.06809L0.772723 11.0681C0.654535 11.5408 1.01229 12 1.50032 12H3.25032V15.25C3.25032 15.6642 3.5861 16 4.00032 16H5.00032C5.41454 16 5.75032 15.6642 5.75032 15.25V12H7.50032C7.98754 12 8.34629 11.5415 8.22791 11.0681Z"
                    fill="#171717"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_4747_2150">
                    <rect
                      width="8"
                      height="16"
                      fill="white"
                      transform="translate(0.5)"
                    />
                  </clipPath>
                </defs>
              </svg>
              {"  "}
              <h1 className="text-xl">F</h1>
              {/* <WomanOutlined style={{ fontSize: 20 }} /> */}
            </div>
            <h1 className="text-lg text-center">
              {record.totalPatientServedFemale}
            </h1>
          </div>
        </div>
      ),
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Patient Served As Per Age Group
        </span>
      ),
      render: (record) => (
        <div style={{ textAlign: "center" }}>
          <p className="text-sm">
            {"0-18 Age"}: {record?.totalPatientServedAge0To18 ?? ""}
          </p>
          <p className="text-sm">
            {"19-40 Age"}: {record?.totalPatientServedAge19To40 ?? ""}
          </p>
          <p className="text-sm">
            {"41-60 Age"}: {record?.totalPatientServedAge41To60 ?? ""}
          </p>
          <p className="text-sm">
            {"61-150 Age"}: {record?.totalPatientServedAge61To150 ?? ""}
          </p>
        </div>
      ),
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Growth / Decline In Patient Volume
        </span>
      ),
      render: (record) => {
        const difference =
          record.totalPatientServed - record.totalPatientServedPast;
        const percentageGrowth = (difference / record.totalPatientServed) * 100;

        return (
          <div style={{ textAlign: "center" }}>
            <Title level={5} style={{ margin: 0 }}>
              {percentageGrowth >= 0 ? (
                <ArrowUpOutlined style={{ color: "green", marginRight: 8 }} />
              ) : (
                <ArrowDownOutlined style={{ color: "red", marginRight: 8 }} />
              )}
              {isNaN(percentageGrowth) || percentageGrowth === undefined
                ? "0.00"
                : Math.abs(percentageGrowth).toFixed(2) || "0"}
              %
            </Title>
            <div>
              <Text type="secondary">
                <UsergroupAddOutlined style={{ marginRight: 8 }} />
                {difference} {difference > 1 ? "Patients" : "Patient"}
              </Text>
            </div>

            <p className="text-[10px] mt-1">
              Compared From{" "}
              {filter === "TODAY"
                ? `Yesterday's Report`
                : filter === "7_DAYS"
                ? `${today
                    .clone()
                    .subtract(14, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(7, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "15_DAYS"
                ? `${today
                    .clone()
                    .subtract(30, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(15, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "30_DAYS"
                ? `${today
                    .clone()
                    .subtract(60, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(30, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "CUSTOM" && dateRange
                ? `${dateRange[0]
                    ?.clone()
                    .subtract(
                      dateRange[1].diff(dateRange[0], "days") + 1,
                      "days"
                    )
                    .format("DD/MM/YYYY")} to ${dateRange[0]
                    ?.clone()
                    .subtract(1, "day")
                    .format("DD/MM/YYYY")}`
                : "Yesterday's Report"}
            </p>
          </div>
        );
      },
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Repeat Patient
        </span>
      ),
      render: (record) => {
        const repeatPercentage =
          (record?.totalRepeatPatientServed / record?.totalPatientServed) * 100;

        return (
          <div style={{ textAlign: "center" }}>
            <Title level={5} style={{ margin: 0 }}>
              <ReloadOutlined style={{ color: "#1890ff", marginRight: 8 }} />
              {isNaN(repeatPercentage) || repeatPercentage === undefined
                ? "0.00"
                : repeatPercentage.toFixed(2)}
              %
            </Title>
            <div>
              <Text type="secondary">
                <UsergroupAddOutlined style={{ marginRight: 8 }} />
                {record?.totalRepeatPatientServed}{" "}
                {record?.totalRepeatPatientServed > 0 ? "Patients" : "Patient"}
              </Text>
            </div>

            <p className="text-[10px] mt-1">
              Compared From{" "}
              {filter === "TODAY"
                ? `Yesterday's Report`
                : filter === "7_DAYS"
                ? `${today
                    .clone()
                    .subtract(14, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(7, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "15_DAYS"
                ? `${today
                    .clone()
                    .subtract(30, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(15, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "30_DAYS"
                ? `${today
                    .clone()
                    .subtract(60, "days")
                    .format("DD/MM/YYYY")} to ${today
                    .clone()
                    .subtract(30, "days")
                    .format("DD/MM/YYYY")}`
                : filter === "CUSTOM" && dateRange
                ? `${dateRange[0]
                    ?.clone()
                    .subtract(
                      dateRange[1].diff(dateRange[0], "days") + 1,
                      "days"
                    )
                    .format("DD/MM/YYYY")} to ${dateRange[0]
                    ?.clone()
                    .subtract(1, "day")
                    .format("DD/MM/YYYY")}`
                : "Yesterday's Report"}
            </p>
          </div>
        );
      },
    },
  ];

  const screens = useBreakpoint();

  const getFontSize = () => {
    if (screens.xs) return 18; // Extra small screens
    if (screens.sm) return 24; // Small screens
    if (screens.md) return 24; // Medium screens
    if (screens.lg) return 28; // Large screens
    return 30; // Default for larger screens
  };

  return (
    <Card
      title="Patient Volume Report"
      extra={
        <div className="flex gap-2">
          <Select
            value={filter}
            style={{ width: 120, height: 45 }}
            onChange={handleFilterChange}
            options={[
              { value: "TODAY", label: "Today" },
              { value: "7_DAYS", label: "Last 7 Days" },
              { value: "15_DAYS", label: "Last 15 Days" },
              { value: "30_DAYS", label: "Last 30 Days" },
              { value: "CUSTOM", label: "Custom" },
            ]}
          />
          {filter === "CUSTOM" && (
            <RangePicker
              value={dateRange}
              onChange={handleDateChange}
              disabled={filter !== "CUSTOM"}
              format="YYYY-MM-DD"
            />
          )}
        </div>
      }
    >
      {error ? (
        `Error! ${error.message}`
      ) : loading ? (
        <Spin className="bg-white pt-32" tip="Loading" size="large">
          Loading
        </Spin>
      ) : (
        <div className="flex">
          {/* Total Patients Section */}
          <Col
            span={4}
            className="bg-[#EDFBFF] p-5 rounded-lg flex flex-col justify-between"
          >
            <Tooltip title={"Total Patient Served"}>
              <p
                // level={5}
                style={{
                  marginBottom: 0,
                  fontSize: "14px",

                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Total Patient Served
              </p>
            </Tooltip>
            <div>
              <Title
                level={2}
                style={{ margin: "45px 0 0 0 ", fontSize: getFontSize() }}
              >
                <UsergroupAddOutlined style={{ marginRight: 8 }} />
                {PatientVolumeReport?.totalPatientServed}
              </Title>
              <p
                style={{
                  fontSize: "14px ",
                }}
                className="text-[#8C8C8C]"
              >
                {filter === "TODAY"
                  ? `Today's Report`
                  : filter === "7_DAYS"
                  ? `${today
                      .clone()
                      .subtract(7, "days")
                      .format("DD/MM/YYYY")} to Today Report`
                  : filter === "15_DAYS"
                  ? `${today
                      .clone()
                      .subtract(15, "days")
                      .format("DD/MM/YYYY")} to Today Report`
                  : filter === "30_DAYS"
                  ? `${today
                      .clone()
                      .subtract(30, "days")
                      .format("DD/MM/YYYY")} to Today Report`
                  : filter === "CUSTOM"
                  ? dateRange?.length === 2
                    ? `${moment(queryParams.from_date).format(
                        "DD/MM/YYYY"
                      )} to ${moment(queryParams.to_date).format("DD/MM/YYYY")}`
                    : "Select a date range"
                  : `Today's Report`}

                {/* {moment(queryParams.from_date).format("MMMM YYYY")} Report */}
              </p>
            </div>
          </Col>

          {/* Table Section */}
          <Col span={20}>
            <Table
              dataSource={[PatientVolumeReport]}
              columns={columns}
              pagination={false}
              bordered={false}
              showHeader
              components={{
                header: {
                  cell: (props) => (
                    <th
                      {...props}
                      style={{
                        backgroundColor: "#EDFBFF", // Light Blue Background
                        color: "#000", // Black Text Color
                        fontWeight: "bold",
                        padding: "18px",
                      }}
                    />
                  ),
                },
              }}
            />
          </Col>
        </div>
      )}
    </Card>
  );
};

export default PatientVolumeReport;
