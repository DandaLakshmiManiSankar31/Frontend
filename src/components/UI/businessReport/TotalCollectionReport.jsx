import {
  Card,
  Table,
  Col,
  Typography,
  Select,
  DatePicker,
  Spin,
  Tooltip,
  Grid,
} from "antd";
import moment from "moment";
import { useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../Universal/Button";
import { data, useNavigate } from "react-router-dom";
import { WalletOutlined } from "@ant-design/icons";
import { useApiRequest } from "../../../Api/GetRequest";
import { TOTAL_COLLECTION_REPORT } from "../../../config";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const formatCurrency = (value) => `₹ ${value.toLocaleString()}`;

const { RangePicker } = DatePicker;

const TotalCollectionReport = () => {
  const today = moment();
  const authToken = useSelector((state) => state.userInfo?.data || "");

  const [filter, setFilter] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const [queryParams, setQueryParams] = useState({
    from_date: today.format("YYYY-MM-DD"),
    to_date: today.format("YYYY-MM-DD"),
  });

  const {
    data: TotalCollectionReport,
    loading,
    error,
  } = useApiRequest(TOTAL_COLLECTION_REPORT, "POST", queryParams, authToken);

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

  const navigate = useNavigate();

  const columns = [
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Payment Received
        </span>
      ),
      dataIndex: "totalAmountReceived",
      key: "totalAmountReceived",
      render: (record) => (record && formatCurrency(record)) || "₹ 0",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Total Amount Due
        </span>
      ),
      dataIndex: "totalBalance",
      key: "totalBalance",
      render: (record) => (record && formatCurrency(record)) || "₹ 0",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Payment Method
        </span>
      ),
      render: (record) => (
        <>
          <Text>Cash: {(record && formatCurrency(record.cash)) || "₹ 0"}</Text>
          <br />
          <Text>
            Online: {(record && formatCurrency(record?.online)) || "₹ 0"}
          </Text>
        </>
      ),
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Discounted Amount
        </span>
      ),
      dataIndex: "totalDiscount",
      key: "totalDiscount",
      render: (record) => (record && formatCurrency(record)) || "₹ 0",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Refund Amount
        </span>
      ),
      dataIndex: "totalRefund",
      key: "totalRefund",
      render: (record) => (record && formatCurrency(record)) || "₹ 0",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Cancellation Charges
        </span>
      ),
      dataIndex: "totalCancellationCharges",
      key: "totalCancellationCharges",
      render: (text) => <> {(text && formatCurrency(text)) || "₹ 0"}</>,
    },
    {
      title: (
        <div className="flex gap-1">
          <h1 style={{ fontWeight: "normal", margin: 0, fontSize: "14px" }}>
            Cancellation Amount
          </h1>
          <Tooltip title="Cancellation Amount Represents Both Full Cancellation And Partial Cancellation Amount">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="13"
                viewBox="0 0 12 13"
                fill="none"
              >
                <path
                  d="M6.6 4.7H5.4V3.5H6.6M6.6 9.5H5.4V5.9H6.6M6 0.5C5.21207 0.5 4.43185 0.655195 3.7039 0.956723C2.97595 1.25825 2.31451 1.70021 1.75736 2.25736C0.632141 3.38258 0 4.9087 0 6.5C0 8.0913 0.632141 9.61742 1.75736 10.7426C2.31451 11.2998 2.97595 11.7417 3.7039 12.0433C4.43185 12.3448 5.21207 12.5 6 12.5C7.5913 12.5 9.11742 11.8679 10.2426 10.7426C11.3679 9.61742 12 8.0913 12 6.5C12 5.71207 11.8448 4.93185 11.5433 4.2039C11.2417 3.47595 10.7998 2.81451 10.2426 2.25736C9.68549 1.70021 9.02405 1.25825 8.2961 0.956723C7.56815 0.655195 6.78793 0.5 6 0.5Z"
                  fill="#171717"
                />
              </svg>
            </div>
          </Tooltip>
        </div>
      ),
      dataIndex: "totalCancellationAmount",
      key: "totalCancellationAmount",
      render: (record) => (record && formatCurrency(record)) || "₹ 0",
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
      title="Total Collection Report"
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
          <Button
            title={"View Detail"}
            onClick={() => navigate("/BuissnessB2CCollectionReportDetail")}
          />
        </div>
      }
    >
      {/* <Row gutter={16} align="middle"> */}
      {/* Net Payment Section */}
      {error ? (
        `Error! ${error.message}`
      ) : loading ? (
        <Spin className="bg-white pt-32" tip="Loading" size="large">
          Loading
        </Spin>
      ) : (
        <div className="flex ">
          <Col
            span={4}
            className="bg-[#EDFBFF] p-5 rounded-lg flex flex-col justify-between"
          >
            <Tooltip title={" Net Payment Collections"}>
              <p
                // level={5}
                style={{
                  marginBottom: 20,
                  fontSize: "14px",

                  whiteSpace: "nowrap", // Prevents text from wrapping
                  overflow: "hidden", // Ensures text does not overflow
                  textOverflow: "ellipsis", // Adds ellipsis if text overflows
                }}
              >
                Net Payment Collections
              </p>
            </Tooltip>

            <div>
              <Title
                level={3}
                style={{ margin: "4px 0", fontSize: getFontSize() }}
              >
                {/* <WalletOutlined style={{ marginRight: 8 }} /> */}
                {formatCurrency(TotalCollectionReport.totalNetPay)}
              </Title>
              <p className="text-[#8C8C8C] text-sm">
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
                            : "Select a date range "
                          : `Today's Report`}
                {/* {moment(queryParams.from_date).format("MMMM YYYY")} Report */}
              </p>
            </div>
          </Col>

          {/* Table Section (Now in a Single Row) */}
          <Col
            span={20}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <Table
              columns={columns}
              dataSource={[TotalCollectionReport]}
              pagination={false}
              bordered={false}
              showHeader
              components={{
                header: {
                  cell: (props) => (
                    <th
                      {...props}
                      style={{
                        backgroundColor: "#EDFBFF ", // Light Blue Background
                        color: "#000", // Black Text Color
                        fontWeight: "bold",
                        padding: "18px",
                        //   textAlign: "center",
                      }}
                    />
                  ),
                },
              }}
            />
          </Col>
          {/* </Row> */}
        </div>
      )}
    </Card>
  );
};

export default TotalCollectionReport;
