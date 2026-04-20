import React, { useEffect, useState, useMemo } from "react";
import { Button, DatePicker, Spin, Switch, Table, Tooltip } from "antd";
import { useSelector } from "react-redux";
import { axiosInstance } from "@config/axiosconfig";
import {
  GET_LAB_CENTERS,
  GET_LAB_TRANSACTION_DETAILS,
  OPT_OUT_FROM_LOCKER,
} from "../../config";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import styled from "styled-components";
import { CSVLink } from "react-csv";
import {
  CheckOutlined,
  CloseOutlined,
  PhoneOutlined,
  CaretDownOutlined,
  UpOutlined,
  DownOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { toast } from "react-toastify";
import { ECharge as ECharges } from "../../utils/eCharge";
import SearchTable from "../Universal/SearchTable";

import ExportToCSVModal from "../Universal/ExportToCSVModal";
import Cash from "../../assets/icons/cash.svg";
import CreditCard from "../../assets/icons/credit-card.svg";

import { jwtDecode } from "jwt-decode";
import moment from "moment";

const Div = styled.div`
  border-radius: 8px;
  border: 0.524px solid #adadad;
  padding: 4px;
`;

const headers = [
  { label: "Patient Name", key: "name" },
  { label: "Date", key: "date" },
  { label: "Age/Sex", key: "age" },
  { label: "Test Name", key: "tests" },
  { label: "Total Amount", key: "total" },
  { label: "Cash Amount", key: "cash" },
  { label: "Online Amount", key: "online" },
  { label: "Home Charges", key: "home_charges" },
  { label: "Net Pay", key: "net_pay" },
  { label: "Discount", key: "discount" },
  { label: "Mobile Number", key: "mobile" },
  { label: "Test Count", key: "test_count" },
  { label: "Balance Amount", key: "balance" },
];

const RecordComponent = ({
  record,
  index,
  toggleDropdown,
  isDropdownVisible,
}) => {
  const { RangePicker } = DatePicker;
  let concessionAmount = record.concession;

  if (record.concession.toString().includes("%")) {
    const concessionPercentage = Number(
      record.concession.toString().replace("%", "")
    );
    concessionAmount = record.total_amt * (concessionPercentage / 100);
  }
  return (
    <div className="text-xs w-full text-left ">
      <table className="min-w-full text-left ">
        <tbody>
          <tr>
            <td className="font-bold whitespace-nowrap text-left">
              <p
                className="px-0 py-0 text-xm text-black-700 leading-none"
                style={{ margin: 0, lineHeight: "0.3" }}
              >
                Net Payable :{" "}
              </p>
            </td>
            <p
              className="px-0 py-0 text-xm text-black-700 leading-none"
              style={{ margin: 0, lineHeight: "0.3" }}
            >
              <td className="text-left">₹ {record.net_pay} /-</td>
            </p>
          </tr>
          <tr>
            <td className="font-bold text-left">
              <p
                className="px-0 py-0 text-xm text-black-700 leading-none"
                style={{ margin: 0, lineHeight: "0.3" }}
              >
                Current Balance :{" "}
              </p>
            </td>
            <td className="text-left whitespace-nowrap">
              <p
                className="px-0 py-0 text-xm text-black-700 leading-none"
                style={{ margin: 0, lineHeight: "0.3" }}
              >
                {" "}
                ₹ {record?.balance} /-{" "}
              </p>
            </td>
          </tr>

          {isDropdownVisible && (
            <>
              <tr className="hover:bg-green-50">
                <td className="px-2 py-1 text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Paid Amount :
                  </p>{" "}
                </td>
                <td className="text-left whitespace-nowrap px-2 py-1">
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    {" "}
                    ₹ {Number(record?.net_pay) - Number(record?.balance)} /-
                  </p>
                </td>
              </tr>
              <tr className="hover:bg-green-50">
                <td className="px-2 py-1 text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Home Charge :
                  </p>{" "}
                </td>
                <td className="text-left ">
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    {" "}
                    ₹ {record?.home_charges} /-
                  </p>
                </td>
              </tr>
              <tr className="hover:bg-green-50">
                <td className="text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    E-Locker :{" "}
                  </p>
                </td>
                <td className="text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    ₹ {record?.e_locker_fee} /-
                  </p>
                </td>
              </tr>
              <tr className="hover:bg-green-50">
                <td className="text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Total Order Value :
                  </p>{" "}
                </td>
                <td className="text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    ₹ {record?.total_amt} /-
                  </p>
                </td>
              </tr>
              <tr className="hover:bg-green-50">
                <td className="text-left">
                  {" "}
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Discount :{" "}
                  </p>
                </td>
                <td className="text-left whitespace-nowrap">
                  <p
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    ₹ {record?.concession_amt || 0}/-
                  </p>
                </td>
              </tr>
            </>
          )}
        </tbody>
      </table>

      <div
        onClick={() => toggleDropdown(index)}
        className="cursor-pointer ml-4"
      >
        <span>{!isDropdownVisible ? "See More" : "See Less"}</span>
        <CaretDownOutlined
          className={`transition-all duration-300 ${
            isDropdownVisible ? "rotate-180" : ""
          }`}
        />
      </div>
    </div>
  );
};

const TransactionDetails = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const { RangePicker } = DatePicker;
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [decodedToken, setDecodedToken] = useState({});

  const [selectedCenter, setSelectedCenter] = useState("All");
  const [totalCollection, setTotalCollection] = useState("");
  const [totalConcession, setTotalConcession] = useState("");
  const [totalTests, setTotalTests] = useState("");
  const [isToggleLoading, setIsToggleLoading] = useState(false);
  const [showExportToCSVModal, setShowExportToCSVModal] = useState(false);
  const [dropdownStates, setDropdownStates] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dateRange, setDateRange] = useState(null);

  const toggleDropdown = (index) => {
    setDropdownStates((prevStates) =>
      prevStates.map((state, i) => (i === index ? !state : state))
    );
  };

  const queryClient = useQueryClient();

  const notify = () => toast.success("Opt out from locker succesfull!");
  const errorNotify = () =>
    toast.error("Something went wrong, try again later");

  const getTransactions = async () => {
    try {
      setIsLoading(true);
      const { data } = await axiosInstance.get(GET_LAB_TRANSACTION_DETAILS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDropdownStates(data.data.map(() => false));
        setData(
          data.data.map((item) => ({
            ...item,
            key: item.transaction_uid,
          }))
        );
      } else {
        console.log(data);
        return null;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLabApi = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_CENTERS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        return data?.data;
      } else {
        return null;
      }
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  const toggleCharges = async (fee, id) => {
    setIsToggleLoading(true);

    const formData = new URLSearchParams();

    formData.append("e_locker_fee", fee);
    formData.append("transaction_uid", id);

    try {
      const { data } = await axiosInstance.post(OPT_OUT_FROM_LOCKER, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        queryClient.invalidateQueries(["transactions"]);
        setIsToggleLoading(false);
        notify();
      } else {
        queryClient.invalidateQueries(["transactions"]);
        setIsToggleLoading(false);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      setIsToggleLoading(false);
      errorNotify();
    }
  };

  const columns = [
    {
      title: "SNo.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Name",
      dataIndex: "patient_name",
      render: (text, record) => (
        <div>
          <p className="text-xs gray-text">({record?.patient_uid})</p>

          <p className="whitespace-nowrap">
            {record?.patient_details.patient_name}
          </p>

          <p>
            <PhoneOutlined />
            {" : "}
            {record?.patient_details.mobile}
          </p>
          <div className="flex gap-1">
            <p>{text}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Test Name",
      render: (_, record) => {
        const allTests = [
          ...(record?.outlab_test_details || []),
          ...(record?.test_details || []),
        ];

        const isDropdownOpen = openDropdown === record.patient_uid;
        return (
          <div className="">
            {allTests.map((test, index) => (
              <p key={index} className="text-xm">
                {index + 1}. {test?.test}{" "}
                <span className="text-gray-500">
                  (
                  {test?.business_type === "B2C"
                    ? test?.business_type
                    : `${test?.business_type}`}
                  )
                </span>
              </p>
            ))}
          </div>
        );
      },
    },
    {
      title: "Payment Details",
      render: (_, record, index) => {
        let concessionAmount = record?.concession;

        if (record?.concession?.includes("%")) {
          const concessionPercentage = Number(
            record?.concession?.replace("%", "")
          );
          concessionAmount = record?.total_amt * (concessionPercentage / 100);
        }

        if (data) {
          return (
            <RecordComponent
              key={record.id}
              record={record}
              index={index}
              toggleDropdown={toggleDropdown}
              isDropdownVisible={dropdownStates[index]}
            />
          );
        }

        return null;
      },
    },
    {
      title: "Time Stamp",
      render: (_, record) => (
        <div className="whitespace-nowrap">
          <p>
            Date :{" "}
            {moment(record?.created_at.split(" ")[0]).format("DD/MM/YYYY")}
          </p>
          <p>Time : {moment(record?.created_at).format("LT")}</p>
        </div>
      ),
    },
    {
      title: (
        <div>
          <p className="text-center">Action</p>
          <div className="flex justify-between">
            <p className="gray-text">Details</p>
            <p className="gray-text">Opt. Out</p>
          </div>
        </div>
      ),
      width: 150,
      render: (_, record) => (
        <div className="flex justify-between">
          <Tooltip
            title={
              <>
                {Array.isArray(record.part_payment_log) &&
                record.part_payment_log.length > 0 ? (
                  <div className="flex flex-col gap-1 text-xs">
                    {record.part_payment_log.map((log, index) => (
                      <p key={index} className="mt-1">
                        Ref_{index + 1} : ₹{log?.payment_mode?.CASH || "0"}{" "}
                        Cash, ₹{log?.payment_mode?.ONLINE || "0"} Online
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs">
                    ₹{record?.payment_mode?.CASH || "0"} Cash, ₹
                    {record?.payment_mode?.ONLINE || "0"} Online
                  </p>
                )}
              </>
            }
            placement="left"
          >
            <InfoCircleOutlined className="text-lg cursor-pointer" />
          </Tooltip>
          <Switch
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            loading={isToggleLoading}
            defaultChecked={record.e_locker_is_active}
            onClick={() => toggleCharges(ECharges, record?.transaction_uid)}
            disabled={!decodedToken?.e_locker_is_active}
          />
        </div>
      ),
    },
  ];

  const filterData = (e) => {
    setSelectedCenter(e.target.value);
  };

  // Handle date range change
  const handleDateChange = (dates, dateStrings) => {
    console.log("Selected Dates:", dates);
    console.log("Date Strings:", dateStrings);
    setDateRange(dates);
    
    // If date range is cleared, reset to show all data
    if (!dates || dates.length === 0) {
      console.log("Date range cleared");
    } else if (dates && dates.length === 2) {
      console.log(`Setting date range: ${dates[0].format('YYYY-MM-DD')} to ${dates[1].format('YYYY-MM-DD')}`);
    }
  };

  // Apply center and date range filters to the data
  const filteredData = useMemo(() => {
    if (!data.length) return [];
    
    let filtered = [...data];
    
    // Apply center filter
    if (selectedCenter !== "All") {
      filtered = filtered.filter(item => item.lab_center_name === selectedCenter);
    }
    
    // Apply date range filter
    if (dateRange && dateRange[0] && dateRange[1]) {
      // Format dates as strings to avoid timezone issues
      const startDateStr = dateRange[0].format('YYYY-MM-DD');
      const endDateStr = dateRange[1].format('YYYY-MM-DD');
      
      filtered = filtered.filter(item => {
        // Get just the date part (YYYY-MM-DD) from created_at
        let itemDateStr;
        if (item.created_at.includes(' ')) {
          // If created_at has time component (e.g. "2025-03-24 12:34:56")
          itemDateStr = item.created_at.split(' ')[0];
        } else {
          // If created_at is already just a date
          itemDateStr = item.created_at;
        }
        
        // Debug log
        console.log(`Comparing item date: ${itemDateStr} with range: ${startDateStr} to ${endDateStr}`);
        
        // Compare as strings to avoid timezone issues
        return itemDateStr >= startDateStr && itemDateStr <= endDateStr;
      });
    }
    
    return filtered;
  }, [data, selectedCenter, dateRange]);

  useEffect(() => {
    if (authToken) {
      setDecodedToken(jwtDecode(authToken));
      getTransactions();
    }
  }, [authToken]);

  useEffect(() => {
    if (!filteredData.length) {
      setTotalCollection(0);
      setTotalConcession(0);
      setTotalTests(0);
      return;
    }

    let totalAmt = 0;
    let concessionAmount = 0;
    let tests = 0;

    filteredData.forEach((item) => {
      totalAmt += parseFloat(item.net_pay);

      if (item.concession && item.concession.includes("%")) {
        const concessionPercentage = Number(item.concession.replace("%", ""));
        concessionAmount += item.total_amt * (concessionPercentage / 100);
      } else if (item.concession) {
        concessionAmount += parseFloat(item.concession);
      }

      tests += item.test_details.length;
    });

    setTotalCollection(totalAmt);
    setTotalConcession(concessionAmount);
    setTotalTests(tests);
  }, [filteredData]);

  const csvData = useMemo(() => {
    if (!filteredData.length) return [];
    
    return filteredData.map((item) => {
      return {
        name: item.patient_details.patient_name,
        date: item.created_at,
        age: `${item.patient_details.age} Yrs. / ${item.patient_details.gender}`,
        tests: item.test_details.map((test) => `• ${test.test}`).join(","),
        total: item.total_amt,
        cash: item.payment_mode.CASH,
        online: item.payment_mode.ONLINE,
        net_pay: item.net_pay,
        test_count: item.test_details.length,
        home_charges: item.home_charges,
        mobile: item.patient_details.mobile,
        discount: item.concession && item.concession.includes("%")
          ? item.total_amt * (Number(item.concession.replace("%", "")) / 100)
          : item.concession,
        balance: item.balance,
      };
    });
  }, [filteredData]);

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-lg">Transaction History</h1>
        <RangePicker
          value={dateRange}
          onChange={handleDateChange}
          format="YYYY-MM-DD"
          className="p-2"
        />
      </div>

      <div className="break-line mt-4 mb-4"></div>

      {isLoading && (
        <Spin className="bg-white pt-32" tip="Loading" size="large">
          Loading...
        </Spin>
      )}

      {!isLoading && (
        <>
       
          <SearchTable columns={columns} dataSource={filteredData} />
        </>
      )}

      <ExportToCSVModal
        open={showExportToCSVModal}
        close={() => setShowExportToCSVModal(false)}
        filename={`transactions-${dateRange && dateRange[0] ? dateRange[0].format('YYYYMMDD') : ''}-${dateRange && dateRange[1] ? dateRange[1].format('YYYYMMDD') : ''}`}
        data={csvData}
        headers={headers}
      />

      <div className="flex justify-end mt-4">
        <button
          onClick={() => setShowExportToCSVModal(true)}
          className="rounded-lg px-4 py-2 bg-[#15C2D5] text-white hover:text-white"
          disabled={filteredData.length === 0}
        >
          Download CSV
        </button>
      </div>
    </div>
  );
};

export default TransactionDetails;