import { useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import SearchTable from "../Universal/SearchTable";
import OutlinedButton from "../Universal/OutlinedButton";
import { Link, useNavigate } from "react-router-dom";
import { Spin, Tabs } from "antd";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import { PlusOutlined } from "@ant-design/icons";
import { OUTGOING_SAMPLE_ASSOCIATED_LAB } from "../../config";
import AntSpinner from "../Universal/AntSpinner";
import { axiosInstance } from "@config/axiosconfig";

const columns = [
  {
    title: "S.No.",
    render: (_, record, index) => <p>{index + 1}</p>,
  },
  {
    title: "Lab Details",
    render: (_, record) => (
      <>
        <p>UID : {record.lab_details.uid}</p>
        <p>{record.lab_details.lab_name}</p>
      </>
    )
  },
  {
    title: "Contact Details",
    render: (_, record) => (
      <div className="whitespace-nowrap">
        <p>Phone : {record.lab_details.phone}</p>
        <p>Email : {record.lab_details.email}</p>
      </div>
    )
  },
  {
    title: "Address",
    render: (_, record) => (
      <>
        <p>{record.lab_details.address}, {record.lab_details.city}, {record.lab_details.state}, {record.lab_details.pincode}</p>
      </>
    )
  },
  {
    title: "Action",
    render: (_, record) => (
      <Link to={"/associatedlabwithoutIdDetail"} state={{ labDetails: record, isCenterLab : false }}>
        <OutlinedButton title={"Lab Details"} />
      </Link>
    ),
  },
];

const OutgoingAssociatedLabs = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [LabWithoutId, setLabWithoutId] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const items = [
    {
      key: "1",
      label: "Theranize-Powered Lab",
      children: <div className="flex justify-center text-center font-bold text-4xl mt-10">
        Coming Soon...
      </div>
    },
    {
      key: "2",
      label: "Standard Lab (Without Theranize)",
      children: <SearchTable columns={columns} dataSource={LabWithoutId || []} />
    },
  ];

  const getOutGoingLabs = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(
        OUTGOING_SAMPLE_ASSOCIATED_LAB,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setLabWithoutId(data.data.without_id);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      getOutGoingLabs();
    }
  }, [authToken]);

  if (isLoading) {
    return <AntSpinner />
  }

  return (
    <div className="bg-white px-4 md:px-8">
      <div className="flex justify-between mt-4">
        <Title title={"Associated Lab Dashboard"} />
        <ButtonWithIcon
          title={"Associated Lab"}
          onClick={() => navigate("/addassociatedlab")}
          image={<PlusOutlined />}
        />
      </div>
      <HorizontalLine />
      <Tabs defaultActiveKey="2" items={items} className="mt-4" />
    </div>
  );
};

export default OutgoingAssociatedLabs;
