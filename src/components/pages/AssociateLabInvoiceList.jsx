import { Spin, Table } from "antd";
import { Button, Tooltip } from "antd";
import {
  InfoCircleOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeFilled,
  BellFilled,
} from "@ant-design/icons";
import { CenterToLabInvoiceListRecords } from "../../Api/GetRequest";
import PropTypes from "prop-types";
import { useState } from "react";
import moment from "moment";
import { Link } from "react-router-dom";

const AssociateLabInvoiceList = (props) => {
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  AssociateLabInvoiceList.propTypes = {
    accountDetails: PropTypes.object.isRequired,

    token: PropTypes.string.isRequired,
    statusFilter: PropTypes.any,
  };
  const [invoiceList, setInvoiceList] = useState(null);
  const [loading, setLoading] = useState(false);
  const { accountDetails, token, statusFilter } = props;

  const columns = [
    {
      title: "S.No.",
      align: "center",
      className: "text-center",
      render: (_, __, index) => {
        return (
          (testPreviewPagination?.current - 1) *
            testPreviewPagination?.pageSize +
          index +
          1
        );
      },
    },
    {
      title: "Invoice Details",
      dataIndex: "invoice_uid",
      key: "invoice_uid",
      align: "center",
      render: (_, record) => (
        <>
          <div className="text-[.9rem]">
            <h1>{record?.invoice_uid || "N/A"} </h1>
            <p>{moment(record?.invoice_date).format("DD-MM-YYYY") || "N/A"}</p>
          </div>
        </>
      ),
    },
    {
      title: "Lab Details",
      dataIndex: "labDetails",
      key: "labDetails",
      // align: "center",
      render: () => (
        <div>
          <div className="flex gap-4 items-center font-bold">
            <p>{accountDetails?.lab_details?.lab_name || "N/A"}</p>
          </div>
          <div>
            <p className="gray-text">
              UID: {accountDetails?.lab_details?.uid || "N/A"}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Due Date",
      dataIndex: "due_date",
      key: "due_date",
      align: "center",
      render: (text) => (
        <div className="text-[.9rem] text-nowrap">
          {<p>{moment(text).format("DD-MM-YYYY") || "N/A"}</p>}
        </div>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "amount",
      key: "amount",
      align: "center",
      render: (text) => `₹${text}` || "N/A",
    },
    {
      title: "Payment Methods",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (_, record) => {
        const statusMap = {
          COMPLETED: "Completed",
          PARTIAL: "Partial",
          OVERDUE: "Overdue",
          PENDING: "Pending",
        };
        const { transactions } = record;
        const statusLabel = statusMap[record?.status] || "N/A";
        return (
          <div className="flex">
            <button
              // onClick={() => handlePayNow(record)}
              className={`border-[1px] px-8  py-1 flex justify-center ${
                record.status === "COMPLETED"
                  ? "bg-[#0BB43B] text-white w-[133px]"
                  : ""
              } ${
                record?.status === "PARTIAL"
                  ? "text-white bg-[#F18E1D] w-24"
                  : ""
              } ${
                record?.status === "OVERDUE"
                  ? "text-white border-[#FF0000] w-24 "
                  : ""
              } ${
                record?.status === "PENDING"
                  ? "text-white bg-[#AF0000]  w-24"
                  : ""
              } rounded-md text-nowrap `}
              // disabled={record?.status === "COMPLETED"}
            >
              {transactions.length > 0 ? (
                <li>
                  {` ${
                    transactions[transactions.length - 1]?.mode_of_payment
                      ? transactions[
                          transactions.length - 1
                        ]?.mode_of_payment[0]
                          .charAt(0)
                          .toUpperCase() +
                        transactions[transactions.length - 1]?.mode_of_payment
                          .slice(1)
                          .toLowerCase()
                      : "N/A"
                  }`}
                </li>
              ) : (
                <li>{statusLabel}</li>
              )}
            </button>
            {statusLabel !== "Completed" && (
              <div className=" bg-[#CBF4FF] p-[0.5rem] rounded-md text-lg py-1 ml-1 flex justify-center">
                <svg
                  width="18"
                  height="21"
                  viewBox="0 0 18 21"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M10.0568 1.12297C10.0568 0.842751 9.94548 0.57401 9.74734 0.375866C9.54919 0.177722 9.28045 0.0664063 9.00023 0.0664062C8.72002 0.0664063 8.45127 0.177722 8.25313 0.375866C8.05499 0.57401 7.94367 0.842751 7.94367 1.12297V1.91539H7.35516C6.22256 1.91532 5.1325 2.34688 4.3069 3.12224C3.4813 3.89759 2.98222 4.95844 2.91126 6.08882L2.67776 9.82271C2.58872 11.2464 2.1107 12.6183 1.29578 13.789C1.12739 14.0311 1.02451 14.3125 0.99713 14.6061C0.969749 14.8997 1.0188 15.1953 1.13952 15.4643C1.26024 15.7333 1.44852 15.9664 1.68604 16.1411C1.92356 16.3158 2.20224 16.426 2.49497 16.4611L6.09468 16.8922V18.028C6.09468 18.7986 6.4008 19.5376 6.9457 20.0825C7.4906 20.6274 8.22963 20.9335 9.00023 20.9335C9.77083 20.9335 10.5099 20.6274 11.0548 20.0825C11.5997 19.5376 11.9058 18.7986 11.9058 18.028V16.8922L15.5055 16.46C15.7981 16.4249 16.0766 16.3146 16.3139 16.14C16.5513 15.9654 16.7395 15.7324 16.8602 15.4635C16.9809 15.1947 17.03 14.8993 17.0027 14.6058C16.9755 14.3124 16.8728 14.0311 16.7047 13.789C15.8897 12.6183 15.4117 11.2464 15.3227 9.82271L15.0892 6.08987C15.0185 4.95931 14.5195 3.8982 13.6939 3.12262C12.8683 2.34705 11.7781 1.91533 10.6453 1.91539H10.0568V1.12297ZM7.67953 18.028C7.67953 18.3783 7.81867 18.7142 8.06635 18.9619C8.31403 19.2095 8.64996 19.3487 9.00023 19.3487C9.3505 19.3487 9.68643 19.2095 9.93411 18.9619C10.1818 18.7142 10.3209 18.3783 10.3209 18.028V17.2356H7.67953V18.028Z"
                    fill="#06A9BB"
                  />
                </svg>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Due Payment",
      dataIndex: "due_amount",
      key: "due_amount",
      align: "center",
      className: "text-red-500",
      render: (text) => `₹${text}` || "N/A",
    },
    {
      title: (
        <div className="text-center">
          <p>Action</p>
          <div className="flex justify-between mt-4">
            <p>Details</p>
            <p>View / Print</p>
            {/* <p>Delete</p> */}
          </div>
        </div>
      ),

      render: (record) => {
        const { transactions } = record;

        // Ensure transactions is an array or default to an empty array
        const details =
          Array.isArray(transactions) && transactions.length > 0
            ? transactions.map((item, i) => (
                <li key={i + 1}>
                  {` ${i + 1}) Payment of ₹${item.amount}, through ${
                    item.mode_of_payment[0].charAt(0).toUpperCase() +
                      item.mode_of_payment.slice(1).toLowerCase() || "N/A"
                  }_transfer`}
                </li>
              ))
            : " The payment for the invoice is pending";

        return (
          <div className="flex justify-between text-base pr-5">
            <Tooltip title={details} placement="top">
              <InfoCircleOutlined className="cursor-pointer" />
            </Tooltip>
            <Link to="/invoicepreview" state={record}>
              <EyeFilled />
            </Link>
            {/* Uncomment if needed */}
            {/* <DeleteFilled className="text-red-500" /> */}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      {loading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading
          </Spin>
        </div>
      ) : (
        <Table
          dataSource={invoiceList?.paymentRecords}
          columns={columns}
          onChange={(newPagination) => setTestPreviewPagination(newPagination)}
          className="mt-5 "
        />
      )}
      <CenterToLabInvoiceListRecords
        accountDetails={accountDetails}
        token={token}
        setInvoiceListRecord={setInvoiceList}
        statusFilter={statusFilter}
        setLoading={setLoading}
      />
    </div>
  );
};

export default AssociateLabInvoiceList;
