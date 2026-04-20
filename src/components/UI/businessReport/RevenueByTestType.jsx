import { Card, Table, Tooltip } from "antd";
// import { formatCurrency } from "../utils/formatters";
import { dummyReports } from "../../../data/reports";

const RevenueByTestTypeReport = () => {
  const columns = [
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>Test</span>
      ),
      dataIndex: "testName",
      key: "testName",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          No. of Tests
        </span>
      ),
      dataIndex: "testCount",
      key: "testCount",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Test Price
        </span>
      ),
      dataIndex: "testPrice",
      key: "testPrice",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>Revenue</span>
      ),
      dataIndex: "revenue",
      key: "revenue",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Discounts
        </span>
      ),
      dataIndex: "discounts",
      key: "discounts",
    },
    {
      title: (
        <span style={{ fontWeight: "normal", fontSize: "14px" }}>
          Final Revenue
        </span>
      ),
      dataIndex: "finalRevenue",
      key: "finalRevenue",
    },
  ];

  return (
    <Card title="Revenue By Test Type Report">
      <Table
        dataSource={dummyReports.revenueByTest}
        columns={columns}
        rowKey="testName"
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
    </Card>
  );
};

export default RevenueByTestTypeReport;
