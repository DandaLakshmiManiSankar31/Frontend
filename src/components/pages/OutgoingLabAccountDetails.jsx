import { useEffect, useState } from "react";
import Stats from "../UI/dashboard/Stats";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import StarLabLogo from "../../assets/img/star-labs.png";
import OutlinedButtonWithIcon from "../Universal/OutlinedButtonWithIcon";
import InvoiceLogo from "../../assets/icons/vaadin_invoice.svg";
import { Button, Input, Modal, Radio, Spin, Table, Tooltip } from "antd";
import Patient from "../../assets/homepage/patient.svg";
import Report from "../../assets/homepage/report.svg";
import TestDone from "../../assets/homepage/test-done.svg";
import TestLeft from "../../assets/homepage/test-left.svg";
// import FaviconColor from "../../assets/img/Favicon-color.png";

import {
  InfoCircleOutlined,
  EyeFilled,
  QrcodeOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import QrCodeImage from "../../assets/img/qr-code.svg";
import { Select } from "../styled/StyledComponents";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  CenterToLabPaymentRecords,
  OutgoingInvoiceDetail,
} from "../../Api/GetRequest";
import Wallet from "../../assets/icons/wallet.svg";
import { toast } from "react-toastify";
import moment from "moment";
import PaymentGatewayAssociateLab from "../Universal/PaymentGatewayAssociateLab";
import CreateInvoiveModal from "../UI/associatedlab/CreateInvoiceModal";

// const Select = styled.select`
//     border: 0px solid black;
//     width: 100px;
//     &:focus{
//         outline: none;
//     }
// `;

