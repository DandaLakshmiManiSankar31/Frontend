import {
  ADD_MORE_TESTS,
  FETCH_ASSOCIATED_LAB_DETAILS,
  FETCH_ASSOCIATED_LAB_PUBLISHED_REPORTS
} from "../../config";
import moment from "moment";
import { CSVLink } from "react-csv";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import Button from "../Universal/Button";
import { useFetchData } from "../../Api/GetRequest";
import { axiosInstance } from "@config/axiosconfig";
import { Link, useLocation } from "react-router-dom";
import { Table, Tabs, DatePicker, Spin } from "antd";
import { PDFDownloadLink } from "@react-pdf/renderer";
import HorizontalLine from "../Universal/HorizontalLine";
import { useCallback, useEffect, useMemo, useState } from "react";
import ReportPreviewIcon from "../../assets/icons/carbon_report.svg";
import { AwaitedBadge, SuccessBadge, WarnBadge } from "../Universal/Badges";
import AssociatedLabPatientDetailPdf from "../UI/associatedlab/AssociatedLabPatientDetailPdf";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import SelectTestAndPriceModal from "../UI/associatedlab/SelectTestAndPriceModal";
import AddNewTestsModal from "../UI/centerlabdetails/AddNewTestsModal";
import EditAssociatedLab from "../UI/associatedlab/EditAssociatedLab";
import AssociatedLabTestDetailPdf from "../UI/associatedlab/AssociatedLabTestDetailPdf";

const { RangePicker } = DatePicker;

const notify = () => toast.success("Test added succesfully!");

const errorNotify = () => toast.error("Something went wrong. Try again later!");

const addTestNotify = () =>
  toast.warn("Please add atleast one test to add center");

