// import { formatCurrency } from "../utils/formatters";
import moment from "moment";
import { useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../Universal/Button";
import { useNavigate } from "react-router-dom";
import { useApiRequest } from "../../../Api/GetRequest";
import { REVENUE_BY_REFERRING_DOCTOR_REPORT } from "../../../config";
import { Card, DatePicker, Select, Spin, Table, Tooltip } from "antd";
import { render } from "react-dom";

const { RangePicker } = DatePicker;
const formatCurrency = (value) => `₹ ${value.toLocaleString()}`;

const RevenueByDoctorReport = () => {
  const today = moment();
  const navigate = useNavigate();

  const [filter, setFilter] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const authToken = useSelector((state) => state.userInfo?.data || "");
  const [queryParams, setQueryParams] = useState({
    from_date: today.format("YYYY-MM-DD"),
    to_date: today.format("YYYY-MM-DD"),
  });

  const {
    data: revenueByReferringDoctor,
    loading,
    error,
  } = useApiRequest(
    REVENUE_BY_REFERRING_DOCTOR_REPORT,
    "POST",
    queryParams,
    authToken
  );

  const getFilterDates = (filter) => {
    const today = moment();

    switch (filter) {
      default:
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
    setDateRange(null);
    setQueryParams(getFilterDates(value));
  };

  const handleDateChange = (dates) => {
    if (!dates || dates.length !== 2) return;
    setDateRange(dates);
    setFilter("CUSTOM");
    setQueryParams({
      from_date: dates[0].format("YYYY-MM-DD"),
      to_date: dates[1].format("YYYY-MM-DD"),
    });
  };

  const columns = [
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Top 5 Referring Doctor
        </span>
      ),
      dataIndex: "doctor_name",
      key: "doctor_name",
      render: (text) => (
        <h1>
          Dr. {text ? text.replace(/^Dr\.?\s*/, '') : "N/A"}
        </h1>
      ),
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Number of Referrals
        </span>
      ),
      dataIndex: "total_referred",
      key: "total_referred",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Total Revenue from Referrals
        </span>
      ),
      dataIndex: "totalRevenue",
      key: "totalRevenue",
      render: (text) => formatCurrency(text),
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Discounts Applied
        </span>
      ),
      dataIndex: "totalDiscount",
      key: "totalDiscount",
      render: (text) => formatCurrency(text),
    },
    {
      title: (
        <div className="flex  gap-1">
          <span style={{ fontWeight: "normal", fontSize: "14px" }}>
            Revenue After Discount
          </span>
          <Tooltip title="Revenue After Discount = Total Revenue from Referrals - Discounts Applied">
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
      dataIndex: "afterDiscountTotalRevenue",
      key: "afterDiscountTotalRevenue",
      render: (text) => formatCurrency(text),
    },
    {
      title: (
        <div className="flex  gap-1">
          <span style={{ fontWeight: "normal", fontSize: "14px" }}>
            Average Revenue Per Referrals
          </span>

          <Tooltip title="The avg. revenue per referral = revenue after discount / no. of referrals">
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
      dataIndex: "averageRevenuePerReferral",
      key: "averageRevenuePerReferral",
      render: (text) => `₹ ${text.toFixed(2)}`,
    },
  ];

  return (
    <Card
      title="Revenue By Referring Doctor"
      extra={
        <div className="flex gap-2">
          {/* <Dropdown overlay={menu} trigger={["click"]}>
          <Button
            icon={<FilterOutlined />}
            type="secondary"
            className="border rounded-xl"
          >
            Filter <DownOutlined />
          </Button> */}
          {/* </Dropdown> */}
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
            onClick={() => navigate("/revenueByDoctorB2C")}
          />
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
        <Table
          dataSource={revenueByReferringDoctor}
          columns={columns}
          rowKey="name"
          pagination={false}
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
                    //   textAlign: "center",
                  }}
                />
              ),
            },
          }}
        />
      )}
    </Card>
  );
};

export default RevenueByDoctorReport;
