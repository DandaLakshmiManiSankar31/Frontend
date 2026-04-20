import { useState } from "react";
import { Table, Tag, Select, Tabs, Button, Pagination, Tooltip } from "antd";
import {
  EditOutlined,
  InfoCircleOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import ButtonU from "../Universal/Button";

const B2BRevenueReview = () => {
  const [selectedTab, setSelectedTab] = useState("all");
  const [isLoading, setIsLoading] = useState(false);

  // Data for the table
  const data = [
    {
      key: "1",
      invoiceId: "INV-002",
      labName: "Tech Lab",
      regDate: "12-10-2024",
      totalAmount: "₹15000",
      paymentStatus: "Completed",
      duePayment: "₹0",
    },
    {
      key: "2",
      invoiceId: "INV-003",
      labName: "Bio Lab",
      regDate: "30-09-2024",
      totalAmount: "₹15000",
      paymentStatus: "Pending",
      duePayment: "₹15000",
    },
    {
      key: "3",
      invoiceId: "INV-004",
      labName: "Med Lab",
      regDate: "03-10-2024",
      totalAmount: "₹15000",
      paymentStatus: "Partial Payment",
      duePayment: "₹1000",
    },
    {
      key: "4",
      invoiceId: "INV-005",
      labName: "Analy Lab",
      regDate: "09-10-2024",
      totalAmount: "₹15000",
      paymentStatus: "Completed",
      duePayment: "₹0",
    },
    {
      key: "5",
      invoiceId: "INV-006",
      labName: "Gen Lab",
      regDate: "02-10-2024",
      totalAmount: "₹15000",
      paymentStatus: "Completed",
      duePayment: "₹0",
    },
    {
      key: "6",
      invoiceId: "INV-007",
      labName: "Enviro Lab",
      regDate: "15-10-2024",
      totalAmount: "₹15000",
      paymentStatus: "Partial Payment",
      duePayment: "₹1000",
    },
  ];

  // Columns for the table
  const columns = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      render: (text) => <span>{text}</span>,
    },
    {
      title: "Invoice ID",
      dataIndex: "invoiceId",
      key: "invoiceId",
    },
    {
      title: "Lab Name",
      dataIndex: "labName",
      key: "labName",
    },
    {
      title: "Reg. Date",
      dataIndex: "regDate",
      key: "regDate",
    },
    {
      title: "Total Amount",
      dataIndex: "totalAmount",
      key: "totalAmount",
    },
    {
      title: "Payment Status",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (status) => {
        let color = "";
        switch (status) {
          case "Completed":
            color = "green";
            break;
          case "Pending":
            color = "red";
            break;
          case "Partial Payment":
            color = "orange";
            break;
          default:
            color = "blue";
        }
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Due Payment",
      dataIndex: "duePayment",
      key: "duePayment",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <div className="flex gap-2">
          <Tooltip title="Details">
            <Button icon={<InfoCircleOutlined />} />
          </Tooltip>
          <Tooltip title="Edit">
            <Button icon={<EditOutlined />} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button danger icon={<DeleteOutlined />} />
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 bg-white shadow rounded">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold">B2B Transactions</h1>
          <Select defaultValue="September - 2024" className="w-48">
            <Select.Option value="September - 2024">
              September - 2024
            </Select.Option>
            <Select.Option value="August - 2024">August - 2024</Select.Option>
          </Select>
        </div>
        <div>
          <ButtonU
            type="submit"
            title={"Download"}
            background="#15C2D5"
            disable={isLoading}
          />
        </div>
      </div>
      <Tabs
        defaultActiveKey="all"
        onChange={(key) => setSelectedTab(key)}
        className="mb-4"
      >
        <Tabs.TabPane tab="All Payment" key="all" />
        <Tabs.TabPane tab="Payment Completed" key="completed" />
        <Tabs.TabPane tab="Partial Payment" key="partial" />
        <Tabs.TabPane tab="Payment Pending" key="pending" />
      </Tabs>
      <Table
        columns={columns}
        dataSource={data}
        pagination={{
          pageSize: 5,
          total: data.length,
          showTotal: (total) => `Total ${total} items`,
          showSizeChanger: false,
        }}
      />
    </div>
  );
};

export default B2BRevenueReview;
