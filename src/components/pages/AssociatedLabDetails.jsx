import { useCallback, useEffect, useMemo, useState } from "react";
// import StarLabLogo from "../../assets/img/star-labs.png";
// import Title from "../UI/patiententry/Title";
import { Table, Modal, Tabs, DatePicker, Spin } from "antd";
import HorizontalLine from "../Universal/HorizontalLine";
// import EditPng from "../../assets/img/edit.png";
// import CollapseBtn from "../../assets/img/collapsebutton.png";
// import styled from "styled-components";
import Button from "../Universal/Button";
import SearchTable from "../Universal/SearchTable";
import { useSelector } from "react-redux";
import {axiosInstance} from '@config/axiosconfig'
import { FETCH_ASSOCIATED_LAB_DETAILS, imageURL } from "../../config";
import { useLocation } from "react-router-dom";
import FaviconColor from "../../assets/img/Favicon-color.png";
// import { render } from "react-dom";
import moment from "moment";
import ExportToCSVModal from "../Universal/ExportToCSVModal";
import { CSVLink } from "react-csv";
import { toast } from "react-toastify";

// const Select = styled.select`
//   border: 1px solid black;
//   border-radius: 20px;
//   padding-left: 10px;
//   width: 130px;

//   &:focus {
//     outline: none;
//   }
// `;

const { RangePicker } = DatePicker;

