import { Modal, Switch, Table } from "antd";
import React, { useState } from "react";
import { CSVLink } from "react-csv";
import {
  CloudUploadOutlined,
  CloudDownloadOutlined,
  DeleteFilled,
  EditOutlined,
} from "@ant-design/icons";
import HorizontalLine from "../../Universal/HorizontalLine";
import Title from "../patiententry/Title";
import Button from "../../Universal/Button";
import OutlinedButton from "../../Universal/OutlinedButton";
import Label from "../../styled/Label";
import { Input } from "../../styled/StyledComponents";
import { toast } from "react-toastify";
import { DangerBadge, SuccessBadge } from "../../Universal/Badges";
import EditSelectedTestModal from "./EditSelectedTestModal";

const warningNotify = () => toast.warn("Please enter Test Name");
const addNotify = () =>
  toast.success("Test has been added to the Test & Price preview list!");
const SelectTestAndPriceModal = ({
  selectTestModalIsOpen,
  setSelectTestModalIsOpen,
  listOfSelectedTests,
  setListOfSelectedTests,
}) => {
  const [testName, setTestName] = useState("");
  const [labToLabPrice, setLabToLabPrice] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [testStatus, setTestStatus] = useState(true);
  const [discountApplicable, setDiscountApplicable] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTestDetails, setEditTestDetails] = useState({});

  const onAddTest = () => {
    if (testName === "") {
      warningNotify();
      return;
    }
    setListOfSelectedTests([
      ...listOfSelectedTests,
      {
        key: listOfSelectedTests.length + 1,
        test_uid: "",
        testname: testName,
        test_price: labToLabPrice,
        discount_applicable: discountApplicable,
        discount: 0,
        test_status: testStatus,
        final_price: finalPrice,
        is_remote_outlab: true,
        is_out_lab: false,
      },
    ]);

    setTestName("");
    setLabToLabPrice(0);
    setFinalPrice(0);
    setDiscountApplicable(true);
    setTestStatus(true);
    addNotify();
  };

  const onEditOpen = (record) => {
    setIsEditOpen(true);
    setEditTestDetails(record);
  };

  const selectTestsForSmallLabColumn = [
    {
      title: "S. No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      dataIndex: "testname",
    },
    {
      title: "Lab-To-Lab Cost",
      dataIndex: "test_price",
    },
    {
      title: "Final Price (Our Price)",
      dataIndex: "final_price",
    },
    {
      title: (
        <div>
          <p className="text-center">Action</p>
          <div className="flex justify-between gray-text">
            <p>Test Status Control</p>
            <p>Edit ₹</p>
            <p>Remove</p>
          </div>
        </div>
      ),
      width: 300,
      render: (_, record) => (
        <div className="flex justify-around">
          {record.test_status ? (
            <SuccessBadge title={"Active"} />
          ) : (
            <DangerBadge title={"Inactive"} />
          )}
          <EditOutlined
            className="text-lg cursor-pointer"
            onClick={() => onEditOpen(record)}
          />
          <DeleteFilled
            className="text-red-600 text-lg"
            onClick={() =>
              setListOfSelectedTests(
                listOfSelectedTests.filter((test) => record.key !== test.key)
              )
            }
          />
        </div>
      ),
    },
  ];

  return (
    <Modal
      title="Add Associated Standard Lab Test"
      centered
      open={selectTestModalIsOpen}
      okButtonProps={{ style: { display: "none" } }}
      onCancel={() => {

        setLabToLabPrice("")
        setFinalPrice("")
        setSelectTestModalIsOpen(false);

      }}
      cancelButtonProps={{ style: { display: "none" } }}
      width={"100%"}
      className="h-[90%]"
    >
      <HorizontalLine />

      <div className="flex-grow">
        <Label title={"Test Name"} />
        <Input
          placeholder="Test Name"

          value={
            testName
              ? testName
                  .split(" ")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")
              : ""
          }

          onChange={(e) => setTestName(e.target.value)}
        />
      </div>
      <div className="flex gap-4 mt-4">
        <div className="flex-grow">
          <Label title={"Lab-To-Lab Cost"} />
          <Input
            placeholder="Enter Cost"
            type="number"
            value={labToLabPrice}
            onChange={(e) => setLabToLabPrice(e.target.value)}
          />
        </div>
        <div className="flex-grow">
          <Label title={"Final Price (Our Price)"} />
          <Input
            placeholder="Final Price"
            type="number"
            value={finalPrice}
            onChange={(e) => setFinalPrice(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-end gap-8 mt-4 items-center">
        <div className="flex gap-2 items-center">
          <p>Test Status Control</p>
          <Switch value={testStatus} onChange={(e) => setTestStatus(e)} />
        </div>
        <div className="flex gap-2 items-center">
          <p>Discount Applicable</p>
          <Switch
            value={discountApplicable}
            onChange={(e) => setDiscountApplicable(e)}
          />
        </div>
        <Button title={"Add"} onClick={onAddTest} />
      </div>

      <Title title={"Test & price List Preview"} />
      <HorizontalLine />

      <Table
        columns={selectTestsForSmallLabColumn}
        dataSource={listOfSelectedTests}
        className="mt-4"
      />

      <div className="flex gap-4 justify-end mt-4">
        <OutlinedButton
          onClick={() => setSelectTestModalIsOpen(false)}
          title={"Cancel"}
          style={{ width: 152 }}
        />
        <Button title={"Submit"} onClick={setSelectTestModalIsOpen} />
      </div>

      <EditSelectedTestModal
        isEditOpen={isEditOpen}
        editTestDetails={editTestDetails}
        setIsEditOpen={setIsEditOpen}
        setEditTestDetails={setEditTestDetails}
        setListOfSelectedTests={setListOfSelectedTests}
        listOfSelectedTests={listOfSelectedTests}
      />
    </Modal>
  );
};

export default SelectTestAndPriceModal;
