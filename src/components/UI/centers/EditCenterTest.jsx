import { Modal, Switch } from "antd";
import React, { useEffect, useState } from "react";
import HorizontalLine from "../../Universal/HorizontalLine";
import Label from "../../styled/Label";
import { Input } from "../../styled/StyledComponents";
import Button from "../../Universal/Button";
import { axiosInstance } from "@config/axiosconfig";
import { toast } from "react-toastify";
import {
  EDIT_ASSOCIATED_LAB_TEST_DISCOUNT,
} from "../../../config";

const updateNotify = () => toast.success("Test updated successfully!");

const EditCenterTest = ({
  setTestDetails,
  testDiscountVal,
  setTestDiscountVal,
  errorNotify,
  authToken,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [localTestData, setLocalTestData] = useState({
    test_price: "",
    concession: "",
    final_price: "",
    is_active: false
  });

  // Initialize local state whenever a new test is selected
  useEffect(() => {
    if (testDiscountVal.open) {
      // Convert is_active to boolean properly
      const activeStatus = testDiscountVal.is_active === true || 
                        testDiscountVal.is_active === 1 || 
                        testDiscountVal.is_active === "1";
                        
      setLocalTestData({
        test_price: testDiscountVal.test_price || "",
        concession: testDiscountVal.concession || "",
        final_price: testDiscountVal.final_price || "",
        is_active: activeStatus
      });
    }
  }, [testDiscountVal.open, testDiscountVal.test_uid]);

  const handleInputChange = (field, value) => {
    setLocalTestData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const onUpdate = async () => {
    setIsLoading(true);

    const formData = new FormData();

    formData.append("test_uid", testDiscountVal.test_uid);
    formData.append("test_price", localTestData.test_price);
    formData.append("discount", localTestData.concession);
    formData.append("lab_center_uid", testDiscountVal.lab_center_uid);
    formData.append("is_active", localTestData.is_active ? 1 : 0);

    try {
      const { data } = await axiosInstance.post(
        EDIT_ASSOCIATED_LAB_TEST_DISCOUNT,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setTestDetails((prevTests) =>
          prevTests.map((test) =>
            test.test_uid === testDiscountVal.test_uid
              ? {
                  ...test,
                  test_price: localTestData.test_price,
                  discount: data.data.discount,
                  final_price: data.data.final_price,
                  is_active: data.data.is_active
                }
              : test
          )
        );
        setTestDiscountVal({ open: false });
        updateNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      title={testDiscountVal.test_name}
      centered
      open={testDiscountVal.open}
      onCancel={() => setTestDiscountVal({ open: false })}
      okButtonProps={{ style: { display: "none" } }}
      cancelButtonProps={{ style: { display: "none" } }}
      width={"90%"}
    >
      <HorizontalLine />
      <div className="flex gap-4">
        <div className="flex-grow">
          <Label title={"Test price"} />
          <Input
            placeholder="Test price"
            value={localTestData.test_price}
            onChange={(e) => handleInputChange("test_price", e.target.value)}
          />
        </div>
        <div className="flex-grow">
          <Label title={"Discount In (Rs. or %)"} />
          <Input
            placeholder="Enter Discount"
            type="text"
            value={localTestData.concession}
            onChange={(e) => handleInputChange("concession", e.target.value)}
          />
        </div>
        <div className="flex-grow">
          <Label title={"Final Price"} />
          <Input
            placeholder="Final Price"
            type="number"
            value={localTestData.final_price}
            disabled={true}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4 items-center">
        <h2>Test Status:</h2>
        <Switch
          title="Test Status"
          checked={localTestData.is_active}
          className="m-0"
          onChange={(checked) => handleInputChange("is_active", checked)}
        />
        <Button
          title={isLoading ? "Updating..." : "Update"}
          onClick={onUpdate}
          disable={isLoading}
        />
      </div>
    </Modal>
  );
};

export default EditCenterTest;