const AssociatedLabDetails = () => {
  const [open, setOpen] = useState(false);
  const [associatedLabDetail, setAssociatedLabDetail] = useState(null);
  const [centerDetail, setCenterDetail] = useState(null);
  const location = useLocation();
  const [showExportToCSVModal, setShowExportToCSVModal] = useState(false);

  const { labDetails } = location.state || {};
  const authToken = useSelector((state) => state.userInfo?.data || "");
  const [testPreviewPagination, setTestPreviewPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const [associatedLabPagination, setAssociatedLabPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [filteredPatientDetail, setFilteredPatientDetail] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [activeTabKey, setActiveTabKey] = useState("1");
  const [getIsLoading, setIsLoading] = useState(false);

  const getAssociatedLabDetail = useCallback(async () => {
    setIsLoading(true);
    if (!labDetails || !authToken) return;

    try {
      const { data } = await axiosInstance.get(FETCH_ASSOCIATED_LAB_DETAILS, {
        params: {
          in_theranize: labDetails?.in_theranize || "",
          center_uid: labDetails?.lab_details?.uid || "",
        },
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data?.status) {
        setAssociatedLabDetail(data?.data || null);
        setCenterDetail(data?.data?.center_details || null);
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
      title: "Patient ID & Name",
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
      title: "MRP",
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
      render: (text) =>
        text !== undefined ? (
          <div className="text-nowrap">₹ {text}</div>
        ) : (
          "N/A"
        ),
    },
    {
      title: "Final MRP",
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
      key: "lab_center_uid",
    },
    {
      title: "Lab Center Name",
      dataIndex: "lab_center_name",
      key: "lab_center_name",
    },
    {
      title: "Address",
      dataIndex: "lab_center_address",
      key: "lab_center_address",
    },
    {
      title: "Contact Person Name",
      dataIndex: "contact_person_name",
      key: "contact_person_name",
      render: (text) => text || "N/A",
    },
    {
      title: "Mobile Number",
      dataIndex: "mobile",
      key: "mobile",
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
      title: "Test Code",
      dataIndex: "test_uid",
      key: "test_uid",
      render: (text) => (text !== "" ? text : "N/A"),
    },
    {
      title: "Test Name",
      dataIndex: "test_name",
      key: "test_name",
      render: (text) => (text !== "" ? text : "N/A"),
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
      render: (text) =>
        text !== "" ? <div className="text-nowrap">₹ {text}</div> : "N/A",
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
    if (associatedLabDetail?.associated_patient_details) {
      const filteredData = filterDataByDate(
        associatedLabDetail?.associated_patient_details,
        dateRange
      );
      setFilteredPatientDetail(filteredData);
    }
  }, [associatedLabDetail, dateRange]);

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
          record?.testArr?.map((test) => test?.test_name || "N/A").join(", ") ||
          "N/A",
        MRP: record?.total_test_price || "N/A",
        Discount: record?.total_discount || "N/A",
        Final_MRP: record?.total_final_price || "N/A",
      })
    );
  }, [associatedLabDetail]);

  const items = [
    {
      key: "1",
      label: "Test Preview",
      children: getIsLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        <Table
          columns={testPreviewColumns}
          dataSource={associatedLabDetail?.test_details || []}
          pagination={testPreviewPagination}
          onChange={(newPagination) => setTestPreviewPagination(newPagination)}
        />
      ),
    },
    {
      key: "2",
      label: "Associated Lab Patient Detail",
      children: getIsLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        <div>
          <Table
            columns={LabassociatedPatientDetail}
            dataSource={
              filteredPatientDetail
                ? filteredPatientDetail
                : associatedLabDetail?.associated_patient_details || []
            }
            pagination={associatedLabPagination}
            onChange={(newPagination) =>
              setAssociatedLabPagination(newPagination)
            }
          />
          <div className="flex justify-end mt-2">
            {associatedLabDetail?.associated_patient_details && (
              <CSVLink
                data={csvData}
                headers={headers}
                filename={`${
                  labDetails?.lab_details?.lab_name || "Associated Lab"
                }  Patient Details  ${moment().format("DD-MM-YYYY")}`}
                className="rounded-lg px-4 py-2 bg-[#15C2D5]  text-white hover:text-white"
              >
                Download CSV
              </CSVLink>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="px-8 bg-white">
      <div className="flex gap-4 items-center">
        <img
          src={
            `${imageURL}/${labDetails?.lab_details?.lab_profile || ""}` ||
            FaviconColor
          }
          className="h-10 object-contain"
          alt="Logo"
        />
        <p className="font-bold text-lg">
          {labDetails?.lab_details?.lab_name || "No Name"}
        </p>
      </div>
      <HorizontalLine />
      {getIsLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Lab details Loading
          </Spin>
        </div>
      ) : (
        <>
          <Table
            columns={labDetailsTableColumn}
            dataSource={centerDetail ? [centerDetail] : []}
            rowKey="lab_center_uid"
            className="mt-4"
            rowClassName={"bg-[#eefbff] hover:bg-[#eefbff]"}
            pagination={false}
            rowHoverable={false}
          />
          <Tabs
            defaultActiveKey="1"
            items={items}
            className="mt-4"
            tabBarExtraContent={
              activeTabKey === "2" && (
                <RangePicker
                  onChange={(dates) => {
                    if (dates && dates.length === 2) {
                      setDateRange(dates);
                    } else {
                      setDateRange(null);
                    }
                  }}
                  className="border rounded-none border-gray-400"
                />
              )
            }
            onChange={(key) => setActiveTabKey(key)}
          />
        </>
      )}

      <Modal
        title="Test & Price List Preview"
        centered
        open={open}
        cancelButtonProps={{ style: { display: "none" } }}
        width="90%"
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => setOpen(false)}
      >
        <HorizontalLine />
        <div className="mt-4">
          <SearchTable columns={testPreviewColumns} dataSource={[]} />
        </div>

        <div className="mt-4 flex justify-end">
          <Button title="Update" />
        </div>
      </Modal>
      <ExportToCSVModal
        open={showExportToCSVModal}
        close={() => setShowExportToCSVModal(false)}
        filename={`Associated Lab Patient Details${moment().format(
          "DD-MM-YYYY"
        )}`}
        data={csvData}
        headers={headers}
      />
    </div>
  );
};

export default AssociatedLabDetails;
