import { useEffect, useState } from "react";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import SearchTable from "../Universal/SearchTable";
import OutlinedButton from "../Universal/OutlinedButton";
import { Link, useNavigate } from "react-router-dom";
import { Spin, Tabs } from "antd";
import { axiosInstance } from "@config/axiosconfig";
import { GET_INCOMMING_SAMPLE_ASSOCIATED_LAB } from "../../config";
import ButtonWithIcon from "../Universal/ButtonWithIcon";
import { PlusOutlined } from "@ant-design/icons";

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
        <p>{record.lab_details.lab_name.split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")}</p>
      </>
    ),
  },
  {
    title: "Contact Details",
    render: (_, record) => (
      <div className="whitespace-nowrap">
        <p>Phone : {record.lab_details.phone}</p>
        <p>Email : {record.lab_details.email}</p>
      </div>
    ),
  },
  {
    title: "Address",
    render: (_, record) => (
      <>
        <p>
          {record.lab_details.address.split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")}, {record.lab_details.city},{" "}
          {record.lab_details.state.split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")}, {record.lab_details.pincode}
        </p>
      </>
    ),
  },
  {
    title: "Action",
    render: (_, record) => (
      <Link to={"/associatedlabwithoutIdDetail"} state={{ labDetails: record, isCenterLab : true }}>
        <OutlinedButton title={"Lab Details"} />
      </Link>
    ),
  },
];

const AssociatedLabs = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [LabWithoutId, setLabWithoutId] = useState([]);
  const [getIsLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const getAssociatedLab = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(
        GET_INCOMMING_SAMPLE_ASSOCIATED_LAB,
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
    getAssociatedLab();
  }, [authToken]);

  const items = [
    {
      key: "1",
      label: "Theranize-Powered Lab",
      children: getIsLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        // <SearchTable columns={columns} dataSource={associatedLab || []} />
        <div className="flex justify-center text-center font-bold text-4xl mt-10">
          Coming Soon...
        </div>
      ),
    },
    {
      key: "2",
      label: "Standard Lab (Without Theranize)",
      children: getIsLoading ? (
        <div>
          <Spin className="bg-white pt-32" tip="Loading" size="large">
            Loading...
          </Spin>
        </div>
      ) : (
        <SearchTable columns={columns} dataSource={LabWithoutId || []} />
      ),
    },
  ];

  return (
    <div className="bg-white px-4 md:px-8">
      {/* <div className="flex flex-wrap justify-between items-center gap-4">
        <Title title={"Joint Lab Operations Dashboard"} />
        <div className="flex flex-wrap gap-4 w-full md:w-1/4">
          <div className="flex-grow">
            <Select className="w-full">
              <option value="">Month</option>
            </Select>
          </div>
          <div className="flex-grow">
            <Select className="w-full">
              <option value="">Year</option>
            </Select>
          </div>
        </div>
      </div> */}
      {/* <HorizontalLine />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {CardData.map((item, index) => (
          <Card key={index} data={item} />
        ))}
      </div> */}
      <div className="flex justify-between mt-4">
        <Title title={"Center Lab Dashboard"} />
        <ButtonWithIcon
          title={"Center Lab"}
          onClick={() => navigate("/center")}
          image={<PlusOutlined />}
        />
      </div>
      <HorizontalLine />
      <Tabs defaultActiveKey="2" items={items} className="mt-4" />
    </div>
  );
};

export default AssociatedLabs;
