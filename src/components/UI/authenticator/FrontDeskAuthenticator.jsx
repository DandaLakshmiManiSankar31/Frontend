import { Switch, Table } from "antd";
import React, { useEffect, useState } from "react";
import { getData } from "../../../utils/local";
import { FRONT_AUTHENTICATOR } from "../../../config";
import { axiosInstance } from "@config/axiosconfig";
import { CheckOutlined, CloseOutlined, SettingFilled } from "@ant-design/icons";
import SearchTable from "../../Universal/SearchTable";

const FrontDeskAuthenticator = ({
  switchLoading,
  setOpen,
  setSelectedTechnician,
  setPhoto,
  signOnReportPermission,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const authToken = getData("token");
  const [authenticators, setAuthenticators] = useState([]);

  const frontAuthenticatorsColumns = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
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
                id: record.user_uid,
                disable: true,
                require: false,
                add_new: false,
                type: "FRONT_DESK",
                email: record?.user_email,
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

  const getFrontAuthenticators = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(FRONT_AUTHENTICATOR, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setIsLoading(false);
        setAuthenticators(data.data);
      } else {
        console.log(data);
        setIsLoading(false);
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getFrontAuthenticators();
  }, []);

  return (
    <div className="mb-4">
      <h1 className="font-bold text-xl py-4">Front Desk Authenticators</h1>
      <SearchTable
        columns={frontAuthenticatorsColumns}
        dataSource={authenticators}
      />
    </div>
  );
};

export default FrontDeskAuthenticator;
