import React, { useEffect, useState } from "react";
import { axiosInstance } from "@config/axiosconfig";
import {
  DELETE_OTHER_AUTHENTICATOR,
  OTHER_AUTHENTICATORS,
} from "../../../config";
import { Spin, Switch } from "antd";
import { CheckOutlined, CloseOutlined, SettingFilled } from "@ant-design/icons";
import Delete from "../../../assets/icons/delete.svg";
import { toast } from "react-toastify";
import SearchTable from "../../Universal/SearchTable";
import AntSpinner from "../../Universal/AntSpinner";
import ConfirmationModal from "../../Universal/ConfirmationModal";

const OtherAuthenticator = ({
  signOnReportPermission,
  switchLoading,
  setOpen,
  setSelectedTechnician,
  setPhoto,
  authToken,
}) => {
  const [authenticators, setAuthenticators] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteLoading, setIsDeleteLoading] = useState(false);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [selectedAuthenticator, setSelectedAuthenticator] = useState(null);

  const notify = () => toast.success("Authenticator removed successfully");
  const errorNotify = () =>
    toast.error("Something went wrong, try again later!");

  const otherAuthenticatorsColumns = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Name",
      dataIndex: "authenticator_name",
      render: (text, record) => (
        <>
          <p className="gray-text">({record.authenticator_uid})</p>
          <p>{text}</p>
        </>
      ),
    },
    {
      title: "Designation",
      dataIndex: "authenticator_designation",
      render: (text) => <p>{text.split("_")?.join(" ")}</p>,
    },
    {
      title: "Signature",
      render: (_, record) => (
        <img src={record.authenticator_signature} alt="" width={130} />
      ),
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
                name: record.authenticator_name,
                designation: record.authenticator_designation,
                id: record.authenticator_uid,
                email: record.email || "",
                disable: true,
                require: false,
                add_new: false,
                type: "OTHER_AUTHENTICATOR",
              });
              setPhoto("");
            }}
          />
          {/* <Switch
            checkedChildren={<CheckOutlined />}
            unCheckedChildren={<CloseOutlined />}
            onChange={() => signOnReportPermission(record.authenticator_uid)}
            defaultChecked={record.on_report}
            loading={switchLoading}
          /> */}
          {isDeleteLoading ? (
            <Spin />
          ) : (
            <img
              src={Delete}
              alt=""
              width={17}
              className="cursor-pointer"
              onClick={() => {
                setSelectedAuthenticator(record);
                setIsModelOpen(true);
              }}
            />
          )}
        </div>
      ),
    },
  ];

  const getOtherAuthenticators = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(OTHER_AUTHENTICATORS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setAuthenticators(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeOtherAuthenticator = async () => {
    if (!selectedAuthenticator) return;
    setIsDeleteLoading(true);

    const formData = new URLSearchParams();
    formData.append(
      "authenticator_uid",
      selectedAuthenticator.authenticator_uid
    );

    try {
      const { data } = await axiosInstance.post(
        DELETE_OTHER_AUTHENTICATOR,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        notify();
        getOtherAuthenticators();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.error(error);
      errorNotify();
    } finally {
      setIsDeleteLoading(false);
      setIsModelOpen(false);
      setSelectedAuthenticator(null);
    }
  };

  useEffect(() => {
    getOtherAuthenticators();
  }, []);

  if (isLoading) {
    return <AntSpinner />;
  }

  return (
    <>
      <SearchTable
        columns={otherAuthenticatorsColumns}
        dataSource={authenticators}
      />
      {isModelOpen && (
        <ConfirmationModal
          confirmTitle={"Yes"}
          desc={`Would you like to permanently remove "${selectedAuthenticator?.authenticator_name}" ?`}
          onCancel={() => setIsModelOpen(false)}
          onOk={removeOtherAuthenticator}
          title={"Remove Authenticators"}
          open={isModelOpen}
          cancelTitle={"Cancel"}
        />
      )}
    </>
  );
};

export default OtherAuthenticator;
