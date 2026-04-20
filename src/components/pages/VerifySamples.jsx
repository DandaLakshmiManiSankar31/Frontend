import React, { useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import Label from "../styled/Label";
import { Input } from "../styled/StyledComponents";
import CommunicatePng from "../../assets/img/communicate.svg";
import Button from "../Universal/Button";
import { Table } from "antd";
import styled from "styled-components";
import { BarcodeOutlined } from "@ant-design/icons";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {axiosInstance} from '@config/axiosconfig'
import { VERIFY_SAMPLE_BY_ACCESSION } from "../../config";
import ThreeToggleTabHorizontal from "../Universal/ThreeToggleTabHorizontal";
import { jwtDecode } from "jwt-decode";
import {
  AwaitedBadge,
  DangerBadge,
  SuccessBadge,
} from "../Universal/AntBadges";
import moment from "moment";

const Div = ({ children }) => {
  return <div className="bg-[#F3FCFF] p-2 rounded-md">{children}</div>;
};

const InputWithIcon = styled.div`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 0px 10px;
  width: 340px;
  height: 48px;
`;

const VerifySamples = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const location = useLocation();
  const [rejectionModal, setRejectionModal] = useState({
    open: false,
    test_uid: "",
  });
  const [sampleData, setSampleData] = useState([]);
  const [patientDetails, setPatientDetails] = useState({});
  const [decodedToken, setDecodedToken] = useState({});
  const { accession_task_uid, report_uid } = location.state || {};
  const [sampleUid, setSampleUid] = useState("");

  const getSampleDetails = async () => {
    try {
      const { data } = await axiosInstance.get(
        `${VERIFY_SAMPLE_BY_ACCESSION}?accession_uid=${accession_task_uid}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setSampleData({
          accessionData: data.data.accession_status,
          testDetails: data.data.test_details.map((test) => {
            return {
              ...test,
              key: test.testuid,
            };
          }),
        });
        setPatientDetails(data.data.patient_details);
        setSampleUid(data.data.sample_uid);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const columns = [
    {
      title: "S.no.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Investigation",
      render: (_, record) => <p>{record.testname}</p>,
    },
    {
      title: "Sample Consideration",
      render: (_, record) => (
        <ThreeToggleTabHorizontal
          status={sampleData.accessionData[record.testuid]}
          token={authToken}
          getSampleDetails={getSampleDetails}
          rejectionModal={rejectionModal}
          setRejectionModal={setRejectionModal}
          data={{
            accession_uid: accession_task_uid,
            patient_uid: patientDetails?.patient_uid,
            test_uid: record.testuid,
            report_uid,
            investigation_type: "TEST", // when package comes with mobile phlebo then make it dynamic
            sample_reviewer_uid: decodedToken.user_uid,
          }}
        />
      ),
    },
    {
      title: "Sample Status",
      render: (_, record) => (
        <>
          {sampleData.accessionData[record.testuid] === "AWAITED" ? (
            <AwaitedBadge text={"Awaited"} />
          ) : sampleData.accessionData[record.testuid] === "ACCEPTED" ? (
            <SuccessBadge text={"Accepted"} />
          ) : (
            <DangerBadge text={"Rejected"} />
          )}
        </>
      ),
    },
    // {
    //     title: "Lab Tech. Note"
    // }
  ];

  useEffect(() => {
    if (authToken) {
      getSampleDetails();
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  return (
    <div className="px-8 bg-white">
      <Title title={"Patient Details"} />
      <HorizontalLine />

      <div className="flex gap-4">
        <div className="flex-grow">
          <Label title={"Patient ID"} />
          <Div>{patientDetails?.patient_uid}</Div>
        </div>
        <div className="flex-grow">
          <Label title={"Patient Name"} />
          <Div>{patientDetails?.patient_name}</Div>
        </div>
        <div className="flex-grow">
          <Label title={"D.O.B"} />
          <Div>{moment(patientDetails?.dob).format("DD/MM/YYYY")}</Div>
        </div>
        <div className="flex-grow">
          <Label title={"Gender"} />
          <Div>{patientDetails?.gender}</Div>
        </div>
        <div className="flex-grow">
          <Label title={"Age"} />
          <Div>{patientDetails?.age}</Div>
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Address"} />
          <Div>
            {patientDetails?.street_address}, {patientDetails?.city},{" "}
            {patientDetails?.district}, {patientDetails?.state},{" "}
            {patientDetails?.pincode}
          </Div>
        </div>
        <div className="flex-grow">
          <Label title={"Mobile Number"} />
          <Div>{patientDetails?.mobile}</Div>
        </div>
      </div>

      <div className="flex gap-16 mt-8">
        <div className="flex-grow">
          <Label title={"Test Sample ID :"} />
          {/* <Input placeholder='Enter Sample ID' /> */}
          <InputWithIcon className="flex gap-2 items-center">
            <input
              type="text"
              name=""
              id=""
              className="outline-none border-0 flex-grow bg-transparent"
              value={sampleUid || "Not Found"}
              disabled
            />
            <BarcodeOutlined className="text-lg" />
          </InputWithIcon>
        </div>
      </div>

      <Table
        className="mt-4"
        columns={columns}
        dataSource={sampleData.testDetails}
        pagination={false}
      />

      {/* <p className='mt-8 text-base text-tertiary'>Select the person you want to send this note</p>

            <div className="flex gap-4 mt-4">
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Patient</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Admin</p>
                        <p className='text-sm text-tertiary'>lab malik</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Center Admin</p>
                        <p className='text-sm text-tertiary'>Star Lab</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Pathologist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Phlebotomist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Front Desk</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end my-4">
                <Button title={"Send"} />
            </div> */}
    </div>
  );
};

export default VerifySamples;
