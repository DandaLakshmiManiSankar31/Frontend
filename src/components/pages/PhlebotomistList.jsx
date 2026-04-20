import React, { useEffect, useRef, useState } from "react";
import Title from "../UI/patiententry/Title";
import Button from "../Universal/Button";
import { Link } from "react-router-dom";
import HorizontalLine from "../Universal/HorizontalLine";
import { GET_PHLEBOTOMIST_LIST, LAB_USER_MANAGEMENT } from "../../config";
import {axiosInstance} from '@config/axiosconfig'
import { useSelector } from "react-redux";
import { Modal, Switch, Table } from "antd";
import {
  EditFilled,
  PhoneOutlined,
  MailOutlined,
  CloseOutlined,
  CheckOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import moment from "moment";
import Location from "../../assets/icons/location-sign.svg";
import { toast } from "react-toastify";
import OutlinedButtonWithIcon from "../Universal/OutlinedButtonWithIcon";
import BarcodeGenerator from "./BarcodeGeneratorPhlebo";
import { jwtDecode } from "jwt-decode";

const notify = () => toast.success("Phlebotomist Activated Successfully!");
const warnNotify = () =>
  toast.warning("Phlebotomist Deactivated Successfully!");
const errorNotify = () => toast.error("Something went wrong!");

const PhlebotomistList = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [phleboList, setPhleboList] = useState([]);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [decodedToken, setDecodedToken] = useState(null);
  const [barcodeOpen, setBarcodeOpen] = useState(false);

  const columns = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Phlebotomist Details",
      render: (_, record) => (
        <div>
          <p>Phlebotomist ID : {record.user_uid}</p>
          <p className="font-bold">{record.user_name}</p>
          <p className="gray-text">({record.gender})</p>
          {/* <p>{record.user_type}</p>
                    <p>{record.qualification} / {record.work_exp}</p> */}
        </div>
      ),
    },
    {
      title: "D.O.B",
      render: (_, record) => (
        <>
          <p>{moment(record.dob).format("DD/MM/YYYY")}</p>
          <p className="gray-text">({record.age} Years)</p>
        </>
      ),
    },
    {
      title: "Address Details",
      render: (_, record) => (
        <div>
          <p className="whitespace-nowrap">
            <MailOutlined />
            {" : "}{" "}
            {record.user_email ? (
              record.user_email
            ) : (
              <span className="gray-text">No email available</span>
            )}
          </p>
          <p>
            <PhoneOutlined />
            {" : "} {record.user_mobile}
          </p>
          <div className="flex gap-1 items-start">
            <img src={Location} className="w-[14px] h-[17px] mt-[3px]" />
            <div>
              <p>
                {" "}
                : {record.address}, {record.city}
              </p>
              <p>
                {record.district}, {record.state}
              </p>
              <p>{record.pincode}</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: <p className="whitespace-nowrap">Qualification / Work Ex.</p>,
      render: (_, record) => (
        <>
          <p>{record.qualification}</p>
          <p className="gray-text">Work Ex. : {record.work_exp}</p>
        </>
      ),
    },
    {
      title: "Role",
      render: (_, record) => (
        <p>
          {record.user_type === "INHOUSE_PHLEBOTOMIST"
            ? "In-Lab Phlebotomist"
            : "Mobile Phlebotomist"}
        </p>
      ),
    },
    {
      title: "Action",
      render: (_, record) => (
        <div className="flex justify-center gap-8 text-lg">
          <Link to={"/editphlebotomist"} state={record}>
            <EditFilled className="cursor-pointer" />
          </Link>
          <Switch
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            defaultChecked={record.is_active === "1" ? true : false}
            onChange={(status) => onToggle(record.user_uid, status)}
            loading={switchLoading}
          />
        </div>
      ),
    },
  ];

  const getPhlebo = async () => {
    try {
      const { data } = await axiosInstance.get(GET_PHLEBOTOMIST_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      setPhleboList(
        data.data.map((item) => {
          return {
            key: item.id,
            ...item,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  };

  const onToggle = async (user_uid, status) => {
    setSwitchLoading(true);
    const formData = new FormData();
    if (status) {
      formData.append("action", "restore");
    } else {
      formData.append("action", "delete");
    }
    formData.append("user_uid", user_uid);

    try {
      const { data } = await axiosInstance.post(LAB_USER_MANAGEMENT, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        if (status) {
          notify();
        } else {
          warnNotify();
        }
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setSwitchLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      getPhlebo();
    }

    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  return (
    <div className="px-8 bg-white">
      <div className="flex justify-between items-center mt-4">
        <div>
          <Title title={"Phlebotomist List"} />
        </div>
        <div className="flex space-x-4">
          <Link to={"/phleboregister"}>
            <Button title={"Add Phlebotomist"} />
          </Link>

          {/* <OutlinedButtonWithIcon
            className="whitespace-nowrap"
            title={"Download Bar Code"}
            icon={<DownloadOutlined className="text-l" />}
            onClick={() => setBarcodeOpen(true)}
          /> */}
        </div>
      </div>
      <HorizontalLine />

      <div className="flex gap-8 justify-end">
        <div className="flex gap-2 items-center">
          <div className="w-2 h-2 bg-primary rounded-full"></div>
          <p>Activated ID</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="w-2 h-2 bg-tertiary rounded-full"></div>
          <p>De-activated ID</p>
        </div>
      </div>
      <Table columns={columns} dataSource={phleboList} className="mt-4" />
      <Modal
        title="Barcode"
        centered
        open={barcodeOpen} // Use 'visible' instead of 'open' for Ant Design Modals
        onCancel={() => setBarcodeOpen(false)}
        footer={null}
        className="m-10"
      >
        <BarcodeGenerator
          labDetail={decodedToken}
          close={barcodeOpen}
          setBarcodeOpen={() => setBarcodeOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default PhlebotomistList;
