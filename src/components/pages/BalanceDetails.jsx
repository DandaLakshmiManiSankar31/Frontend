import React, { useEffect, useState, useMemo } from "react";
import { Modal, Spin, Table, Tooltip, DatePicker } from "antd";
import Button from "../Universal/Button";
import {
  GET_BALANCE_DETAILS,
  GET_BASE64,
  GET_ENABLED_AUTHENTICATORS,
  imageURL,
  MAKE_BALANCE_PAYMENT,
} from "../../config";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@config/axiosconfig";
import { PDFDownloadLink } from "@react-pdf/renderer";
import Print from "../../assets/icons/print.svg";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import SearchTable from "../Universal/SearchTable";
import {
  PhoneOutlined,
  CaretDownOutlined,
  EditOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { Input } from "../styled/StyledComponents";
import Label from "../styled/Label";
import HorizontalLine from "../Universal/HorizontalLine";
import styled from "styled-components";
import moment from "moment";
import Title from "../UI/patiententry/Title";
import { CSVLink } from "react-csv";
import NewBill from "../Universal/NewBill";
import { BarcodeToBase64 } from "../Universal/BarcodeToBase64";
import capitalizeWords from "../../utils/capitalizeWords";

const RecordComponent = ({
  record,
  index,
  toggleDropdown,
  isDropdownVisible,
}) => {
  let concessionAmount = record.concession;

  if (record.concession.includes("%")) {
    const concessionPercentage = Number(record.concession.replace("%", ""));
    concessionAmount = Math.floor(
      (record.total_amt - record.home_charges - record.e_locker_fee) *
      (concessionPercentage / 100)
    );
  }

  return (
    <div className="text-xs w-full text-left ">
      <table className="min-w-full text-left ">
        <tbody>
          <tr>
            <td className="font-bold whitespace-nowrap text-left">
              <p
                key={index}
                className="px-0 py-0 text-xm text-black-700 leading-none"
                style={{ margin: 0, lineHeight: "0.3" }}
              >
                Net Amount :{" "}
              </p>
            </td>
            <p
              key={index}
              className="px-0 py-0 text-xm text-black-700 leading-none"
              style={{ margin: 0, lineHeight: "0.3" }}
            >
              <td className="text-left">₹ {record.net_pay} /-</td>
            </p>
          </tr>
          <tr>
            <td className="font-bold text-left">
              <p
                key={index}
                className="px-0 py-0 text-xm text-black-700 leading-none"
                style={{ margin: 0, lineHeight: "0.3" }}
              >
                Balance Amount :{" "}
              </p>
            </td>
            <td className="text-left whitespace-nowrap">
              <p
                key={index}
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
                    key={index}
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
                    key={index}
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Home Collection :
                  </p>{" "}
                </td>
                <td className="text-left ">
                  <p
                    key={index}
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
                    key={index}
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    E-Locker :{" "}
                  </p>
                </td>
                <td className="text-left">
                  {" "}
                  <p
                    key={index}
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
                    key={index}
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Total Order Value :
                  </p>{" "}
                </td>
                <td className="text-left">
                  {" "}
                  <p
                    key={index}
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
                    key={index}
                    className="px-0 py-0 text-xm text-black-700 leading-none"
                    style={{ margin: 0, lineHeight: "0.3" }}
                  >
                    Test Discount :{" "}
                  </p>
                </td>
                <td className="text-left whitespace-nowrap">
                  <p
                    key={index}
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
          className={`transition-all duration-300 ${isDropdownVisible ? "rotate-180" : ""
            }`}
        />
      </div>
    </div>
  );
};

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
  background: "#e9e9e9";
`;

const currentDate = new Date().toISOString().split("T")[0];
const currentTime = new Date().toTimeString().split(" ")[0];

const balanceSuccessNotify = () => toast.success("Balance paid sucessfully!!");
const errorNotify = () =>
  toast.error("Something went wrong. Please try again later!");

const BalanceDetails = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const { RangePicker } = DatePicker;
  const [open, setOpen] = useState(false);
  const [documentData, setDocumentData] = useState({
    lab_name: "",
    lab_address: "",
    lab_district: "",
    lab_state: "",
    lab_phone: "",
    lab_email: "",
    patient_id: "",
    patient_name: "",
    age: "",
    gender: "",
    referred_by: "",
    mobile: "",
    test: [],
    barcode: "",
    payment: {
      total_amt: 0,
      home_charges: 0,
      concession: 0,
      net_pay: 0,
      balance: 0,
      paying_now: 0,
    },
  });
  const [payableIsLoading, setPayableIsLoading] = useState(false);
  const [authenticators, setAuthenticators] = useState([]);
  const [dropdownStates, setDropdownStates] = useState([]);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [cash, setCash] = useState("");
  const [online, setOnline] = useState("");
  const [balance, setBalance] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [selectedPatient, setSelectedPatient] = useState({});
  const [dateRange, setDateRange] = useState(null);
  const [decodedToken, setDecodedToken] = useState({});

  const toggleDropdown = (index) => {
    setDropdownStates((prevStates) =>
      prevStates.map((state, i) => (i === index ? !state : state))
    );
  };

  const getBalanceTransactions = async () => {
    try {
      const { data } = await axiosInstance.get(GET_BALANCE_DETAILS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDropdownStates(data.data.map(() => false));
        return data.data.map((item, index) => {
          return { ...item, key: index + 1 };
        });
      } else {
        return null;
      }
    } catch (error) {
      console.log(error);
    }
  }

  // const fetchAuthenticators = async (decoded) => {
  //   try {
  //     const { data } = await axiosInstance.get(GET_ENABLED_AUTHENTICATORS, {
  //       headers: {
  //         Authorization: `Bearer ${authToken}`,
  //       },
  //     });

  //     if (data.status) {
  //       setAuthenticators(
  //         data.data.filter(
  //           (item) => item.authenticator_uid === decoded.user_uid
  //         )
  //       );
  //     } else {
  //       console.log(data);
  //       setAuthenticators([]);
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const { data, isLoading, refetch } = useQuery({
    queryFn: getBalanceTransactions,
    queryKey: ["getBalanceTransactions"],
    enabled: !!authToken,
  });

  // Handle date range change
  const handleDateChange = (dates, dateStrings) => {
    console.log("Selected Dates:", dates);
    console.log("Date Strings:", dateStrings);
    setDateRange(dates);

    // If date range is cleared, reset to show all data
    if (!dates || dates.length === 0) {
      console.log("Date range cleared");
    } else if (dates && dates.length === 2) {
      console.log(
        `Setting date range: ${dates[0].format(
          "YYYY-MM-DD"
        )} to ${dates[1].format("YYYY-MM-DD")}`
      );
    }
  };

  // Apply date range filters to the data
  const filteredData = useMemo(() => {
    if (!data || !data.length) return [];

    let filtered = [...data];

    // Apply date range filter
    if (dateRange && dateRange[0] && dateRange[1]) {
      // Format dates as strings to avoid timezone issues
      const startDateStr = dateRange[0].format("YYYY-MM-DD");
      const endDateStr = dateRange[1].format("YYYY-MM-DD");

      filtered = filtered.filter((item) => {
        // Get just the date part (YYYY-MM-DD) from created_at
        let itemDateStr;
        if (item.created_at.includes(" ")) {
          // If created_at has time component (e.g. "2025-03-24 12:34:56")
          itemDateStr = item.created_at.split(" ")[0];
        } else {
          // If created_at is already just a date
          itemDateStr = item.created_at;
        }

        // Debug log
        console.log(
          `Comparing item date: ${itemDateStr} with range: ${startDateStr} to ${endDateStr}`
        );

        // Compare as strings to avoid timezone issues
        return itemDateStr >= startDateStr && itemDateStr <= endDateStr;
      });
    }

    return filtered;
  }, [data, dateRange]);

  // Prepare CSV data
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
        discount:
          item.concession && item.concession.includes("%")
            ? item.total_amt * (Number(item.concession.replace("%", "")) / 100)
            : item.concession,
        balance: item.balance,
      };
    });
  }, [filteredData]);
  console.log(selectedPatient)
  const makePayment = async () => {
    setPayableIsLoading(true);

    const formData = new FormData();

    formData.append("online", online === "" ? 0 : online);
    formData.append("cash", cash === "" ? 0 : cash);
    formData.append("report_uid", selectedPatient.report_uid);

    try {
      const { data } = await axiosInstance.post(
        MAKE_BALANCE_PAYMENT,
        formData,
        {
          headers: {
            Authorization: `${authToken}`,
          },
        }
      );

      if (data.status) {
        const base64 = await BarcodeToBase64(selectedPatient.patient_uid);
        setDocumentData({
          mobile: selectedPatient?.patient_details?.mobile,
          patient_initial: selectedPatient?.patient_details?.patient_name.split(" ")[0],
          first_name: capitalizeWords(selectedPatient?.patient_details?.first_name),
          middle_name: capitalizeWords(selectedPatient?.patient_details?.middle_name),
          last_name: capitalizeWords(selectedPatient?.patient_details?.last_name),
          gender: selectedPatient?.patient_details?.gender,
          dob: selectedPatient?.patient_details?.dob,
          age: selectedPatient?.patient_details?.age,
          state: selectedPatient?.patient_details?.state,
          district: selectedPatient?.patient_details?.district,
          city: capitalizeWords(selectedPatient?.patient_details?.city),
          pincode: selectedPatient?.patient_details?.pincode,
          email: selectedPatient?.patient_details?.email?.toLowerCase(),
          street_address: capitalizeWords(selectedPatient?.patient_details?.street_address),
          ref_by: selectedPatient?.referred_by || "SELF",
          test: selectedPatient?.test_details,
          outlab: [],
          remote_outlab: [],
          e_locker_fee: selectedPatient.e_locker_fee,
          payment: {
            home_charges: selectedPatient.home_charges === "" ? 0 : selectedPatient.home_charges,
            test_amt: selectedPatient.test_amt,
            total_amt: selectedPatient.total_amt,
            concession: selectedPatient.concession,
            concession_amt: selectedPatient.concession_amt,
            net_pay: selectedPatient.net_pay,
            balance: newBalance,
            payment_mode: {
              cash: cash === "" ? 0 : cash,
              upi: online === "" ? 0 : online,
            },
          },
          cash: cash === "" ? 0 : cash,
          upi: online === "" ? 0 : online,
          barcode: base64,
        });

        setDropdownStates([]);
        refetch();
        setIsBalanceModalOpen(false);
        balanceSuccessNotify();
        setOpen(true);
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setPayableIsLoading(false);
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
          <p className="text-xs gray-text">({record.patient_uid})</p>
          <p>{record.patient_details.patient_name}</p>
          <p>
            <PhoneOutlined />
            {" : "}
            {record.patient_details.mobile}
          </p>
          <div className="flex gap-1">
            <p>{text}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Tests",
      render: (_, record) => (
        <div>
          <div>
            <p> Tests: {record.test_details.length}</p>

            {record.test_details.map((test, index) => (
              <p key={index}>
                {index + 1}. {test.test}{" "}
                <span className="gray-text">
                  (
                  {test?.business_type === "B2C"
                    ? test?.business_type
                    : `${test?.business_type} | ${test?.lab_name}`}
                  )
                </span>
              </p>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Payment Details",
      render: (_, record, index) => {
        return (
          <RecordComponent
            key={record.id}
            record={record}
            index={index}
            toggleDropdown={toggleDropdown}
            isDropdownVisible={dropdownStates[index]}
          />
        );
      },
    },
    {
      title: "Bill Date",
      render: (_, record) => (
        <div>
          <p className="whitespace-nowrap">
            Date :{" "}
            {moment(record?.created_at.split(" ")[0]).format("DD/MM/YYYY")}
          </p>
          <p>Time : {record?.created_at.split(" ")[1]}</p>
        </div>
      ),
    },
    {
      title: (
        <div>
          <p className="text-center">Action</p>
          <div className="flex justify-between">
            <p className="gray-text">Details</p>
            <p className="gray-text">Edit ₹</p>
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
                    {record.part_payment_log?.map((log, index) => (
                      <p key={index} className="mt-1">
                        Ref_{index + 1} : ₹{log?.payment_mode?.CASH} Cash, ₹
                        {log?.payment_mode?.ONLINE} Online
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs">
                    ₹{record.payment_mode.CASH} Cash, ₹
                    {record.payment_mode.ONLINE} Online
                  </p>
                )}
              </>
            }
            placement="left"
          >
            <InfoCircleOutlined className="text-lg cursor-pointer" />
          </Tooltip>
          <EditOutlined
            onClick={() => {
              setIsBalanceModalOpen(true);
              setBalance(record.balance);
              setNewBalance(record.balance);
              setSelectedPatient(record);
            }}
            className="text-lg"
          />
        </div>
      ),
    },
  ];

  const testColumn = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      render: (_, record, index) => <p>{record.test}</p>,
    },
  ];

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

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      // setDocumentData({
      //   ...documentData,
      //   lab_name: decoded.lab_name,
      //   lab_uid: decoded.uid,
      //   lab_phone: decoded.phone,
      //   lab_state: decoded.state,
      //   lab_district: decoded.district,
      //   lab_address: decoded.address,
      //   lab_email: decoded.email,
      // });
      // getbase64();
      // fetchAuthenticators(decoded);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  useEffect(() => {
    setNewBalance(Number(balance) - Number(cash) - Number(online));
  }, [cash, online]);

  if (isLoading) {
    return (
      <Spin className="bg-white pt-32" tip="Loading" size="large">
        Loading...
      </Spin>
    );
  }
  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <div className="flex items-center justify-between">
        <Title title={"Outstanding Payments"} />
        <RangePicker
          value={dateRange}
          onChange={handleDateChange}
          format="YYYY-MM-DD"
          className="p-2"
        />
      </div>

      <div className="break-line mt-4 mb-4"></div>

      {!isLoading && (
        <>
          <SearchTable columns={columns} dataSource={filteredData} />
        </>
      )}

      <div className="mt-4 whitespace-nowrap flex justify-end">
        <CSVLink
          filename={`balance-details-${dateRange && dateRange[0] ? dateRange[0].format("YYYYMMDD") : ""
            }-${dateRange && dateRange[1] ? dateRange[1].format("YYYYMMDD") : ""
            }`}
          data={csvData}
          headers={headers}
          className="rounded-lg px-4 py-2 bg-[#15C2D5] text-white hover:text-white"
        >
          Download CSV
        </CSVLink>
      </div>

      <Modal
        title="Balance Payment"
        centered
        open={isBalanceModalOpen}
        cancelButtonProps={{ style: { display: "none" } }}
        width={"90%"}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setIsBalanceModalOpen(false);
          setCash("");
          setOnline("");
        }}
      >
        <HorizontalLine />

        <Table
          columns={testColumn}
          dataSource={selectedPatient.test_details}
          className="mt-4"
        />

        <div className="mt-4 flex gap-4">
          <div className="flex-grow">
            <Label title="Paid Amount" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                disabled
                value={
                  Number(selectedPatient?.net_pay) -
                  Number(selectedPatient?.balance)
                }
                onChange={() => { }}
              />
            </InputContainer>
          </div>

          <div className="flex-grow">
            <Label title="Home Collection Charge" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                value={selectedPatient?.home_charges}
                onChange={() => { }}
                disabled
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>

          <div className="flex-grow">
            <Label title="Test Amount" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                value={selectedPatient?.total_amt}
                onChange={() => { }}
                disabled
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>

          <div className="flex-grow">
            <Label title="Discount (In ₹ or %)" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                onChange={() => { }}
                value={selectedPatient?.concession}
                disabled
              />
            </InputContainer>
          </div>

          <div className="flex-grow">
            <Label title="Net Amount" />
            <InputContainer style={{ background: "#e9e9e9" }}>
              <input
                type="number"
                className="w-full focus:outline-none border-0"
                name=""
                id=""
                value={selectedPatient?.net_pay}
                onChange={() => { }}
                disabled
              />
              <p>In&nbsp;₹</p>
            </InputContainer>
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <div className="flex-grow">
            <Label title={"CASH"} />
            <Input
              placeholder="Enter Money"
              value={cash}
              type="number"
              onChange={(e) => setCash(e.target.value)}
            />
          </div>
          <div className="flex-grow">
            <Label title={"ONLINE"} />
            <Input
              placeholder="Enter Money"
              value={online}
              type="number"
              onChange={(e) => setOnline(e.target.value)}
            />
          </div>
          <div className="flex-grow">
            <Label title={"Balance"} />
            <Input disabled value={newBalance} />
          </div>
        </div>

        <div className="flex justify-end mt-2">
          <Button
            title={payableIsLoading ? "Loading..." : "Submit"}
            onClick={makePayment}
            disable={payableIsLoading}
          />
        </div>
      </Modal>

      <Modal
        open={open}
        title="Press print to download receipt"
        centered
        cancelButtonProps={{ style: { display: "none" } }}
        width={"25%"}
        onCancel={() => setOpen(false)}
        okButtonProps={{ style: { display: "none" } }}
      >
        <div className="flex gap-4">
          <PDFDownloadLink
            document={
              <NewBill
                documentData={documentData}
                profile={
                  imageURL + decodedToken?.lab_profile?.replace(/^\./, "")
                }
                Header={
                  imageURL + decodedToken?.lab_report_header?.replace(/^\./, "")
                }
              />
            }
            filename={`BILL_${currentDate + "-" + currentTime.replace(":", "-")
              }`}
            download={`BILL_${currentDate + "-" + currentTime.replace(":", "-")
              }`}
          >
            {({ loading }) => (
              <Button
                type="button"
                title={loading ? "Loading..." : "Bill Preview"}
                background="#ADADAD"
                svg={Print}
                id="pdf-download-link"
              />
            )}
          </PDFDownloadLink>
        </div>
      </Modal>
    </div>
  );
};

export default BalanceDetails;