const AssociatedLabWithoutIdDetail = () => {
  const location = useLocation();
  const { labDetails, isCenterLab } = location.state || {};
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const [associatedLabDetail, setAssociatedLabDetail] = useState(null);
  const [listOfSelectedTests, setListOfSelectedTests] = useState([]);
  const [selectTestModalIsOpen, setSelectTestModalIsOpen] = useState(false);
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [decodedToken, setDecodedToken] = useState({});
  const [associatedLabPagination, setAssociatedLabPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [filteredPatientDetail, setFilteredPatientDetail] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [isLoading, setIsLoading] = useState(false);
  const [totalAmounts, setTotalAmounts] = useState({
    totalSAP: 0,
    totalDiscount: 0,
    totalFinalAmount: 0,
  });
  const [isAddCenterTestModalOpen, setIsAddCenterTestModalOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [centerDetails, setCenterDetails] = useState({});
  const [testDetails, setTestDetails] = useState([]);

  const {
    data: patientReport,
    loading,
    error,
  } = useFetchData(
    FETCH_ASSOCIATED_LAB_PUBLISHED_REPORTS,
    { center_uid: labDetails?.lab_details?.uid || "" },
    authToken
  );

  const getAssociatedLabDetail = useCallback(async () => {
    setIsLoading(true);
    if (!labDetails || !authToken) return;

    try {
      const { data } = await axiosInstance.get(FETCH_ASSOCIATED_LAB_DETAILS, {
        params: {
          in_theranize: false,
          center_uid: labDetails?.lab_details?.uid || "",
        },
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (data?.status) {
        setAssociatedLabDetail(data?.data || null);
        setCenterDetails(data?.data?.center_details);
        setTestDetails(data.data.test_details);
      }
    } catch (error) {
      toast.error(error.message);
    }
    setIsLoading(false);
  }, [labDetails, authToken]);

  useEffect(() => {
    if (labDetails) {
      getAssociatedLabDetail();
    }
  }, [labDetails, getAssociatedLabDetail]);

  const LabassociatedPatientDetail = [
    {
      title: "S.No.",
      render: (_, __, index) => {
        return (
          (associatedLabPagination?.current - 1) *
          associatedLabPagination?.pageSize +
          index +
          1
        );
      },
    },
    {
      title: "Patient Details",
      key: "patient_details",
      render: (_, record) => (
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
      render: (_, record) => (
        <div className="text-sm text-nowra">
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
      title: "Test Details",
      render: (_, record) => (
        <div className="text-black">
          {record?.testArr?.length > 0 ? (
            <ol>
              {record.testArr.map((test, index) => (
                <li className="text-nowrap" key={index}>
                  {test?.test_name || "N/A"}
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
      title: "Price",
      dataIndex: "total_test_price",
      key: "total_test_price",
      render: (text) =>
        text !== undefined ? (
          <div className="text-nowrap">₹ {text}</div>
        ) : (
          "N/A"
        ),
    },
    {
      title: "Discount",
      dataIndex: "total_discount",
      key: "total_discount",
      render: (text) => {
        if (!text) return "N/A"; // Handle null, undefined, or empty cases

        const isPercentage =
          typeof text === "string" && text.trim().endsWith("%");

        return (
          <div className="text-nowrap">{isPercentage ? text : `₹ ${text}`}</div>
        );
      },
    },
    {
      title: "Final Price",
      dataIndex: "total_final_price",
      key: "total_final_price",
      render: (text) =>
        text !== undefined ? (
          <div className="text-nowrap">₹ {text}</div>
        ) : (
          "N/A"
        ),
    },
  ];

  const labDetailsTableColumn = [
    {
      title: "Lab Center ID",
      dataIndex: "lab_center_uid",
      key: "uid",
    },
    {
      title: "Lab Center Name",
      dataIndex: "lab_center_name",
      key: "lab_name",
      render: (text) => <div className="font-extrabold">{text}</div> || "N/A",
    },
    {
      title: "Address",
      dataIndex: "lab_center_address",
      key: "address",
    },
    {
      title: "Contact Person Name",
      dataIndex: "contact_person_name",
      key: "contact_person_name",
      render: (text) => <div className="font-extrabold">{text}</div> || "N/A",
    },
    {
      title: "Mobile Number",
      dataIndex: "mobile",
      key: "phone",
    },
  ];

  const testPreviewColumns = [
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
      title: "Test Details",
      dataIndex: "test_name",
      key: "test_name",
      render: (text, record) => (
        <>
          <div className="whitespace-nowrap">
            <p className="gray-text">{record.test_uid}</p>
            <p>{record.test_name}</p>
          </div>
        </>
      ),
    },
    {
      title: "Price",
      dataIndex: "test_price",
      key: "test_price",
      render: (text) =>
        text !== "" ? <div className="text-nowrap">₹ {text}</div> : "N/A",
    },
    {
      title: "Discount",
      dataIndex: "discount",
      key: "discount",
      render: (text) => {
        if (!text) return "N/A"; // Handle empty/null values

        const isPercentage =
          typeof text === "string" && text.trim().endsWith("%");

        return (
          <div className="text-nowrap">{isPercentage ? text : `₹ ${text}`}</div>
        );
      },
    },
    {
      title: "Final Price",
      dataIndex: "final_price",
      key: "final_price",
      render: (text) =>
        text !== "" ? <div className="text-nowrap">₹ {text}</div> : "N/A",
    },
  ];

  const filterDataByDate = (data, dateRange) => {
    if (!dateRange || dateRange.length < 2) return data;

    const startDate = new Date(dateRange[0]).setHours(0, 0, 0, 0);
    const endDate = new Date(dateRange[1]).setHours(23, 59, 59, 999);

    return data.filter((item) => {
      const createdAt = new Date(item.patient_details.created_at).setHours(
        0,
        0,
        0,
        0
      );

      return createdAt >= startDate && createdAt <= endDate;
    });
  };

  useEffect(() => {
    if (associatedLabDetail?.associated_patient_details?.length > 0) {
      const filteredData = filterDataByDate(
        associatedLabDetail?.associated_patient_details,
        dateRange
      );
      setFilteredPatientDetail(filteredData);
    }
  }, [dateRange]);

  useEffect(() => {
    if (associatedLabDetail?.associated_patient_details?.length > 0) {
      setFilteredPatientDetail(associatedLabDetail?.associated_patient_details);
    }
  }, [associatedLabDetail]);

  useEffect(() => {
    if (filteredPatientDetail.length > 0) {
      let totalSAP = 0;
      let totalDiscount = 0;
      let totalFinalAmount = 0;
      filteredPatientDetail.forEach(
        ({ total_test_price, total_discount, total_final_price }) => {
          totalSAP += total_test_price;
          totalDiscount += total_discount;
          totalFinalAmount += total_final_price;
        }
      );
      setTotalAmounts({
        totalSAP,
        totalDiscount,
        totalFinalAmount,
      });
    }
  }, [filteredPatientDetail]);

  const headers = [
    { label: "S.No.", key: "S_No" },
    { label: "Patient ID", key: "Patient_ID" },
    { label: "Patient Name", key: "Patient_Name" },
    { label: "Reg. Date", key: "Reg_Date" },
    { label: "Ref Doctor", key: "Ref_Doctor" },
    { label: "Test Name", key: "Tests" },
    { label: "MRP", key: "MRP" },
    { label: "Discount", key: "Discount" },
    { label: "Final MRP", key: "Final_MRP" },
  ];

  const csvData = useMemo(() => {
    if (!associatedLabDetail?.associated_patient_details) return [];
    return associatedLabDetail.associated_patient_details.map(
      (record, index) => ({
        S_No: index + 1,
        Patient_ID: record?.patient_uid || "N/A",
        Patient_Name: record?.patient_details?.patient_name || "N/A",
        Reg_Date: record?.patient_details?.created_at
          ? moment(record.patient_details.created_at).format("DD-MM-YYYY")
          : "N/A",
        Ref_Doctor: record?.reffered_doc || "N/A",
        Tests:
          record?.testArr?.map((test) => test?.test_name || "N/A") || "N/A",
        MRP: record?.total_test_price,
        Discount: record?.total_discount,
        Final_MRP: record?.total_final_price,
      })
    );
  }, [associatedLabDetail]);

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
      title: "Patient Details",
      key: "patient_details",

      render: (_, record) => (
        <>
          <div className="text-[.9rem]">
            <p>Report UID: {record?.report_uid || "N/A"}</p>

            <p className="text-nowrap">
              Patient UID: {record?.patient_details.patient_uid || "N/A"}
            </p>
            <h1 className="font-bold">
              {record?.patient_details.patient_name || "N/A"}{" "}
            </h1>
            <p>
              {record?.patient_details.gender || "N/A"} /{" "}
              {record?.patient_details.age || "N/A"} Years
            </p>
            <p>Mobile : {record?.patient_details.mobile || "N/A"}</p>
          </div>
        </>
      ),
    },
    {
      title: "Test Details",
      dataIndex: "test_details",
      key: "test_details",
      render: (record) => (
        <div className="flex flex-col">
          {/* <div className="font-semibold">Test Count: {record.length}</div> */}

          <div className="pl-1 mt-1">
            <ol className="list-decimal pl-3">
              {record.map((test, i) => (
                <li key={i}>{test.test}</li>
              ))}
            </ol>
          </div>
        </div>
      ),
    },
    {
      title: "Sample Processing Log",
      dataIndex: "sample_processing_log",
      key: "sample_processing_log",
      render: (record) => (
        <div className="text-[.9rem]">
          <p className="w-80">
            Sample Collected at:{" "}
            <span className="ml-1">
              {record?.sample_collected_at ? record.sample_collected_at : ""}
            </span>
          </p>
          <p>
            Registered On:{" "}
            {record?.patient_registered_on
              ? moment(record.patient_registered_on).format("YYYY-MM-DD")
              : ""}
          </p>
          <p>
            Sample Collected on:{" "}
            {record?.sample_collected_on
              ? moment(record.sample_collected_on).format("YYYY-MM-DD")
              : ""}
          </p>
          <p>
            Report Released on:{" "}
            {/* {record?.report_released_on
              ? moment(record.report_released_on).format("YYYY-MM-DD") || ""
              : ""} */}
            <span className="gray-text">

              {record?.sample_processing_log?.report_released_on ===
                "on hold" ||
                !moment(
                  record?.sample_processing_log?.report_released_on?.split(
                    " "
                  )[0],
                  "YYYY-MM-DD",
                  true
                ).isValid()
                ? "Unreleased"
                : `${moment(
                  record?.sample_processing_log?.report_released_on?.split(
                    " "
                  )[0]
                ).format("DD/MM/YYYY")} ${record?.sample_processing_log?.report_released_on?.split(
                  " "
                )[1] || ""
                }`}
            </span>

          </p>
        </div>
      ),
    },
    {
      title: "Report Status",
      dataIndex: "b2c_status",
      key: "b2c_status",

      render: (text) => {
        if (text === "PENDING") {
          return <AwaitedBadge title="Pending" />;
        } else if (text === "FINAL") {
          return <SuccessBadge title="Final" />;
        } else if (text === "INPROGRESS") {
          return <WarnBadge title="Interim" />;
        } else {
          return <AwaitedBadge title="NA" />;
        }
      },
    },
    {
      title: "Report Preview",
      render: (_, record) => (
        <div className="flex justify-center items-center">
          <Link
            to={"/newreport"}
            state={{
              report_uid: record.report_uid,
              patient_uid: record.patient_details.patient_uid,
              patient_name: record.patient_details.patient_name,
              sample_processing_log: record.sample_processing_log,
              report_status: record.b2c_status,
            }}
          >
            <img src={ReportPreviewIcon} alt="" />
          </Link>
        </div>
      ),
    },
  ];

  const items = [
    {
      key: "1",
      label: "Test Preview",
      children: isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        <>
          <Table
            columns={testPreviewColumns}
            dataSource={testDetails}
            pagination={{
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
            }}
            onChange={(newPagination) =>
              setTestPreviewPagination(newPagination)
            }
          />
          <div className="flex justify-end mt-2 gap-2 mb-2">

          <PDFDownloadLink
            document={
              <AssociatedLabTestDetailPdf
              data={testDetails}
                decodedToken={decodedToken}
                center_name={labDetails?.lab_details?.lab_name}
                />
              }
              fileName="LabTestDetail.pdf"
              >
            
              <Button
                title={ "Download Test List PDF"}
                
                className="rounded-lg px-4  bg-[#15C2D5] text-white"
                />
          
          </PDFDownloadLink>
                </div>
        </>
      ),
    },
    {
      key: "2",
      label: "Patient Detail",
      children: isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        <div>
          <Table
            columns={LabassociatedPatientDetail}
            dataSource={filteredPatientDetail}
            pagination={associatedLabPagination}
            onChange={(newPagination) =>
              setAssociatedLabPagination(newPagination)
            }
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
                    <Table.Summary.Cell index={4}>Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={5}>
                      ₹ {totalSAP}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6}>
                      ₹ {totalDiscount}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={7}>
                      ₹ {totalFinalAmount}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                </>
              );
            }}
            rowClassName={(record) =>
              record.is_considered && "bg-gray-100 cursor-not-allowed"
            }
          />
          {filteredPatientDetail.length > 0 && (
            <div className="flex justify-end mt-2 gap-2 mb-2">
              {associatedLabDetail?.associated_patient_details && (
                <>
                  <CSVLink
                    data={csvData}
                    headers={headers}
                    filename={`${
                      labDetails?.lab_details?.lab_name || "Associated Lab"
                    }_Patient_Details_${moment().format("DD-MM-YYYY")}.csv`}
                    className="rounded-lg px-4 py-3 bg-[#15C2D5] text-white hover:text-white"
                  >
                    Download CSV
                  </CSVLink>

                  <PDFDownloadLink
                    document={
                      <AssociatedLabPatientDetailPdf
                        data={csvData}
                        decodedToken={decodedToken}
                        center_name={labDetails?.lab_details?.lab_name}
                        dateRange={`${moment(
                          associatedLabDetail?.associated_patient_details[0]
                            ?.created_at
                        ).format("DD-MM-YYYY")} To ${moment(
                          associatedLabDetail?.associated_patient_details[
                            associatedLabDetail?.associated_patient_details
                              ?.length - 1
                          ]?.created_at
                        ).format("DD-MM-YYYY")}`}
                        totalSAP={totalAmounts.totalSAP}
                        totalDiscount={totalAmounts.totalDiscount}
                        totalFinalAmount={totalAmounts.totalFinalAmount}
                      />
                    }
                    fileName="Patient_Report.pdf"
                  >
                    {({ loading }) => (
                      <Button
                        title={loading ? "Generating PDF..." : "Download PDF"}
                        disabled={loading}
                        className="rounded-lg px-4  bg-[#15C2D5] text-white"
                      />
                    )}
                  </PDFDownloadLink>
                </>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "3",
      label: "Publish Report",
      children: error ? (
        <p className="text-red-500">Error fetching report: {error}.</p>
      ) : loading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : patientReport ? (
        <Table
          dataSource={patientReport}
          columns={columns}
          onChange={(newPagination) => setTestPreviewPagination(newPagination)}
          className="mt-5"
        />
      ) : (
        <p>No report data available.</p>
      ),
    },
  ];

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  const onAddNewTests = async () => {
    setIsLoading(true);

    try {
      if (listOfSelectedTests.length) {
        const postData = {
          center_uid: labDetails?.lab_details?.uid,
          testData: listOfSelectedTests,
        };

        const { data } = await axiosInstance.post(ADD_MORE_TESTS, postData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          notify();
          getAssociatedLabDetail();
        } else {
          console.log(data);
          errorNotify();
        }
      } else {
        // addTestNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setListOfSelectedTests([]);
      setIsLoading(false);
    }
  };

  return (
    <div className="px-8 bg-white pt-4">
      <div className="flex gap-4 items-center">
        <p className="font-bold text-lg">
          {labDetails?.lab_details?.lab_name || "No Name"}
        </p>
        <EditOutlined className="text-lg cursor-pointer hover:text-primary" onClick={() => setIsOpen(true)} />
      </div>
      <HorizontalLine />
      {isLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Lab details Loading
          </Spin>
        </div>
      ) : (
        <>
          <Table
            columns={labDetailsTableColumn}
            dataSource={[centerDetails]}
            rowKey="lab_center_uid"
            className="mt-4"
            rowClassName={"bg-[#eefbff] hover:bg-[#eefbff]"}
            pagination={false}
            rowHoverable={false}
          />
          <div>
            <Tabs
              defaultActiveKey="1"
              items={items}
              className="flex-grow py-2"
              tabBarExtraContent={
                <>
                  {activeTabKey === "2" && (
                    <RangePicker
                      onChange={(dates) => {
                        if (dates && dates.length === 2) {
                          setDateRange(dates);
                        } else {
                          setDateRange(null);
                        }
                      }}
                      className="border rounded-none border-gray-400 mr-4"
                    />
                  )}
                  {activeTabKey === "1" && (
                    <div className="pb-2">
                      <ButtonWithIcon
                        title={"Add More Tests"}
                        onClick={() => { isCenterLab ? setIsAddCenterTestModalOpen(true) : setSelectTestModalIsOpen(true) }}
                        image={<PlusOutlined />}
                      />
                    </div>
                  )}
                </>
              }
              onChange={(key) => setActiveTabKey(key)}
            />
          </div>
        </>
      )}
      <SelectTestAndPriceModal
        selectTestModalIsOpen={selectTestModalIsOpen}
        setSelectTestModalIsOpen={() => {
          setSelectTestModalIsOpen(false);
          onAddNewTests();
        }}
        listOfSelectedTests={listOfSelectedTests}
        setListOfSelectedTests={setListOfSelectedTests}
        authToken={authToken}
      />
      <AddNewTestsModal
        selectTestModalIsOpen={isAddCenterTestModalOpen}
        setSelectTestModalIsOpen={setIsAddCenterTestModalOpen}
        authToken={authToken}
        alreadyExistedTest={associatedLabDetail?.test_details?.map(test => test.test_uid)}
        center_uid={labDetails?.lab_details?.uid}
        getAssociatedLabDetail={getAssociatedLabDetail}
      />
      <EditAssociatedLab
        errorNotify={errorNotify}
        authToken={authToken}
        decodedToken={decodedToken}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        getLabApi={getAssociatedLabDetail}
        centerDetails={centerDetails}
        setCenterDetails={setCenterDetails}
        lab_center_uid={associatedLabDetail?.center_details?.lab_center_uid}
        testDetails={testDetails}
        setTestDetails={setTestDetails}
      />
    </div>
  );
};

export default AssociatedLabWithoutIdDetail;
