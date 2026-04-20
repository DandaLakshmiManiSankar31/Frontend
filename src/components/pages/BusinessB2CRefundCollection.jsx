import moment from "moment";
import { CSVLink } from "react-csv";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { DatePicker, Select, Table } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { useApiRequest } from "../../Api/GetRequest";
import { PDFDownloadLink } from "@react-pdf/renderer";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import { REFUND_COLLECTION_DETAILS } from "../../config";
import { CaretDownOutlined, CaretUpOutlined } from "@ant-design/icons";
import BuissnessB2CRefundCollectionPdf from "../UI/doctorInvoice/BuissnessB2CRefundCollectionpdf";

const { RangePicker } = DatePicker;

const getPaymentModeText = (paymentMode) => {
  const cash = paymentMode?.CASH || 0;
  const online = paymentMode?.ONLINE || 0;

  if (cash > 0 && online > 0) {
    return `CASH & ONLINE: ₹${cash} + ₹${online}`;
  } else if (cash > 0) {
    return `CASH: ₹${cash}`;
  } else if (online > 0) {
    return `ONLINE: ₹${online}`;
  } else {
    return "No Payment";
  }
};

const BusinessB2CRefundCollection = () => {
  const today = moment();
  const authToken = useSelector((state) => state.userInfo?.data || "");
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [filter, setFilter] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const [showAllTest, setShowAllTest] = useState({});
  const [queryParams, setQueryParams] = useState({
    from_date: today.format("YYYY-MM-DD"),
    to_date: today.format("YYYY-MM-DD"),
  });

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
      title: "Patient Details",
      dataIndex: "patient",
      key: "patient",
      render: (_, record) => (
        <div className="flex flex-col">
          <div className="text-sm">Patient ID : ({record?.patient_uid})</div>
          <div>{record?.patient_name}</div>

          {/* `${record.name} (${record.patientId})`, */}
        </div>
      ),
    },
    {
      title: "Attendant",
      dataIndex: "attendant",
      key: "attendant",
      render: (text) => <h1 className="text-nowrap">{text}</h1>,
    },
    {
      title: "Name Of The Test",
      dataIndex: "test_names",
      key: "test_names",
      render: (tests, index) => {
        const handleToggle = () => {
          setShowAllTest((prev) => ({
            ...prev,
            [index]: !prev[index], // Toggle only the clicked row
          }));
        };

        return (
          <div>
            {Array.isArray(tests) && tests.length > 0 ? (
              <>
                <ol style={{ paddingLeft: "20px", margin: 0 }}>
                  {(showAllTest[index] ? tests : tests.slice(0, 2)).map(
                    (t, i) => (
                      <li key={i}>{t}</li>
                    )
                  )}
                </ol>
                {tests.length > 2 && (
                  <button
                    onClick={handleToggle}
                    style={{ marginTop: "2px" }}
                    className="p-1 text-xs"
                  >
                    {showAllTest[index] ? (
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
              </>
            ) : (
              "N/A"
            )}
          </div>
        );
      },
    },
    {
      title: "Payment Detail",

      render: (record) => {

        return (
          <div className="text-nowrap">
            <p>Net Payable Amount : ₹ {record?.net_pay}</p>
            <p>Balance Amount : ₹ {record?.balance}</p>
            <p>Paid Amount : {getPaymentModeText(record?.payment_mode)}</p>
            <p>Home Charges : ₹ {record?.home_charges}</p>
            <p>E - locker : ₹ {record?.e_locker_fee}</p>
            <p>Total Order Value : ₹ {record?.net_pay}</p>
            <p>Discount: ₹ {record?.discount}</p>
          </div>
        );
      },
    },
    {
      title: "Refund Details",
      dataIndex: "refund_details",
      key: "refund_details",
      render: (record) => (
        <div>
          <h1>
            {" "}
            <div className="font-bold">Refund Amount :</div>{" "}
            {record?.refund_details || "0"}
          </h1>
          <h1>
            <div className="font-bold">Reason :</div>{" "}
            {record?.refund_reason || "N/A"}
          </h1>
        </div>
      ),
    },
  ];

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

  const {
    data: refundReport,
    loading,
    error,
  } = useApiRequest(REFUND_COLLECTION_DETAILS, "POST", queryParams, authToken);


  const handleExportCSV = () => {
    if (!Array.isArray(refundReport)) {
      return [];
    }

    const getPaymentModeText = (paymentMode) => {
      if (!paymentMode) return "No Payment";
      const cash = paymentMode?.CASH || 0;
      const online = paymentMode?.ONLINE || 0;

      if (cash > 0 && online > 0) return `CASH & ONLINE: ${cash} + ${online}`;
      if (cash > 0) return `CASH: ${cash}`;
      if (online > 0) return `ONLINE: ${online}`;
      return "No Payment";
    };

    return refundReport.map((item, index) => ({
      "S.No": index + 1,
      "Patient ID": item.patient_uid || "N/A",
      "Patient Name": item.patient_name || "N/A",
      Attendant: item.attendant || "N/A",
      "Test Names": Array.isArray(item.test_names)
        ? item.test_names.join(", ")
        : "N/A",
      "Net Payable Amount": item.net_pay ?? 0,
      "Balance Amount": item.balance ?? 0,
      "Paid Amount": getPaymentModeText(item.payment_mode),
      "Home Charges": item.home_charges ?? 0,
      "E-Locker": item.e_locker_fee ?? 0,
      "Total Order Value": item.net_pay ?? 0,
      Discount: item.discount ?? 0,
      "Refund Amount":
        typeof item.refund_details === "object"
          ? JSON.stringify(item.refund_details)
          : item.refund_details ?? 0,
      "Refund Reason": item.refund_reason || "N/A",
    }));
  };

  const [decodedToken, setDecodedToken] = useState({});

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  if (error) <>{error && error?.message}</>;

  return (
    <div>
      <div className="flex justify-end items-end m-2">
        {" "}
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
      ) : (
        <>
          <Table
            dataSource={refundReport || []}
            columns={columns}
            pagination={{
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
            }}
            onChange={(newPagination) =>
              setTestPreviewPagination(newPagination)
            }
            loading={loading}
          />
          {refundReport?.length > 0 && (
            <div className="flex justify-end space-x-4 mb-5 mt-1">
              <>
                <CSVLink
                  data={handleExportCSV()}
                  filename={"RefundCollectionReport.csv"}
                  headers={[
                    "S.No",
                    "Patient ID",
                    "Patient Name",
                    "Attendant",
                    "Test Names",
                    "Net Payable Amount",
                    "Balance Amount",
                    "Paid Amount",
                    "Home Charges",
                    "E-Locker",
                    "Total Order Value",
                    "Discount",
                    "Refund Amount",
                    "Refund Reason",
                  ]}
                >
                  <ButtonWithIcon
                    title=" Download CSV"
                    image={<DownloadOutlined />}
                  />
                </CSVLink>

                <PDFDownloadLink
                  document={
                    <BuissnessB2CRefundCollectionPdf
                      refundReport={refundReport}
                      decodedToken={decodedToken}
                      dateRange={`${queryParams.from_date}  -  ${queryParams.to_date}`}
                      center_name={decodedToken?.lab_name || ""}
                    />
                  }
                  fileName="Revenue_By_Doctor_Report.pdf"
                >
                  {({ loading }) => (
                    <ButtonWithIcon
                      title={loading ? "Generating PDF..." : "Download PDF"}
                      image={<DownloadOutlined />}
                    />
                  )}
                </PDFDownloadLink>
              </>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BusinessB2CRefundCollection;
