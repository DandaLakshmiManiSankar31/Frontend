import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Label from "../styled/Label";
import { Table, Spin, Modal, Switch } from "antd";
import { SettingFilled, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { axiosInstance } from "@config/axiosconfig";
import {
  ADD_NEW_TECHNICIAN,
  GET_LAB_TECHNICIANS,
  SIGN_ON_PERMISSION,
  UPDATE_FRONT_DESK_AUTHENTICATOR,
  UPDATE_LAB_TECGNICIAN,
  UPDATE_OTHER_AUTHENTICATOR,
} from "../../config";
import { getData } from "../../utils/local";
import Button from "../Universal/Button";
import { toast } from "react-toastify";
import OtherAuthenticator from "../UI/authenticator/OtherAuthenticator";
import FrontDeskAuthenticator from "../UI/authenticator/FrontDeskAuthenticator";
import SearchTable from "../Universal/SearchTable";
import AntSpinner from "../Universal/AntSpinner";

const Input = styled.input`
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 10px 10px;
`;

const ReportAuthenticator = () => {
  const authToken = getData("token");
  const [technicians, setTechnicians] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState("");
  const [submitIsLoading, setSubmitIsLoading] = useState(false);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [selectedTechnician, setSelectedTechnician] = useState({
    id: "",
    name: "",
    email: "",
    designation: "",
    disable: true,
    require: false,
    add_new: false,
    type: "TECHNICIAN",
  });

  const notify = () => toast.success("Technician Signature updated!");
  const notifyAdded = () => toast.success("New Technician added!");
  const errorNotify = () =>
    toast.error("Something went wrong, Try again later!");

  const enableNotify = () => toast.success("Permission Changed succesfully!");

  const signOnReportPermission = async (id) => {
    setSwitchLoading(true);
    const formData = new URLSearchParams();
    formData.append("authenticator_uid", id);

    try {
      const { data } = await axiosInstance.post(SIGN_ON_PERMISSION, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setSwitchLoading(false);
        enableNotify();
      } else {
        setSwitchLoading(false);
        errorNotify();
      }
    } catch (error) {
      setSwitchLoading(false);
      console.log(error);
      errorNotify();
    }
  };

  const columns = [
    {
      title: "S. No.",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Name",
      dataIndex: "user_name",
      render: (text, record) => (
        <>
          <p className="gray-text">({record.user_uid})</p>
          <p>{text}</p>
        </>
      ),
    },
    {
      title: "Designation",
      dataIndex: "user_type",
      render: (text) => <p>{text.split("_")?.join(" ")}</p>,
    },
    {
      title: "Signature",
      render: (_, record) => <img src={record.signature} alt="" width={130} />,
    },
    {
      title: "Action",
      render: (_, record) => (
        <div className="flex gap-4">
          <SettingFilled
            className="text-lg cursor-pointer"
            onClick={() => {
              setOpen(true);
              setSelectedTechnician({
                name: record.user_name,
                designation: record.user_type,
                email: record?.user_email,
                id: record.user_uid,
                disable: true,
                require: false,
                add_new: false,
                type: "TECHNICIAN",
              });
              setPhoto("");
            }}
          />
          {/* <Switch
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            defaultChecked={record.on_report}
            onChange={() => signOnReportPermission(record.user_uid)}
            loading={switchLoading}
          /> */}
        </div>
      ),
    },
  ];

  const getLabTechnicians = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(GET_LAB_TECHNICIANS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setTechnicians(
          data.data.map((item) => {
            return { ...item, key: item.id };
          })
        );
        setIsLoading(false);
      } else {
        console.log(data);
        setIsLoading(false);
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.currentTarget.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target.result;

        setPhoto(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateSignature = async () => {
    const postData = {
      uid: selectedTechnician.id,
      name: selectedTechnician.name,
      designation: selectedTechnician.designation,
      signature: photo,
    };

    const formData = new URLSearchParams();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    let API_URL = "";

    if (selectedTechnician.type === "TECHNICIAN") {
      API_URL = UPDATE_LAB_TECGNICIAN;
    } else if (selectedTechnician.type === "FRONT_DESK") {
      API_URL = UPDATE_FRONT_DESK_AUTHENTICATOR;
    } else if (selectedTechnician.type === "OTHER_AUTHENTICATOR") {
      API_URL = UPDATE_OTHER_AUTHENTICATOR;
    }

    try {
      const { data } = await axiosInstance.post(API_URL, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        getLabTechnicians();
        setSubmitIsLoading(false);
        notify();
        setOpen(false);
      } else {
        setSubmitIsLoading(false);
        errorNotify();
      }
    } catch (error) {
      setSubmitIsLoading(false);
      errorNotify();
      console.log(error);
    }
  };

  const addNewSignature = async () => {
    const postData = {
      technician_name: selectedTechnician.name,
      technician_designation: selectedTechnician.designation.toUpperCase(),
      email: selectedTechnician.email,
      signature: photo,
    };

    const formData = new URLSearchParams();

    for (const key in postData) {
      formData.append(key, postData[key]);
    }

    try {
      const { data } = await axiosInstance.post(ADD_NEW_TECHNICIAN, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        getLabTechnicians();
        notifyAdded();
        setSubmitIsLoading(false);
      } else {
        errorNotify();
        setSubmitIsLoading(false);
      }
    } catch (error) {
      console.log(error);
      errorNotify();
      setSubmitIsLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitIsLoading(true);

    if (selectedTechnician.add_new) {
      addNewSignature();
    } else {
      updateSignature();
    }
  };

  useEffect(() => {
    getLabTechnicians();
  }, []);

  if (isLoading) {
    return <AntSpinner />;
  }

  return (
    <div className="bg-white px-8 flex flex-col gap-4">
      <div>
        <h1 className="font-bold text-xl py-4">Lab Technicians</h1>
        <SearchTable columns={columns} dataSource={technicians} />
      </div>

      <FrontDeskAuthenticator
        switchLoading={switchLoading}
        setOpen={setOpen}
        setSelectedTechnician={setSelectedTechnician}
        setPhoto={setPhoto}
        signOnReportPermission={signOnReportPermission}
      />

      <div className="flex gap-4 items-center">
        <h1 className="font-bold text-xl py-4">Other Authenticators</h1>
        <Button
          title={"Add Authenticator"}
          onClick={() => {
            setOpen(true);
            setSelectedTechnician({
              id: "",
              name: "",
              email: "",
              designation: "",
              disable: false,
              require: true,
              add_new: true,
            });
          }}
        />
      </div>

      <OtherAuthenticator
        setOpen={setOpen}
        setSelectedTechnician={setSelectedTechnician}
        setPhoto={setPhoto}
        signOnReportPermission={signOnReportPermission}
        switchLoading={switchLoading}
        authToken={authToken}
      />

      <Modal
        title="Other Authenticator Details"
        centered
        open={open}
        cancelButtonProps={{ style: { display: "none" } }}
        width={"90%"}
        okButtonProps={{ style: { display: "none" } }}
        onCancel={() => setOpen(false)}
      >
        <form onSubmit={onSubmit}>
          <div className="flex gap-4 my-4">
            <div>
              <Label title="Signature" />
              <Input type="file" onChange={handleFileChange} required />
            </div>
            <div className="flex-grow">
              <Label title="Name" />
              <Input
                type="text"
                className="w-full focus:outline-none"
                placeholder="Enter name"
                value={selectedTechnician.name}
                disabled={selectedTechnician.disable}
                onChange={(e) =>
                  setSelectedTechnician({
                    ...selectedTechnician,
                    name: e.target.value,
                  })
                }
                required={selectedTechnician.require}
              />
            </div>
            <div className="flex-grow">
              <Label title="Designation" />
              <Input
                type="text"
                className="w-full focus:outline-none"
                placeholder="Enter Designation"
                value={selectedTechnician.designation}
                disabled={selectedTechnician.disable}
                onChange={(e) =>
                  setSelectedTechnician({
                    ...selectedTechnician,
                    designation: e.target.value,
                  })
                }
                required={selectedTechnician.require}
              />
            </div>

            <div className="flex-grow">
              <Label title="Email (Optional)" />
              <Input
                type="email"
                className="w-full focus:outline-none"
                placeholder="Enter Email"
                value={selectedTechnician.email}
                disabled={selectedTechnician.disable}
                onChange={(e) =>
                  setSelectedTechnician({
                    ...selectedTechnician,
                    email: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <Button
            type={"submit"}
            title={submitIsLoading ? "Loading..." : "Submit"}
            disable={submitIsLoading}
          />
        </form>
      </Modal>
    </div>
  );
};

export default ReportAuthenticator;