const OutgoingLabAccountDetails = () => {
  const location = useLocation();
  const { accountDetail } = location.state || {};
  const authToken = useSelector((state) => state.userInfo?.data || null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [labPaymentRecord, setLabPaymentRecord] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalData, setModalData] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [sortedData, setSortedData] = useState([]);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [invoiceDetail, setInvoiceDetail] = useState(null);
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const handleOpenModal = () => setIsModalVisible(true);
  const handleCloseModal = () => setIsModalVisible(false);

  useEffect(() => {
    if (labPaymentRecord?.paymentRecords) {
      const sorted = [...labPaymentRecord.paymentRecords].sort(
        (a, b) => new Date(b.due_date) - new Date(a.due_date)
      );
      setSortedData(sorted);
    }
  }, [labPaymentRecord]);

  const handlePayNow = (record) => {
    if (record?.status === "COMPLETED") {
      toast.success("Payment already done");
    } else {
      setSelectedRecord(record);
      setModalData({
        invoice_uid: record.invoice_uid,
        center_uid: labPaymentRecord.centerDetails.uid,
        invoice_amt: record.amount,
        due_amount: record.due_amount,
        issued_due_date: record.due_date,
      });
      setIsModalOpen(true);
    }
  };

  const columns = [
    {
      title: "S.No.",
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
      dataIndex: "centerDetails",
      render: () => (
        <div className="flex gap-4 items-center font-bold">
          <p>{labPaymentRecord?.centerDetails?.lab_name || "N/A"}</p>
        </div>
      ),
    },
    {
      title: "Due Date",
      dataIndex: "due_date",
      render: (text) => (
        <div className="text-[.9rem] text-nowrap">
          {<p>{moment(text).format("DD-MM-YYYY") || "N/A"}</p>}
        </div>
      ),
    },
    {
      title: "Total Amount",
      dataIndex: "amount",
      render: (text) => `₹${text}` || "N/A",
    },
    {
      title: "Payment Methods",
      render: (_, record) => (
        <div>
          <button
            onClick={() => handlePayNow(record)}
            className={`border-[1px] px-8 w-36 py-1 flex justify-center ${
              record.status === "COMPLETED" ? "bg-[#0BB43B] text-white" : ""
            } ${
              record?.status === "PARTIAL" ? "text-white bg-[#F18E1D]" : ""
            } ${
              record?.status === "OVERDUE" ? "text-white border-[#FF0000]" : ""
            } ${
              record?.status === "PENDING" ? "text-white bg-[#AF0000]  " : ""
            } rounded-[30px] text-nowrap `}
            // disabled={record?.status === "COMPLETED"}
          >
            {record?.status
              ? record.status === "COMPLETED"
                ? "Paid"
                : "Pay Now"
              : "N/A"}
          </button>
        </div>
      ),
    },
    {
      title: "Due Payment",
      dataIndex: "due_amount",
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
            : "The payment for the invoice is pending";

        return (
          <div className="flex justify-between text-base pr-5">
            <Tooltip title={details} placement="top">
              <InfoCircleOutlined className="cursor-pointer" />
            </Tooltip>
            <Link
              to="/invoicepreview"
              state={
                record
                // labPaymentRecord ? { labDetails: labPaymentRecord } : undefined
              }
            >
              <EyeFilled />
            </Link>
            {/* Uncomment if needed */}
            {/* <DeleteFilled className="text-red-500" /> */}
          </div>
        );
      },
    },
  ];

  const OutGoingLabAccountDetails = [
    {
      name: "total_patient",
      image: Patient,
      title: "Total Patient",
      desc: "Patients",
      count: labPaymentRecord?.totalPatient || 0,
    },
    {
      name: "total_report",
      image: TestLeft,
      title: "Total Report",
      desc: "Reports",
      count: labPaymentRecord?.totalReport || 0,
    },
    {
      name: "total_test_count",
      image: TestDone,
      title: "Total Test Count",
      desc: "Reports",
      count: labPaymentRecord?.totalTestCount || 0,
    },
    {
      name: "total_pending_reports",
      image: Report,
      title: "Total Pending Report",
      desc: "Reports",
      count: labPaymentRecord?.totalPendingTest || 0,
    },
  ];

  return (
    <div className="px-8 bg-white">
      <div className="flex gap-4 items-center">
        <img src={StarLabLogo} alt="" />
        <Title title={accountDetail?.lab_name || "Lab Account Details"} />
      </div>
      <HorizontalLine />
      <div className="flex gap-4 mt-4">
        <div className="flex-grow flex justify-center items-center gap-4 shadow-md border-[1px] py-4 rounded-lg">
          <img src={Wallet} alt="Wallet Icon" />
          <div className="flex flex-col">
            <span className="gray-text">Due Amount: </span>
            <span className="text-red-600 text-2xl font-semibold">
              {
                // JSON.stringify(
                labPaymentRecord && labPaymentRecord.dueAmount >= 0
                  ? `₹ ${labPaymentRecord.dueAmount}`
                  : "N/A"
                // )
              }
            </span>

            {/* <p>
                  <span className="gray-text">Due Date: </span>
                  <span>8-10-2024</span>
                </p> */}
          </div>
        </div>
        {OutGoingLabAccountDetails.map((item) => (
          <Stats
            key={item.name}
            image={item.image}
            title={item.title || "N/A"}
            total={item.count || 0}
            desc={item.desc || "No description available"}
          />
        ))}
      </div>
      <div className="flex justify-between mt-4 items-center ">
        <div className="flex gap-4 items-center">
          <Title title={"Invoice List"} />
        </div>
        <div className="mt-4 flex space-x-2">
          <OutlinedButtonWithIcon
            image={InvoiceLogo}
            title={"Invoice Summary"}
            onClick={handleOpenModal}
          />
          <Select
            onChange={(e) => setFilter(e.target.value)}
            defaultValue="select"
          >
            <option value="ALL">ALL</option>
            <option value="PENDING">PENDING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="PARTIAL">PARTIAL</option>
            <option value="OVERDUE">OVERDUE</option>
          </Select>
        </div>
      </div>
      <HorizontalLine />
      {loading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Lab details Loading
          </Spin>
        </div>
      ) : (
        <Table
          scroll={{ x: 768 }}
          columns={columns}
          dataSource={sortedData || []}
          className="mt-4"
          loading={loading}
          pagination={testPreviewPagination}
          onChange={(newPagination) => setTestPreviewPagination(newPagination)}
        />
      )}
      <div className="flex justify-end gap-4 mt-4">
        <OutlinedButtonWithIcon
          icon={<QrcodeOutlined />}
          title={"Pay via QR Code"}
          onClick={() => setIsQrModalOpen(true)}
        />
        <ButtonWithIcon title={"Download PDF"} image={<DownloadOutlined />} />
      </div>
      <Modal
        title=""
        centered
        cancelButtonProps={{ style: { display: "none" } }}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => setIsQrModalOpen(false)}
        open={isQrModalOpen}
      >
        <div className="flex flex-col gap-4 items-center">
          <div className="bg-[#D7F6FF] p-1 rounded-full flex gap-8 mx-auto w-[334px] items-center">
            <div className="bg-primary flex flex-col justify-center items-center p-[1px] text-white rounded-[50%] w-10 h-10">
              <QrcodeOutlined className="text-lg" />
            </div>
            <p className="text-lg">Scan Via QR</p>
          </div>

          <img src={QrCodeImage} alt="" />

          <p className="font-semibold text-base">
            Kindly scan the QR for payment
          </p>
        </div>
      </Modal>
      <Modal
        title="Make Payment"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        centered
      >
        <div>
          {/* Total Amount */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontWeight: "bold", display: "block" }}>
              Total Amount
            </label>
            <Input value={`₹ ${selectedRecord?.amount || 0}`} readOnly />
          </div>
          {/* Payment Method */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontWeight: "bold", display: "block" }}>
              Payment Method
            </label>
            <Radio.Group
            // onChange={handlePaymentMethodChange}
            // value={paymentMethod}
            >
              <Radio value="razorpay">Pay Via Razor Pay</Radio>
              <Radio value="cash">Pay Via Cash</Radio>
            </Radio.Group>
          </div>
          {/* Enter Amount */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontWeight: "bold", display: "block" }}>
              Enter The Amount
            </label>
            <Input
              placeholder="Enter The Amount"
              // value={amount}
              // onChange={handleAmountChange}
            />
          </div>
          Make Payment Button
          <div className="flex justify-end items-end">
            <Button
              // type="primary"
              // onClick={handleMakePayment}
              // disabled={!paymentMethod || !amount}
              className="bg-primary text-white hover:text-black"
            >
              Make Payment
            </Button>
          </div>
        </div>
      </Modal>
      {accountDetail && (
        <CenterToLabPaymentRecords
          token={authToken}
          center_uid={accountDetail}
          setLabPaymentRecord={setLabPaymentRecord}
          filter={filter}
          setLoading={setLoading}
          paymentSuccess={paymentSuccess}
          setPaymentSuccess={setPaymentSuccess}
        />
      )}
      {accountDetail && (
        <OutgoingInvoiceDetail
          token={authToken}
          center_uid={accountDetail}
          setInvoiceDetail={setInvoiceDetail}
          setLoading={setLoading}
          paymentSuccess={paymentSuccess}
        />
      )}

      {/* <Center_To_Lab_Cash_Payment data={postData} authToken={authToken} /> */}
      <PaymentGatewayAssociateLab
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        payment_data={modalData}
        setPaymentSuccess={setPaymentSuccess}
      />
      <CreateInvoiveModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        title="Invoice Summary"
        // className="w-full"
      >
        <table className="border border-gray-300 text-left w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-2 py-2 text-nowrap text-center">
                Total Invoices Issued
              </th>
              <th className="px-2 py-2 text-nowrap text-center">
                Total Amount Billed
              </th>
              <th className="px-2 py-2 text-nowrap text-center">
                Total Amount Paid
              </th>
              <th className="px-2 py-2 text-nowrap text-center text-red-500">
                Due Payment
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-2 py-2 !text-center">
                {invoiceDetail?.total_invoices_issued}
              </td>
              <td className="px-2 py-2 !text-center">
                {invoiceDetail?.total_amount_billed}
              </td>
              <td className="px-2 py-2 !text-center">
                {invoiceDetail?.total_amount_paid}
              </td>
              <td className="px-2 py-2 !text-center text-red-500">
                {invoiceDetail?.total_invoices_issued}
              </td>
            </tr>
          </tbody>
        </table>
      </CreateInvoiveModal>
    </div>
  );
};

export default OutgoingLabAccountDetails;
