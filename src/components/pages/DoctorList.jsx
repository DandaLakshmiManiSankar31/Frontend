import React, { useEffect, useState, useMemo } from "react";
import { Table, Spin, Modal, Switch } from "antd";
import { useSelector } from "react-redux";
import Delete from "../../assets/icons/delete.svg";
import { doctorListActions } from "../../store/getDoctorsSlice";
import { axiosInstance } from "@config/axiosconfig";
import {
  DELETE_DOCTOR,
  EDIT_LAB_REFFER_DOCTOR,
  GET_LAB_AREAS,
  GET_LAB_DOCTORS,
} from "../../config";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import { useDispatch } from "react-redux";
import {
  SettingOutlined,
  PhoneOutlined,
  MailOutlined,
  EditFilled,
} from "@ant-design/icons";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import Button from "../Universal/Button";
import { Link } from "react-router-dom";
import SearchTable from "../Universal/SearchTable";
import ExportToCSVModal from "../Universal/ExportToCSVModal";
import { CSVLink } from "react-csv";

const Input = styled.input`
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const Select = styled.select`
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 14px 14px;
`;

const DoctorList = () => {
  // const doctors = useSelector((state) => state.doctorList.data);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [decodedToken, setDecodedToken] = useState({});
  const [data, setData] = useState([]);
  const [areaData, setAreaData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [updateIsLoading, SetUpdateIsLoading] = useState(false);
  const [toggleIsLoading, setToggleIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [showExportToCSVModal, setShowExportToCSVModal] = useState(false);
  const [updatedData, setUpdatedData] = useState({
    lab_uid: "",
    doctor_uid: "",
    doctor_name: "",
    degree: "",
    mobile: "",
    address: "",
    area: "",
    commision: 0,
  });
  const [doctors, setDoctors] = useState([]);

  const dispatch = useDispatch();

  const notify = () => toast.success("Doctor removed succesfully!");
  const errorNotify = () =>
    toast.error("Something went wrong. Try again later!");
  const accessNotify = () =>
    toast.error("You don't have access to update this!");
  const doctorModified = () => toast.success("Doctor modified succesfully");
  const doctorActiveNotify = () => toast.success("Doctor has been actived");
  const doctorInactiveNotify = () => toast.error("Doctor has been inactived");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const columns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Doctor Details",
      render: (_, record) => (
        <>
          <p>UID : {record.doctor_uid}</p>
          <p>Dr. {record.doctor_name}</p>
          <p>
            {record.gender} / {record.age} Years
          </p>
        </>
      ),
    },
    {
      title: "Contact Info",
      render: (_, record) => (
        <>
          <p>
            <MailOutlined /> : {record.email}
          </p>
          <p>
            <PhoneOutlined /> : {record.mobile}
          </p>
        </>
      ),
    },
    {
      title: "Occupation Details",
      render: (_, record) => (
        <>
          <p>Reg. no. : {record.registration_no}</p>
          <p>Dept. : {record.department}</p>
          <p>Work Ex. : {record.experience}</p>
        </>
      ),
    },
    {
      title: "Address",
      render: (_, record) => (
        <>
          <p>{record.address}</p>
          <p>
            {record.district}, {record.state}, {record.pincode}
          </p>
        </>
      ),
    },

    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (_, record) => (
        <div className="flex gap-8">
          <Link to={"/adddoctor"} state={record}>
            <EditFilled className="text-lg  cursor-pointer" />
          </Link>
          <Switch
            defaultChecked={record.is_active}
            onChange={() =>
              updateDoctorStatus(
                record.doctor_uid,
                record.is_active ? "INACTIVE" : "ACTIVE"
              )
            }
            loading={updateIsLoading}
          />
        </div>
      ),
    },
  ];

  const headers = [
    { label: "Doctor ID", key: "doctor_uid" },
    { label: "Doctor Name", key: "doctor_name" },
    { label: "Gender", key: "gender" },
    { label: "Age", key: "age" },
    { label: "Email", key: "email" },
    { label: "Mobile", key: "mobile" },
    { label: "Registration No", key: "registration_no" },
    { label: "Department", key: "department" },
    { label: "Experience", key: "experience" },
    { label: "Address", key: "address" },
    { label: "District", key: "district" },
    { label: "State", key: "state" },
    { label: "Pincode", key: "pincode" },
    { label: "Status", key: "status" },
  ];

  const csvData = useMemo(() => {
    if (!doctors || !doctors.length) return [];

    return doctors.map((doctor) => {
      return {
        doctor_uid: doctor.doctor_uid,
        doctor_name: doctor.doctor_name,
        gender: doctor.gender,
        age: doctor.age,
        email: doctor.email,
        mobile: doctor.mobile,
        registration_no: doctor.registration_no,
        department: doctor.department,
        experience: doctor.experience,
        address: doctor.address,
        district: doctor.district,
        state: doctor.state,
        pincode: doctor.pincode,
        status: doctor.is_active ? "Active" : "Inactive",
      };
    });
  }, [doctors]);

  const updateDoctorStatus = async (doctor_uid, action) => {
    SetUpdateIsLoading(true);

    const postData = {
      lab_uid: decodedToken.uid,
      action,
      doctor_uid,
    };

    const formData = new FormData();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    try {
      const { data } = await axiosInstance.post(DELETE_DOCTOR, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      console.log(data);
      if (data.status) {
        action === "ACTIVE" ? doctorActiveNotify() : doctorInactiveNotify();
        getDoctors();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      SetUpdateIsLoading(false);
    }
  };

  const getDoctors = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_DOCTORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setDoctors(
          data.data.map((doctor) => {
            return {
              key: doctor.doctor_uid,
              ...doctor,
            };
          })
        );
      } else {
        setDoctors([]);
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmitForm = (values) => {
    SetUpdateIsLoading(true);

    const postData = {
      ...values,
      lab_uid: updatedData.lab_uid,
      doctor_uid: updatedData.doctor_uid,
    };

    const formData = new URLSearchParams();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    const updateDoctorApi = async () => {
      try {
        const { data } = await axiosInstance.post(
          EDIT_LAB_REFFER_DOCTOR,
          formData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (data.status) {
          dispatch(doctorListActions.editDoctorList(postData));
          doctorModified();
          SetUpdateIsLoading(false);
          setOpen(false);
        } else {
          console.log(data);
          errorNotify();
          SetUpdateIsLoading(false);
        }
      } catch (error) {
        console.log(error);
        errorNotify();
        SetUpdateIsLoading(false);
      }
    };
    updateDoctorApi();
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
      getDoctors();
      setUpdatedData({ ...updatedData, lab_uid: decoded.uid });
    }
  }, [authToken]);

  return (
    <div className="pt-8 px-8 pb-4 bg-white">
      <div className="flex justify-between items-center">
        <h1 className="font-bold text-lg">Doctors Directory</h1>
        <div className="flex gap-4">
          <Link to={"/adddoctor"}>
            <Button title={"Add Doctor"} />
          </Link>
        </div>
      </div>

      <div className="break-line mt-4 mb-4"></div>

      <SearchTable columns={columns} dataSource={doctors} />

      {/* <ExportToCSVModal
                open={showExportToCSVModal}
                close={() => setShowExportToCSVModal(false)}
                filename={`doctors-directory-${new Date().toISOString().split('T')[0]}`}
                data={csvData}
                headers={headers}
                
                
            />
             */}
      <div className="mt-4 whitespace-nowrap flex justify-end">
        <CSVLink
          filename={`doctors-directory-${new Date().toISOString().split("T")[0]
            }`}
          data={csvData}
          headers={headers}
          className="rounded-lg px-4 py-2 bg-[#15C2D5] text-white hover:text-white"
        >
          Download CSV
        </CSVLink>
      </div>
      {/* <div className="flex justify-end">
                <button
                    onClick={() => setShowExportToCSVModal(true)}
                    className="rounded-lg px-4 py-2 bg-[#15C2D5] text-white hover:text-white"
                    disabled={doctors.length === 0}
                >
                    Download CSV
                </button>
            </div> */}

      <Modal
        title="Edit Doctor Details"
        centered
        open={open}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setOpen(false);
          setUpdatedData({
            lab_uid: decodedToken.uid,
            doctor_uid: "",
            doctor_name: "",
            degree: "",
            mobile: "",
            address: "",
            area: "",
            commision: 0,
          });
          reset();
        }}
        width={"100%"}
      >
        <form onSubmit={handleSubmit(onSubmitForm)}>
          <div className="flex gap-8">
            <div className="flex-grow">
              <label htmlFor="" className="gray-text ps-2">
                Enter Doctor name*
              </label>
              <br />
              <Input
                type="text"
                placeholder="Enter Doctor Name"
                className="focus:outline-none w-full"
                defaultValue={updatedData.doctor_name}
                {...register("doctor_name", { required: true })}
              />
              {errors.doctor_name && (
                <UserAuthError>Please enter name</UserAuthError>
              )}
            </div>

            <div className="flex-grow">
              <label htmlFor="" className="gray-text ps-2">
                Enter Degree*
              </label>
              <br />
              <Input
                type="text"
                placeholder="Enter Degree Name"
                className="focus:outline-none w-full"
                defaultValue={updatedData.degree}
                {...register("degree", { required: true })}
              />
              {errors.degree && (
                <UserAuthError>Please enter degree</UserAuthError>
              )}
            </div>

            <div className="flex-grow">
              <label htmlFor="" className="gray-text ps-2">
                Enter Mobile Number
              </label>{" "}
              <br />
              <Input
                type="number"
                placeholder="Enter Phone Number"
                className="focus:outline-none w-full"
                defaultValue={updatedData.mobile}
                {...register("mobile", {
                  required: true,
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Please enter a valid Indian phone number",
                  },
                })}
              />
              {errors.mobile && (
                <UserAuthError>Please enter a valid number</UserAuthError>
              )}
            </div>
          </div>

          <div className="flex gap-8 pt-4">
            <div>
              <label htmlFor="" className="gray-text ps-2">
                Concession
              </label>
              <InputContainer>
                <input
                  type="number"
                  className="w-full focus:outline-none border-0"
                  defaultValue={updatedData.commision}
                  {...register("commision", { required: false })}
                  style={{ background: "#fafafa" }}
                />
                <p>In&nbsp;%</p>
              </InputContainer>
            </div>

            <div className="flex-grow">
              <label htmlFor="" className="gray-text ps-2">
                Address
              </label>{" "}
              <br />
              <Input
                type="text"
                placeholder="Enter Address Here"
                className="focus:outline-none w-full"
                defaultValue={updatedData.address}
                {...register("address", { required: true })}
              />
              {errors.address && (
                <UserAuthError>Please enter address</UserAuthError>
              )}
            </div>

            <div className="flex-grow">
              <label htmlFor="" className="gray-text ps-2">
                Select Area
              </label>
              <Select
                className="focus:outline-none w-full"
                defaultValue={updatedData.area}
                {...register("area", { required: true })}
              >
                {areaData.map((area) => (
                  <option key={area.area_uid} value={area.area_uid}>
                    {area.area_name}
                  </option>
                ))}
              </Select>
              {errors.doctorArea && (
                <UserAuthError>Please select area</UserAuthError>
              )}
            </div>
          </div>

          <div className="flex pt-4 justify-end">
            <Button
              type="submit"
              title={updateIsLoading ? "Loading..." : "Update"}
              disable={updateIsLoading}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DoctorList;
