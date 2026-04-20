import { useCallback, useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
// import { AssociatedLabAccountDetailsData } from "../../data/stats";
import Stats from "../UI/dashboard/Stats";
import StatCardForWallet from "../UI/associatedlab/StatCardForWallet";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import { Select, Modal, Table, Tabs, Spin } from "antd";
import Patient from "../../assets/homepage/patient.svg";
import Report from "../../assets/homepage/report.svg";
import TestDone from "../../assets/homepage/test-done.svg";
import TestLeft from "../../assets/homepage/test-left.svg";
import FaviconColor from "../../assets/img/Favicon-color.png";

import Label from "../styled/Label";
import {
  Input,
  TextArea,
  Select as SelectFromStyled,
  // Select,
} from "../styled/StyledComponents";
import Button from "../Universal/Button";
import {axiosInstance} from '@config/axiosconfig'
import {
  CREATE_B2B_INVOICE,
  FILTER_ASSOCIATED_LAB_ACCOUNT_DETAILS,
  GET_ASSOCIATED_LAB_ACCOUNT_DETAIL,
  imageURL,
} from "../../config";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
// import patientData from "../../data/patientData";
import moment from "moment";
import { toast } from "react-toastify";
import CreateInvoiveModal from "../UI/associatedlab/CreateInvoiceModal";
import AssociateLabInvoiceList from "./AssociateLabInvoiceList";
import { IncommingInvoiceDetail } from "../../Api/GetRequest";

const AssociatedLabAccountDetails = () => {
  const [addNewInvoiceIsOpen, setAddNewInvoiceIsOpen] = useState(false);
  const [addNewPaymentIsOpen, setAddNewPaymentIsOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [totalMRP, setTotalMRP] = useState("");
  const [selectTotalDiscount, setSelectTotalDiscount] = useState("");
  const [totalFinalMRP, setTotalFinalMRP] = useState("");
  const [kpiData, setKpiData] = useState([]);
  const [newPatientData, setNewPatientData] = useState([]);
  const [dateFilter, setDateFilter] = useState("TODAY");
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [invoicePost, setInvoicePost] = useState({
    center_uid: "",
    amount: "",
    due_date: "",
    invoice_date: moment().format("YYYY-MM-DD"),
    considered_report_id: [],
  });
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [associatedLabAccountDetail, setAssociatedLabAccountDetail] =
    useState();
  const [dueDate, setDueDate] = useState("");
  const [totalAmount, setTotalAmount] = useState(totalFinalMRP);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeKey, setActiveKey] = useState("1");
  const [invoiceDetail, setInvoiceDetail] = useState(null);

  const handleOpenModal = () => setIsModalVisible(true);
  const handleCloseModal = () => setIsModalVisible(false);

  const location = useLocation();

  const { accountDetails } = location.state || {};
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const getAssociatedLabDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(GET_ASSOCIATED_LAB_ACCOUNT_DETAIL, {
        params: {
          in_theranize: accountDetails?.in_theranize,
          center_uid: accountDetails?.lab_details?.uid,
        },
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data?.status) {
        setAssociatedLabAccountDetail(data.data);
        if (data.data.new_patient_data) {
          setNewPatientData(data.data.new_patient_data);
        }
        if (data.data.kpi_data) {
          setKpiData(data.data.kpi_data);
        }
        // setSelectedRows(data.data.new_patient_data.map((item, index)=>23));
      }
    } catch (error) {
      console.error("Error fetching associated lab details:", error);
      toast.warn(error.message);
    }
    setIsLoading(false);
  }, [accountDetails, authToken]);

  const filterAssociatedLabDetails = useCallback(async () => {
    setIsLoading(true);
    let dateFrom, dateTo;

    switch (dateFilter) {
      case "ALL":
      default:
        if (associatedLabAccountDetail.new_patient_data) {
          setNewPatientData(associatedLabAccountDetail.new_patient_data);
        }
        break;

      case "TODAY":
        dateFrom = moment().format("YYYY-MM-DD");
        dateTo = moment().format("YYYY-MM-DD");
        break;
      case "7_DAYS":
        dateFrom = moment().subtract(7, "days").format("YYYY-MM-DD");
        dateTo = moment().format("YYYY-MM-DD");
        break;
      case "15_DAYS":
        dateFrom = moment().subtract(15, "days").format("YYYY-MM-DD");
        dateTo = moment().format("YYYY-MM-DD");
        break;
      case "30_DAYS":
        dateFrom = moment().subtract(30, "days").format("YYYY-MM-DD");
        dateTo = moment().format("YYYY-MM-DD");
        break;
    }

    try {
      const { data } = await axiosInstance.get(FILTER_ASSOCIATED_LAB_ACCOUNT_DETAILS, {
        params: {
          in_theranize: accountDetails?.in_theranize,
          center_uid: accountDetails?.lab_details?.uid,
          from: dateFrom,
          to: dateTo,
        },
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (data?.status) {
        setNewPatientData(data.data.new_patient_data || []);
      }
    } catch (error) {
      console.error("Error filtering associated lab details:", error);
    }
    setIsLoading(false);
  }, [dateFilter]);

  // console.log(selectedRows)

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
      title: "Patient ID & Name",
      key: "patient_details",
      render: (text, record) => (
        <div>
          <div className="gray-text">
            {record?.patient_uid ? `(${record.patient_uid})` : "N/A"}
          </div>
          <div>{record?.patient_details?.patient_name || "N/A"}</div>
        </div>
      ),
    },
    {
      title: "Reg. Date",
      key: "patient_details",
      render: (text, record) => (
        <div className="text-sm text-nowrap">
          {record?.patient_details?.created_at
            ? moment(record.patient_details.created_at).format("DD-MM-YYYY")
            : "N/A"}
        </div>
      ),
    },
    {
      title: "Ref. Doctor",
      dataIndex: "reffered_doc",
      key: "reffered_doc",
      render: (text) => text || "N/A",
    },
    {
      title: "Name Of the Test",
      render: (_, record) => (
        <div className="">
          {record?.test_details?.length > 0 ? (
            <ol>
              {record.test_details.map((test, index) => (
                <li className="text-nowrap" key={index}>
                  {test || "N/A"}
                </li>
              ))}
            </ol>
          ) : (
            <p>No tests available</p>
          )}
        </div>
      ),
    },
    {
      title: "MRP",
      dataIndex: "total_test_price",
      key: "total_test_price",
      render: (text) => (text !== undefined ? `₹${text}` : "N/A"),
    },
    {
      title: "Discount",
      dataIndex: "total_discount",
      key: "total_discount",
      render: (text) => (text !== undefined ? `₹${text}` : "N/A"),
    },
    {
      title: "Final MRP",
      dataIndex: "total_final_price",
      key: "total_final_price",
      render: (text) => (text !== undefined ? `₹${text}` : "N/A"),
    },
  ];

  // const totalAllMRP = newPatientData.reduce(
  //   (sum, row) => sum + row.total_test_price,
  //   0
  // );
  // const totalAllDiscount = newPatientData.reduce(
  //   (sum, row) => sum + row.total_discount,
  //   0
  // );
  // const totalAllFinalMRP = newPatientData.reduce(
  //   (sum, row) => sum + row.total_final_price,
  //   0
  // );

  const processedPatientData = newPatientData.map((row, index) => ({
    ...row,
    key: index,
  }));

  const sortedData = processedPatientData.sort((a, b) => {
    if (a.is_considered === b.is_considered) {
      return 0;
    }
    return a.is_considered ? 1 : -1;
  });

  const handleRowSelection = (selectedRowKeys, selectedRows) => {
    setSelectedRows(selectedRows);
    updateTotals(selectedRows);
  };

  const updateTotals = (rows) => {
    const totalMRP = rows.reduce(
      (sum, row) => sum + (row.total_test_price || 0),
      0
    );
    const totalDiscount = rows.reduce(
      (sum, row) => sum + (row.total_discount || 0),
      0
    );
    const totalFinalMRP = rows.reduce(
      (sum, row) => sum + (row.total_final_price || 0),
      0
    );
    setInvoicePost((prevState) => {
      const currentIds = prevState.considered_report_id;
      const newIds = rows.map((row) => row.report_id);
      const updatedIds = currentIds
        .filter((id) => newIds.includes(id))
        .concat(newIds.filter((id) => !currentIds.includes(id)));

      return {
        ...prevState,
        considered_report_id: updatedIds,
      };
    });

    setDueDate(moment().format("YYYY-MM-DD"));
    setTotalMRP(totalMRP);
    setTotalAmount(totalFinalMRP);
    setSelectTotalDiscount(totalDiscount);
    setTotalFinalMRP(totalFinalMRP);
  };

  // console.log(selectedRows);

  const rowSelection = {
    selectedRowKeys: selectedRows.map((row) => row.key),
    onChange: handleRowSelection,
  };

  const AssociatedLabAccountDetailsData = [
    {
      name: "total_patient",
      image: Patient,
      title: "Total Patient",
      desc: "Patients",
      count: kpiData?.patient_count || 0,
    },
    {
      name: "total_report",
      image: TestLeft,
      title: "Total Report",
      desc: "Reports",
      count: kpiData?.report_count || 0,
    },
    {
      name: "total_test_count",
      image: TestDone,
      title: "Total Test Count",
      desc: "Reports",
      count: kpiData?.test_count || 0,
    },
    {
      name: "total_pending_reports",
      image: Report,
      title: "Total Pending Report",
      desc: "Reports",
      count: kpiData?.pending_report_count || 0,
    },
  ];

  const items = [
    {
      key: "1",
      label: "Patient-Directed Invoice",
      children: isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading
          </Spin>
        </div>
      ) : (
        <div>
          <Table
            columns={columns}
            dataSource={sortedData}
            pagination={testPreviewPagination}
            onChange={(newPagination) =>
              setTestPreviewPagination(newPagination)
            }
            rowSelection={{
              onChange: handleRowSelection,
              getCheckboxProps: (record) => ({
                disabled: record.is_considered === true,
              }),
              selectedRowKeys: selectedRows.map((row) => row.key),
            }}
            className="mt-4"
            loading={isLoading}
            summary={(pageData) => {
              let totalSAP = 0;
              let totalDiscount = 0;
              let totalFinalAmount = 0;
              pageData.forEach(
                ({ total_test_price, total_discount, total_final_price }) => {
                  totalSAP += total_test_price;
                  totalDiscount += total_discount;
                  totalFinalAmount += total_final_price;
                }
              );

              return (
                <>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}></Table.Summary.Cell>
                    <Table.Summary.Cell index={1}></Table.Summary.Cell>
                    <Table.Summary.Cell index={2}></Table.Summary.Cell>
                    <Table.Summary.Cell index={3}></Table.Summary.Cell>

                    <Table.Summary.Cell index={4}></Table.Summary.Cell>
                    <Table.Summary.Cell index={5}>Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={6}>
                      {totalSAP}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={7}>
                      {totalDiscount}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={8}>
                      {totalFinalAmount}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0}></Table.Summary.Cell>
                    <Table.Summary.Cell index={1}></Table.Summary.Cell>
                    <Table.Summary.Cell index={2}></Table.Summary.Cell>
                    <Table.Summary.Cell index={3}></Table.Summary.Cell>

                    <Table.Summary.Cell index={4}></Table.Summary.Cell>
                    <Table.Summary.Cell
                      index={5}
                      style={{ fontWeight: "bold" }}
                    >
                      Selected Total Amount
                    </Table.Summary.Cell>
                    <Table.Summary.Cell
                      index={6}
                      style={{ fontWeight: "bold" }}
                    >
                      {totalMRP.toLocaleString()}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={7}>
                      {selectTotalDiscount.toLocaleString()}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={8}>
                      {totalFinalMRP.toLocaleString()}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </>
              );
            }}
            rowClassName={(record) =>
              record.is_considered && "bg-gray-100 cursor-not-allowed"
            }
            footer={() => (
              <div>
                <div className="flex flex-col bg-sla justify-end items-end ">
                  <button
                    onClick={() => setAddNewInvoiceIsOpen(true)}
                    className={
                      selectedRows.length === 0
                        ? "bg-primary/70 text-white px-6 py-2 rounded"
                        : "bg-primary text-white px-6 py-2 rounded"
                    }
                    disabled={selectedRows.length === 0}
                  >
                    Create Invoice
                  </button>
                </div>
              </div>
            )}
          />
        </div>
      ),
    },
    {
      key: "2",
      label: "Invoice List",
      children: (
        <AssociateLabInvoiceList
          accountDetails={accountDetails}
          token={authToken}
          statusFilter={statusFilter}
        />
      ),
    },
  ];

  const handleSave = () => {
    setInvoicePost((prevState) => ({
      ...prevState,
      center_uid: accountDetails?.lab_details?.uid || [],
      due_date: dueDate || [],
      amount: totalAmount || [],
    }));
    createInvoicePost();
    setAddNewInvoiceIsOpen(false);
  };

  const handleSaveAndPrint = () => {
    // console.log("Invoice saved and printed:", {
    //   // ...labCenterData,
    //   dueDate,
    //   totalAmount,
    // });
    // Add logic to trigger print here
    setAddNewInvoiceIsOpen(false);
  };

  const createInvoicePost = async () => {
    try {
      const invoiceData = {
        center_uid: accountDetails?.lab_details?.uid || [],
        amount: totalAmount,
        due_date: dueDate,
        invoice_date: moment().format("YYYY-MM-DD"),
        considered_report_id: invoicePost.considered_report_id,
      };

      const { data } = await axiosInstance.post(CREATE_B2B_INVOICE, invoiceData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        toast.success(data.message);
        setSelectedRows([]);
        rowSelection;
        getAssociatedLabDetail();
        setTotalMRP(0);
        setSelectTotalDiscount(0);
        setTotalFinalMRP(0);
        setTotalAmount(0);
        setInvoicePost({
          ...invoicePost,
          considered_report_id: [],
        });
      } else {
        toast.warn(data.message);
        console.log("Failure Response:", data);
      }
    } catch (error) {
      console.error("Error occurred:", error);
    }
  };

  useEffect(() => {
    filterAssociatedLabDetails();
  }, [dateFilter]);

  useEffect(() => {
    if (accountDetails) {
      getAssociatedLabDetail();
    }
  }, [accountDetails, getAssociatedLabDetail]);

  if (isLoading) {
    <div>
      <Spin className="bg-white pt-32" tip="Loading" size="large">
        Loading
      </Spin>
    </div>;
  }

  return (
    <div className="px-8 bg-white">
      <div className="flex gap-4 justify-between items-center">
        <div className="flex items-center justify-center space-x-2">
          <img
            src={
              `${imageURL}/${accountDetails?.lab_details?.lab_profile}` ||
              FaviconColor
            }
            className="h-5"
            alt="Logo"
          />
          <Title title={accountDetails?.lab_details?.lab_name || "No Name"} />
        </div>

        <div>
          <ButtonWithIcon
            image={
              <svg
                width="20"
                height="19"
                viewBox="0 0 18 17"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g clipPath="url(#clip0_2944_2718)">
                  <path
                    d="M12.1554 12.1915C11.5281 12.1915 11.0544 12.0164 10.7345 11.6663C10.4209 11.3097 10.264 10.8163 10.264 10.1859V8.81064C10.8662 8.81064 11.3461 8.79154 11.7037 8.75333C12.0675 8.70876 12.3373 8.62599 12.5129 8.50502C12.6948 8.37768 12.814 8.18985 12.8705 7.94154C12.9269 7.69322 12.9552 7.36214 12.9552 6.94828V5.73536H13.6985V6.94828C13.6985 7.4067 13.6546 7.79191 13.5668 8.1039C13.4852 8.41588 13.341 8.66738 13.134 8.85839C12.9332 9.04303 12.6572 9.17674 12.3059 9.25951C11.9609 9.33592 11.5281 9.37412 11.0074 9.37412V10.2146C11.0074 10.6221 11.0952 10.95 11.2709 11.1983C11.4465 11.4402 11.7445 11.5612 12.1648 11.5612C12.5537 11.5612 12.836 11.4466 13.0116 11.2174C13.1935 10.9882 13.2845 10.673 13.2845 10.2719H14.0185C14.0122 10.9022 13.8459 11.3797 13.5197 11.7045C13.1998 12.0292 12.745 12.1915 12.1554 12.1915ZM9.85001 7.64547V7.07244H14.95V7.64547H9.85001ZM9.85001 5.97412V5.39154H14.95V5.97412H9.85001Z"
                    fill="white"
                  />
                  <path
                    d="M17.5 2.125V14.875H0.5V2.125H17.5ZM1.5625 13.8125H16.4375V3.1875H1.5625V13.8125Z"
                    fill="white"
                  />
                  <path
                    d="M9 5.3125H2.625V6.375H9V5.3125ZM9 7.4375H2.625V8.5H9V7.4375ZM9 9.5625H5.8125V10.625H9V9.5625Z"
                    fill="white"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_2944_2718">
                    <rect
                      width="17"
                      height="17"
                      fill="white"
                      transform="matrix(-1 0 0 1 17.5 0)"
                    />
                  </clipPath>
                </defs>
              </svg>
            }
            title={"Invoice Summary"}
            onClick={handleOpenModal}
          />
        </div>
      </div>
      <HorizontalLine />
      <div className="flex gap-4 mt-4">
        <StatCardForWallet data={associatedLabAccountDetail?.kpi_data || {}} />
        {AssociatedLabAccountDetailsData.map((item) => (
          <Stats
            key={item.name}
            image={item.image}
            title={item.title}
            total={item.count}
            desc={item.desc}
          />
        ))}
      </div>
      {/* <div className="flex justify-between items-center mt-8"> */}
      {/* <div className="flex gap-6 items-center">
          <Title title={"Sales Invoice"} />
        </div> */}
      {/* <div className="flex justify-between items-center mb-4"> */}
      <div className="mt-8">
        <Tabs
          defaultActiveKey="1"
          items={items}
          onChange={(key) => setActiveKey(key)}
          tabBarExtraContent={
            activeKey === "1" ? (
              <Select
                defaultValue="ALL"
                style={{ width: 120 }}
                onChange={(value) => setDateFilter(value)}
                options={[
                  { value: "ALL", label: "All" },
                  { value: "TODAY", label: "Today" },
                  { value: "7_DAYS", label: "Last 7 Days" },
                  { value: "15_DAYS", label: "Last 15 Days" },
                  { value: "30_DAYS", label: "Last 30 Days" },
                ]}
              />
            ) : activeKey === "2" ? (
              <Select
                defaultValue="ALL"
                style={{ width: 120 }}
                onChange={(value) => setStatusFilter(value)}
                options={[
                  { value: "ALL", label: "All" },
                  { value: "PARTIAL", label: "Partial" },
                  { value: "OVERDUE", label: "Overdue" },
                  { value: "COMPLETED", label: "Completed" },
                  { value: "PENDING", label: "Pending" },
                ]}
              />
            ) : null
          }
        />
      </div>
      {/* </div> */}
      {/* </div> */}

      <HorizontalLine />
      <Modal
        title="Add Payment Receipt"
        centered
        open={addNewPaymentIsOpen}
        onCancel={() => setAddNewPaymentIsOpen(false)}
        width={"90%"}
        footer={null}
      >
        <HorizontalLine />
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex gap-4">
            <div className="flex-grow">
              <Label title={"Payment Date"} />
              <Input placeholder="Autofill date" type="date" />
            </div>
            <div className="flex-grow">
              <Label title={"Payment Method"} />
              <SelectFromStyled>
                <option value="cash">Cash</option>
                <option value="online">Online</option>
              </SelectFromStyled>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-grow">
              <Label title={"Remaining Amount"} />
              <Input placeholder="Autofill data" />
            </div>
            <div className="flex-grow">
              <Label title={"Total Amount"} />
              <Input placeholder="Enter the Amount" />
            </div>
          </div>
          <div>
            <Label title={"Add Note"} />
            <TextArea placeholder="Write Note" rows={5}></TextArea>
          </div>
          <div className="flex justify-end">
            <Button title={"Save"} />
          </div>
        </div>
      </Modal>
      <Modal
        title="Add New Invoice"
        centered
        open={addNewInvoiceIsOpen}
        onCancel={() => setAddNewInvoiceIsOpen(false)}
        width={"90%"}
        footer={null}
      >
        <HorizontalLine />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <Label title={"Name of the Lab Center:"} />
            <Input
              placeholder="Enter Name"
              value={accountDetails.lab_details.lab_name}
              className="!bg-slate-300 text-gray-600"
              readOnly
            />
          </div>
          <div>
            <Label title={"Due Date"} />
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <Label title={"Email"} />
            <Input
              placeholder="Enter Email"
              className="!bg-slate-300 text-gray-600"
              value={accountDetails?.lab_details.email}
              readOnly
            />
          </div>
          <div>
            <Label title={"Total Amount"} />
            <Input
              placeholder="Enter the Amount"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
            />
          </div>
          <div>
            <Label title={"Phone No."} />
            <Input
              placeholder="Enter Number"
              type="number"
              className="!bg-slate-300 text-gray-600"
              value={accountDetails.lab_details.phone}
              readOnly
            />
          </div>
        </div>
        <div className="flex gap-4 justify-end mt-4">
          {/* <ButtonWithIcon
            image={<PrinterFilled className="text-lg" />}
            title={"Save & Print"}
            onClick={handleSaveAndPrint}
          /> */}
          <Button title={"Save"} onClick={handleSave} />
        </div>
      </Modal>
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
                {invoiceDetail?.total_invoices_issued || "0"}
              </td>
              <td className="px-2 py-2 !text-center">
                {invoiceDetail?.total_amount_billed || "0"}
              </td>
              <td className="px-2 py-2 !text-center">
                {invoiceDetail?.total_amount_paid || "0"}
              </td>
              <td className="px-2 py-2 !text-center text-red-500">
                {invoiceDetail?.due_amount || "0"}
              </td>
            </tr>
          </tbody>
        </table>
      </CreateInvoiveModal>

      {accountDetails && (
        <IncommingInvoiceDetail
          token={authToken}
          center_uid={accountDetails?.lab_details?.uid}
          setInvoiceDetail={setInvoiceDetail}
          setLoading={setIsLoading}
        />
      )}
    </div>
  );
};

export default AssociatedLabAccountDetails;
