import React, { useState } from "react";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  UndoOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
} from "@ant-design/icons";
import {
  ACCEPT_TEST_SAMPLES_BY_TECHNICIAN,
  REFRESH_TEST_SAMPLES_BY_TECHNICIAN,
} from "../../config";
import { toast } from "react-toastify";
import { axiosInstance } from "@config/axiosconfig";
import { Spin } from "antd";
import RejectionSampleByTech from "../UI/rejectionSamples/RejectionSampleByTech";

const acceptNotify = () => toast.success("Sample Accepted!");
const awaitNotify = () => toast.warn("Sample Awaited!");
const errorNotify = () => toast.error("Something went wrong, Try again later!");

const ThreeToggleTab = ({
  onChange,
  patient_uid,
  test_uid,
  report_uid,
  lab_uid,
  fetchReportDetails,
  lab_tech_status,
  accession_status,
  token,
  rejectionModal,
  setRejectionModal,
  phlebo_uid,
  patient_registered_at,
  enable_acception,
  investigation_type,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const formData = new FormData();

  formData.append("patient_uid", patient_uid);
  formData.append("test_uid", test_uid);
  formData.append("report_uid", report_uid);
  formData.append("investigation_type", investigation_type);

  const acceptSample = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.post(
        ACCEPT_TEST_SAMPLES_BY_TECHNICIAN,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data.status) {
        fetchReportDetails(lab_uid);
        acceptNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const refreshSample = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.post(
        REFRESH_TEST_SAMPLES_BY_TECHNICIAN,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (data.status) {
        fetchReportDetails(lab_uid);
        awaitNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <Spin />;
  }

  return (
    <div>
      {accession_status === "ACCEPTED" && enable_acception ? (
        <div className="bg-secondary text-xl rounded-full flex flex-col gap-3 p-2 w-fit h-fit text-tertiary">
          {lab_tech_status === "ACCEPTED" ? (
            <CheckCircleFilled className={`rounded-full text-primary`} />
          ) : (
            <CheckCircleOutlined
              className={`rounded-full cursor-pointer`}
              onClick={acceptSample}
            />
          )}

          {lab_tech_status === "REJECTED" ? (
            <CloseCircleFilled className={`rounded-full text-red-600`} />
          ) : (
            <CloseCircleOutlined
              className={`rounded-full cursor-pointer`}
              onClick={onChange}
            />
          )}
          {/* <CloseCircleOutlined className='rounded-full cursor-pointer'  /> */}

          <UndoOutlined
            className="rounded-full cursor-pointer"
            onClick={refreshSample}
          />
        </div>
      ) : (
        <div className="bg-[#D5D5D5] text-xl rounded-full flex flex-col gap-3 p-2 w-fit h-fit text-tertiary">
          <CheckCircleOutlined className={`rounded-full`} />
          <CloseCircleOutlined className="rounded-full " />
          <UndoOutlined className="rounded-full" />
        </div>
      )}

      <RejectionSampleByTech
        rejectionModal={rejectionModal}
        setRejectionModal={setRejectionModal}
        otherData={{
          lab_uid: patient_registered_at,
          patient_uid: patient_uid,
          report_uid,
          phlebo_uid,
          patient_registered_at,
          test_uid,
        }}
        fetchReportDetails={fetchReportDetails}
        investigation_type={investigation_type}
      />
    </div>
  );
};

export default ThreeToggleTab;
