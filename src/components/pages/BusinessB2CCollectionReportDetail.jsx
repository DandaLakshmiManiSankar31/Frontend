import moment from "moment";
import { CSVLink } from "react-csv";
import { jwtDecode } from "jwt-decode";
import Button from "../Universal/Button";
import { useSelector } from "react-redux";
import AntSpinner from "../Universal/AntSpinner";
import { useApiRequest } from "../../Api/GetRequest";
import { useEffect, useMemo, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Table, Tabs, Select, DatePicker } from "antd";
import { TOTAL_COLLECTION_DETAILS } from "../../config";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import B2cCancellationReport from "./B2cCancellationReport";
import {
  CaretDownOutlined,
  CaretUpOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import BuissnessB2CRefundCollection from "./BusinessB2CRefundCollection";
import CollectionDetailPdf from "../UI/businessReport/CollectionDetailPdf";

const { TabPane } = Tabs;

const { RangePicker } = DatePicker;

const BusinessB2CCollectionReportDetail = () => {
  const today = moment();
  const authToken = useSelector((state) => state.userInfo?.data || "");
  const { labDetails } = location.state || {};
  const [expandedRowsTest, setExpandedRowsTest] = useState({});
  const [typeFilter, setTypeFilter] = useState(null);
  const [filter, setFilter] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const [decodedToken, setDecodedToken] = useState({});
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [queryParams, setQueryParams] = useState({
    from_date: today.format("YYYY-MM-DD"),
    to_date: today.format("YYYY-MM-DD"),
    filter_type: null,
  });

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  const headers = [
    { label: "S.No.", key: "S_No" },
    { label: "Patient ID ", key: "Patient_ID" },
    { label: "Patient Name", key: "Patient_Name" },
    { label: "Name of The Test", key: "Test_Name" },
    { label: "Total Amount", key: "Total_Amount" },
    { label: "Discount", key: "Discount" },
    { label: "Payment Received", key: "Payment_Received" },
    { label: "Payment Due", key: "Payment_Due" },
  ];

  const {
    data: totalCollectionDetail,
    loading,
    error,
  } = useApiRequest(TOTAL_COLLECTION_DETAILS, "POST", queryParams, authToken);

  const transactions = totalCollectionDetail?.transactions;

  const handleTypeFilterChange = (value) => {
    setTypeFilter(value);
    setQueryParams((prev) => ({
      ...prev,
      filter_type: value,
    }));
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
      title: "Patient ID & Name",
      dataIndex: "patient",
      key: "patient",
      render: (_, record) => (
        <div className="flex flex-col">
          <div className="text-sm">
            Patient ID : ({record?.patient_uid || ""})
          </div>
          <div>{record?.patient_name || ""}</div>

          {/* `${record.name} (${record.patientId})`, */}
        </div>
      ),
    },
    {
      title: "Name Of The Test",
      dataIndex: "test_names",
      key: "test_names",
      render: (tests, record, rowIndex) => {
        const handleToggle = () => {
          setExpandedRowsTest((prev) => ({
            ...prev,
            [rowIndex]: !prev[rowIndex], // Toggle only the clicked row
          }));
        };

        return (
          <div>
            <ol style={{ paddingLeft: "20px", margin: 0 }}>
              {(expandedRowsTest[rowIndex] ? tests : tests.slice(0, 2)).map(
                (t, i) => (
                  <li key={i}>{t || ""}</li>
                )
              )}
            </ol>

            {tests.length > 2 && (
              <button
                onClick={handleToggle}
                style={{ marginTop: "2px" }}
                className=" p-1 text-xs "
              >
                {expandedRowsTest[rowIndex] ? (
                  <>
                    See Less <CaretUpOutlined />
                  </>
                ) : (
                  <>
                    See More <CaretDownOutlined />
                  </>
                )}
              </button>
            )}
          </div>
        );
      },
    },
    {
      title: "Total Amount",
      dataIndex: "total_amt",
      key: "total_amt",
      render: (amount) => `₹ ${amount || " 0.00"}`,
    },
    {
      title: "Discount",
      dataIndex: "discount",
      key: "discount",
      render: (discount) => `₹ ${discount || " 0.00"}`,
    },
    {
      title: "Payment Received",
      dataIndex: "payment_mode",
      key: "payment_mode",
      render: (record) => {
        return (
          <div className="">
            <div>Cash: ₹ {record?.CASH || " 0.00"}</div>
            <div>Online: ₹ {record?.ONLINE || " 0.00"}</div>
          </div>
        );
      },
    },
    {
      title: "Payment Due",
      dataIndex: "balance",
      key: "balance",
      render: (balance) => `₹ ${balance || " 0.00"}`,
    },
  ];

  const csvData = useMemo(() => {
    if (!transactions) return [];

    return transactions.map((record, index) => ({
      S_No: index + 1,
      Patient_ID: record?.patient_uid || "N/A",
      Patient_Name: record?.patient_name || "N/A",
      Test_Name: record?.test_names?.length
        ? record.test_names.filter(Boolean).join(", ") // Join test names as a comma-separated string
        : "N/A",
      Total_Amount: record?.total_amt ?? "0",
      Discount: record?.discount ?? "0",
      Payment_Received: record?.payment_mode
        ? `Cash: Rs ${record.payment_mode.CASH || "0"}, Online: Rs ${record.payment_mode.ONLINE || "0"
        }`
        : "0",
      Payment_Due: record?.balance ?? "0",
    }));
  }, [transactions]);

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

  useEffect(() => {
    if (filter !== "CUSTOM") {
      setQueryParams(getFilterDates(filter));
    }
  }, [filter]);

  const handleDateChange = (dates) => {
    if (!dates || dates.length !== 2) return;
    setDateRange(dates);
    setFilter("CUSTOM"); // Indicate manual selection
    setQueryParams({
      from_date: dates[0].format("YYYY-MM-DD"),
      to_date: dates[1].format("YYYY-MM-DD"),
    });
  };

  const handleFilterChange = (value) => {
    setFilter(value);
    setDateRange(null); // Reset manual selection
    setQueryParams(getFilterDates(value));
  };

  {
    error && error?.message;
  }

  return (
    <div style={{ padding: 20 }} className="bg-white">
      <div className="flex justify-between ">
        <h2 className="font-bold text-lg">Total Collection Report</h2>
      </div>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Collection Details" key="1">
          <div className="flex justify-end items-end m-2">
            {" "}
            <Select
              value={typeFilter}
              style={{ width: 120, height: 32, marginRight: "5px" }}
              onChange={handleTypeFilterChange}
              placeholder="Select Filter" // Placeholder when no option is selected
              allowClear // Enables the clear option
              options={[
                { value: "PENDING", label: "Payment Due" },
                { value: "DISCOUNT", label: "Discount" },
              ]}
            />

            <Select
              value={filter}
              style={{ width: 120, height: 32, marginRight: "5px" }}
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
          {error ? (
            <div className="text-center text-red-500">
              <h1>
                {error?.message ||
                  "An unexpected error occurred. Please try again later."}
              </h1>
              <button
                onClick={() => window.location.reload()} // Reload the page to refetch data
                className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <AntSpinner />
          ) : (
            <Table
              dataSource={transactions || []}
              columns={columns}
              onChange={(newPagination) =>
                setTestPreviewPagination(newPagination)
              }
              pagination={{
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
              }}
              summary={() => {
                return (
                  <>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0}></Table.Summary.Cell>
                      <Table.Summary.Cell index={1}></Table.Summary.Cell>

                      <Table.Summary.Cell index={2}>
                        <div className="flex justify-end items-end">
                          Total :
                        </div>
                      </Table.Summary.Cell>

                      <Table.Summary.Cell index={3}>
                        ₹ {totalCollectionDetail?.totalAmount ?? 0}
                      </Table.Summary.Cell>

                      <Table.Summary.Cell index={4}>
                        ₹{" "}
                        {(totalCollectionDetail?.totalDiscount ?? 0).toFixed(2)}
                      </Table.Summary.Cell>

                      <Table.Summary.Cell index={5}>
                        <div>
                          Cash: ₹ {totalCollectionDetail?.totalCash ?? 0}
                        </div>
                        <div>
                          Online: ₹ {totalCollectionDetail?.totalOnline ?? 0}
                        </div>
                      </Table.Summary.Cell>

                      <Table.Summary.Cell index={6}>
                        ₹ {totalCollectionDetail?.totalBalance ?? 0}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </>
                );
              }}
            />
          )}
          {transactions && (
            <div className="flex justify-end space-x-4 mb-5">
              <CSVLink
                data={csvData}
                headers={headers}
                filename={`${"Collection Detail"}_${moment().format(
                  "DD-MM-YYYY"
                )}.csv`}
              >
                <ButtonWithIcon
                  title=" Download CSV"
                  image={<DownloadOutlined />}
                />
              </CSVLink>

              <PDFDownloadLink
                document={
                  <CollectionDetailPdf
                    data={csvData}
                    decodedToken={decodedToken}
                    center_name={labDetails?.lab_details?.lab_name || "N/A"}
                    dateRange={`${queryParams.from_date ?? "N/A"} To ${queryParams.to_date ?? "N/A"
                      }`}
                    totalAmount={totalCollectionDetail?.totalAmount ?? "0"}
                    totalDiscount={(
                      totalCollectionDetail?.totalDiscount ?? 0
                    ).toFixed(2)}
                    totalBalance={totalCollectionDetail?.totalBalance ?? "0"}
                    totalCash={totalCollectionDetail?.totalCash ?? "0"}
                    totalOnline={totalCollectionDetail?.totalOnline ?? "0"}
                  />
                }
                fileName={`${labDetails?.lab_details?.lab_name ?? "Lab"
                  }_Collection_Detail_${moment().format("YYYY-MM-DD")}.pdf`}
              >
                {({ loading }) => (
                  <ButtonWithIcon
                    title={loading ? "Generating PDF..." : "Download PDF"}
                    image={<DownloadOutlined />}
                  />
                )}
              </PDFDownloadLink>
            </div>
          )}
        </TabPane>
        <TabPane tab="Refund Report" key="2">
          <BuissnessB2CRefundCollection />
        </TabPane>
        <TabPane tab="Cancellation Report" key="3">
          <B2cCancellationReport />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default BusinessB2CCollectionReportDetail;
