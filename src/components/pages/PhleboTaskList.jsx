import { useState, useEffect, useCallback } from "react";
import { Table, Button, Tabs, Modal, Tooltip } from "antd";
import {
  DownOutlined,
  PhoneOutlined,
  QuestionCircleOutlined,
  UpOutlined,
  UserOutlined,
} from "@ant-design/icons";
import moment from "moment";
import { useSelector } from "react-redux";
import {axiosInstance} from '@config/axiosconfig'
import "tailwindcss/tailwind.css";
import {
  FETCH_INHOUSE_PHLEBO_TASK_ASSIGNMENT_LOG,
  FETCH_PHLEBO_TASK_ASSIGNMENT_LOG,
} from "../../config";
import AskQuestion from "../../assets/icons/ask-question.svg";
import HorizontalLine from "../Universal/HorizontalLine";

const PhlebotomistTaskAssignmentLog = () => {
  const [inhouseData, setInhouseData] = useState([]);
  const [mobileData, setMobileData] = useState([]);

  const [modalData, setModalData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    moment().format("YYYY-MM-DD")
  );
  const [openDropdown, setOpenDropdown] = useState(null);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [isModalVisible, setIsModalVisible] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [inhouseResponse, mobileResponse] = await Promise.all([
        axiosInstance.get(FETCH_INHOUSE_PHLEBO_TASK_ASSIGNMENT_LOG, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        axiosInstance.get(FETCH_PHLEBO_TASK_ASSIGNMENT_LOG, {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

      const filterDataByDate = (data) =>
        data.filter((item) =>
          [
            ...(item.tests_details?.inHouse || []),
            ...(item.tests_details?.outLab || []),
          ].some((test) => moment(test.date).isSame(selectedDate, "day"))
        );

      setInhouseData(filterDataByDate(inhouseResponse.data.data || []));
      setMobileData(filterDataByDate(mobileResponse.data.data || []));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [authToken, selectedDate]);

  const showModal = (clinicalData) => {
    setModalData(clinicalData);
    setIsModalVisible(true);
  };

  // console.log(inhouseData)

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns = [
    {
      title: "SNo.",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Patient Details",
      render: (_, record) => (
        <div>
          <div className="text-black font-bold">
            {record?.patient_details.name}
          </div>
          <div>Patient ID: {record?.patient_details.uid}</div>
          <div>
            DOB: {moment(record?.patient_details.dob).format("DD/MM/YYYY")}
          </div>
          <div>
            Age/Gender: {record?.patient_details.age}/
            {record?.patient_details.gender}
          </div>
          <p>
            <PhoneOutlined /> {record?.patient_details.mobile}
          </p>
          <div className="pt-2">
            <UserOutlined /> {record?.phlebo_details.phlebo_username}
          </div>
          <p className="gray-text text-nowrap">
            Phelebo ID: ({record.phlebo_details.phlebotomist_uid})
          </p>
        </div>
      ),
    },
    {
      title: "Test Details",
      render: (_, record) => {
        const allTests = [
          ...(record.tests_details?.inHouse?.map((test) => ({
            ...test,
            label: "B2C",
          })) || []),
          ...(record.tests_details?.outLab?.map((test) => ({
            ...test,
            label: "B2B",
          })) || []),
        ];
        const isDropdownOpen = openDropdown === record.report_id;

        return (
          <div>
            <ol
              style={{
                listStyle: "decimal",
                marginLeft: "20px",
                paddingLeft: "20px",
              }}
            >
              {allTests
                .slice(0, isDropdownOpen ? allTests.length : 3)
                .map((test) => (
                  <li key={test.test_uid}>
                    {" "}
                    {test.testname}{" "}
                    <span className="gray-text">({test.label}) </span>
                  </li>
                ))}
            </ol>
            {allTests.length > 3 && (
              <Button
                type="link"
                onClick={() =>
                  setOpenDropdown(isDropdownOpen ? null : record.report_id)
                }
              >
                {isDropdownOpen ? (
                  <div className="gray-text">
                    See Less <UpOutlined />
                  </div>
                ) : (
                  <div className="gray-text">
                    See More <DownOutlined />
                  </div>
                )}
              </Button>
            )}
          </div>
        );
      },
    },
    {
      title: "Sample Collected",
      render: (_, record) => {
        const allTests = [
          ...(record.tests_details?.inHouse || []),
          ...(record.tests_details?.outLab || []),
        ];
        const isDropdownOpen = openDropdown === record.key;

        return (
          <ul>
            {allTests
              .slice(0, isDropdownOpen ? allTests.length : 3)
              .map((test) => (
                <li key={test.test_uid}>
                  <div
                    className={`border-[1px] px-2 py-1 m-2 rounded-full text-sm w-24 text-center ${
                      test.sample_status === "REJECTED"
                        ? "border-red-500 text-red-500"
                        : test.sample_status === "ACCEPTED"
                        ? "border-green-500 text-green-500"
                        : "border-gray-500 text-gray-500"
                    }`}
                  >
                    {test.sample_status || "Awaited"}
                  </div>
                </li>
              ))}
          </ul>
        );
      },
    },
    {
      title: "Time Stamp",
      // render: (_, record) => {
      //   const allTests = [
      //     ...(record.tests_details?.inHouse || []),
      //     ...(record.tests_details?.outLab || []),
      //   ];
      //   const isDropdownOpen = openDropdown === record.key;

      //   return (
      //     <ul>
      //       {allTests
      //         .slice(0, isDropdownOpen ? allTests.length : 3)
      //         .map((test) => (
      //           <li key={test.test_uid}>
      //             {moment(test.time_stamp).format("hh:mm A") || "Not Available"}
      //           </li>
      //         ))}
      //     </ul>
      //   );
      // },
      render: (_, record) => (
        <>
          {/* <p>Date : {moment(record.phlebo_details.samplecollected_date.split(' ')[0]).format("DD/MM/YYYY")}</p> */}
          <p>
            Time : {record.phlebo_details.samplecollected_date.split(" ")[1]}
          </p>
        </>
      ),
    },
    {
      title: "Uploaded Sample ID",
      render: (_, record) => (
        <p className="font-semibold">
          <span className="gray-text">Sample ID :</span>{" "}
          {record.sample_uid || "Not Available"}
        </p>
      ),
    },
    {
      title: "Patient's Clinical History",
      render: (_, record) => {
        const clinicalData = record.patient_clinical_history
          .flatMap((item) => Object.values(item.clinical_data))
          .map((data, index) => {
            const question = data.quesion;
            const answer =
              data.answer === "1" ? "Yes" : data.answer === "0" ? "No" : "N/A";
            const refNote = data.ref_note ? `Note: ${data.ref_note}` : null;

            return {
              index,
              question,
              answer,
              refNote,
            };
          });

        return (
          <img
            src={AskQuestion}
            alt=""
            onClick={() => showModal(clinicalData)}
            className="cursor-pointer mx-auto"
          />
        );
      },
    },
  ];

  return (
    <div className="p-4 bg-white">
      <h1 className="text-2xl font-semibold mb-4">
        Phlebotomy Task Log
      </h1>

      <Tabs
        defaultActiveKey="1"
        items={[
          {
            key: "1",
            label: "Inhouse Phlebotomist",
            children: (
              <div>
                <div className="mb-4">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="p-2 border rounded"
                  />
                </div>
                <Table
                  columns={columns}
                  dataSource={inhouseData}
                  pagination={{ pageSize: 5 }}
                />
              </div>
            ),
          },
          // {
          //   key: "2",
          //   label: "Mobile Phlebotomist",
          //   children: (
          //     <div>
          //       <div className="mb-4">
          //         <input
          //           type="date"
          //           value={selectedDate}
          //           onChange={(e) => setSelectedDate(e.target.value)}
          //           className="p-2 border rounded"
          //         />
          //       </div>
          //       <Table
          //         columns={columns}
          //         dataSource={mobileData}
          //         pagination={{ pageSize: 5 }}
          //       />
          //     </div>
          //   ),
          // },
        ]}
      />

      <Modal
        title="Patient Clinical History"
        open={isModalVisible}
        cancelButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setIsModalVisible(false);
          setModalData([]);
        }}
        width={"50%"}
      >
        <HorizontalLine />
        <div className="flex flex-col gap-4">
          {modalData.length ? (
            modalData.map((item) => (
              <div key={item.index} className="border-l-2 border-primary ps-2">
                <p>
                  <strong>Q:</strong> {item.question}
                </p>
                <p>
                  <strong>A:</strong> {item.answer}
                </p>
                {item.refNote && <p>{item.refNote}</p>}
              </div>
            ))
          ) : (
            <p className="mt-4">No Patient Clinical History Found</p>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default PhlebotomistTaskAssignmentLog;
