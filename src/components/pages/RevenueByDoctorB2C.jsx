import React, { useEffect, useMemo, useState } from "react";
import { Table, Button, Dropdown, Menu, DatePicker } from "antd";
import { DownOutlined, DownloadOutlined } from "@ant-design/icons";
import { PDFDownloadLink } from "@react-pdf/renderer";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import RevenueByDoctorPdf from "../UI/doctorInvoice/RevenueByDoctorPdf";
import { useSelector } from "react-redux";
import moment from "moment";
import { useApiRequest } from "../../Api/GetRequest";
import { REVENUE_BY_REFERRING_DOCTOR_REPORT_COLLECTION_DETAIL } from "../../config";
import { jwtDecode } from "jwt-decode";
import { CSVLink } from "react-csv";

const RevenueByDoctorB2C = () => {
  const { RangePicker } = DatePicker;
  const authToken = useSelector((state) => state.userInfo?.data || "");
  const [selectedValue, setSelectedValue] = useState("Today");
  const [dateRange, setDateRange] = useState(null);
  const [queryParams, setQueryParams] = useState({
    from_date: "",
    to_date: "",
    doctor_uid: "",
  });

  useEffect(() => {
    setQueryParams(getFilterDates("Today"));
  }, []);

  const getFilterDates = (filter) => {
    const today = moment();
    let fromDate = "";

    switch (filter) {
      case "Today":
        setDateRange(null);
        fromDate = moment().subtract(0, "days").format("YYYY-MM-DD");
        break;
      case "Last 7 Days":
        setDateRange(null);
        fromDate = moment().subtract(7, "days").format("YYYY-MM-DD");
        break;
      case "Last 15 Days":
        setDateRange(null);
        fromDate = moment().subtract(15, "days").format("YYYY-MM-DD");
        break;
      case "Last 30 Days":
        setDateRange(null);
        fromDate = moment().subtract(30, "days").format("YYYY-MM-DD");
        break;
      default:
        setDateRange(null);
        fromDate = moment().format("YYYY-MM-DD");
        break;
    }

    return {
      from_date: fromDate,
      to_date: today.format("YYYY-MM-DD"),
      doctor_uid: "ALL",
    };
  };

  const { data: apidata, loading } = useApiRequest(
    REVENUE_BY_REFERRING_DOCTOR_REPORT_COLLECTION_DETAIL,
    "POST",
    queryParams,
    authToken
  );

  const handleMenuClick = (e) => {
    setSelectedValue(e.key);
    setQueryParams(getFilterDates(e.key));
  };

  const menu = (
    <Menu onClick={handleMenuClick} selectedKeys={[selectedValue]}>
      <Menu.Item key="Today">Today</Menu.Item>
      <Menu.Item key="Last 7 Days">Last 7 Days</Menu.Item>
      <Menu.Item key="Last 15 Days">Last 15 Days</Menu.Item>
      <Menu.Item key="Last 30 Days">Last 30 Days</Menu.Item>
      <Menu.Item key="CUSTOM">CUSTOM</Menu.Item>
    </Menu>
  );

  const columns = [
    { title: "S.No", dataIndex: "key", key: "key" },
    {
      title: "Patient ID & Name",
      key: "patient",
      render: (_, record) => (
        <div>
          <span className=" text-sm">{record.patient_uid}</span>
          <br />
          <span className=" text-sm">{record.patient_name}</span>
        </div>
      ),
    },
    { title: "Reg. Date", dataIndex: "regDate", key: "regDate" },
    { title: "Ref. Doctor", dataIndex: "refDoctor", key: "refDoctor" },
    {
      title: "Name Of The Test",
      key: "tests",
      render: (_, record) => (
        <div>
          {record.test_names.map((test, index) => (
            <div key={index}>
              {index + 1}. {test}
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "MRP",
      key: "totalMrp",
      render: (_, record) => <span className="block">₹{record.total_amt}</span>,
    },
    {
      title: "Discount",
      key: "discount",
      render: (_, record) => <span className="block">₹{record.discount}</span>,
    },
    {
      title: "Total",
      key: "finalMrp",
      render: (_, record) => <span className="block">₹{record.finalMrp}</span>,
    },
  ];

  const [decodedToken, setDecodedToken] = useState({});
  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  const memoizedDataSource = useMemo(() => {
    return apidata?.transactions?.length > 0
      ? apidata.transactions.map((item, index) => ({
          key: index + 1,
          patient_name: item.patient_name,
          patient_uid: item.patient_uid,
          regDate: item.registration_date,
          refDoctor: "Dr. " + item.doctor_name,
          test_names: item.test_names || [],
          total_amt: item.net_pay,
          discount: item.discount,
          finalMrp: item.total_amt,
        }))
      : [];
  }, [apidata]);

  const headers = [
    { label: "S.No", key: "key" },
    { label: "Patient ID", key: "patient_uid" },
    { label: "Patient Name", key: "patient_name" },
    { label: "Reg. Date", key: "regDate" },
    { label: "Ref. Doctor", key: "refDoctor" },
    { label: "Tests", key: "test_names" },
    { label: "MRP", key: "total_amt" },
    { label: "Discount", key: "discount" },
    { label: "Total", key: "finalMrp" },
  ];

  const formattedCSVData = memoizedDataSource.map((item) => ({
    key: item.key,
    patient_uid: item.patient_uid,
    patient_name: item.patient_name,
    regDate: moment(item.regDate).format("YYYY-MM-DD"),
    refDoctor: item.refDoctor,
    test_names: item.test_names.join(", "),
    total_amt: `₹${item.total_amt}`,
    discount: `₹${item.discount}`,
    finalMrp: `₹${item.finalMrp}`,
  }));

  return (
    <div className="px-8 bg-white">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          Revenue By Referring Doctor Report
        </h2>
        <div className="flex items-center gap-2">
          {selectedValue == "CUSTOM" && (
            <RangePicker
              value={dateRange}
              onChange={(data) => {
                if (data) {
                  const fromDate = data[0].format("YYYY-MM-DD");
                  const toDate = data[1].format("YYYY-MM-DD");

                  setDateRange(data);
                  setQueryParams({
                    from_date: fromDate,
                    to_date: toDate,
                    doctor_uid: "ALL",
                  });
                }
              }}
              format="YYYY-MM-DD"
              disabledDate={(current) =>
                current && current > moment().endOf("day")
              }
            />
          )}
          <Dropdown overlay={menu} trigger={["click"]}>
            <Button>
              {selectedValue} <DownOutlined />
            </Button>
          </Dropdown>
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={apidata?.transactions?.length > 0 ? memoizedDataSource : []}
        loading={loading}
        pagination={{ pageSize: 5 }}
        summary={() => {
          return (
            <>
              {apidata?.transactions?.length > 0 && (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={5}>
                    <div className="flex justify-end items-end font-bold">
                      Total :
                    </div>
                  </Table.Summary.Cell>

                  <Table.Summary.Cell>
                    ₹{parseInt(apidata?.totalNetPay).toFixed(2)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell>
                    ₹{parseInt(apidata?.totalDiscount).toFixed(2)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell>
                    ₹{parseInt(apidata?.totalAmount).toFixed(2)}
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            </>
          );
        }}
      />
      <div className="flex justify-end space-x-4 mb-5">
        {apidata?.transactions?.length > 0 && (
          <>
            <PDFDownloadLink
              document={
                <RevenueByDoctorPdf
                  data={apidata?.transactions || []}
                  decodedToken={decodedToken}
                  dateRange={`${queryParams.from_date ?? "N/A"} To ${
                    queryParams.to_date ?? "N/A"
                  }`}
                  center_name={decodedToken?.lab_name}
                  totalSAP={5000}
                  totalFinalAmount={4000}
                  totalDiscount={1000}
                  tableHeaderCells={[
                    "S.No",
                    "Patient ID & Name",
                    "Reg. Date",
                    "Ref. Doctor",
                    "Tests",
                    "MRP",
                    "Discount",
                    "Total",
                  ]}
                  apidata={apidata}
                />
              }
              fileName={decodedToken?.lab_name + "_RevByDoc.pdf"}
            >
              <ButtonWithIcon
                title="Download PDF"
                image={<DownloadOutlined />}
              />
            </PDFDownloadLink>
            <CSVLink
              data={formattedCSVData}
              headers={headers}
              filename={decodedToken?.lab_name + "_RevByDoc.csv"}
            >
              <ButtonWithIcon
                title=" Download CSV"
                image={<DownloadOutlined />}
              />
            </CSVLink>
          </>
        )}
      </div>
    </div>
  );
};

export default RevenueByDoctorB2C;
