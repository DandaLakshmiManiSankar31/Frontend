import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../../Universal/Button";
import Papa from "papaparse";
import {
  DELETE_LAB_CENTER,
  EDIT_ASSOCIATED_LAB_CENTER,
  EDIT_ASSOCIATED_LAB_TEST_DISCOUNT,
  ADD_NEW_STANDARD_ASSOCIATED_LAB,
  GET_LAB_ASSOCIATED_LABS,
  GET_PARTICULAR_LAB_ASSOCIATED_LAB_TEST_LIST,
} from "../../../config";
import { useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import { jwtDecode } from "jwt-decode";
import { Modal, Switch, Table, Tabs } from "antd";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import { axiosInstance } from "@config/axiosconfig";
import Settings from "../../../assets/icons/settings.png";
import { CSVLink } from "react-csv";
import { addressLookup } from "../../../utils/address";
import { Select } from "../../styled/StyledComponents";
import Label from "../../styled/Label";
import SelectTestAndPriceModal from "./SelectTestAndPriceModal";
import EditAssociatedLab from "./EditAssociatedLab";

const Input = styled.input`
  border-radius: 4px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 13px 13px;
  width: 100%;
`;

const notify = () => toast.success("Center added succesfully!");

const errorNotify = () => toast.error("Something went wrong. Try again later!");

const addTestNotify = () =>
  toast.warn("Please add atleast one test to add center");

const AddAssociatedLab = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  
  const [decodedToken, setDecodedToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectTestModalIsOpen, setSelectTestModalIsOpen] = useState(false);
  const [listOfSelectedTests, setListOfSelectedTests] = useState([]);
  const [onBoardWithoutID, setOnBoardWithoutID] = useState(true);
  const [getIsLoading, setGetIsLoading] = useState(false);
  const [data, setData] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  const { control: addForm, handleSubmit: handleAddForm } = useForm();

  const onAddCenter = async (values) => {
    setIsLoading(true);

    try {
      if (listOfSelectedTests.length) {
        const postData = {
          ...values,
          middle_name: values.middle_name ? values.middle_name : "",
          testData: listOfSelectedTests,
          inTheranize: !onBoardWithoutID,
          lab_name: decodedToken?.lab_name,
        };

        const { data } = await axiosInstance.post(
          ADD_NEW_STANDARD_ASSOCIATED_LAB,
          postData,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
          }
        );

        if (data.status) {
          getLabApi();
          notify();
        } else {
          console.log(data);
          errorNotify();
        }
      } else {
        addTestNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLabApi = async () => {
    setGetIsLoading(true);
    try {
      const { data } = await axiosInstance.get(GET_LAB_ASSOCIATED_LABS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setGetIsLoading(false);
        setData(
          data.data.map((item) => {
            return {
              ...item,
              key: item.lab_center_uid,
            };
          })
        );
      } else {
        setData([]);
        setGetIsLoading(false);
        console.log(data);
      }
    } catch (error) {
      setGetIsLoading(false);
      console.log(error);
    }
  };

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
    }
  }, [authToken]);

  return (
    <div className="bg-white px-8">
      <div>
        <h1 className="m-2 font-bold text-lg">Associated Lab Details</h1>
      </div>
      <hr />
      <div className="flex gap-4 justify-end">
        {/* <p>On Board without Lab ID</p>
        <Switch
          disabled={true}
          onChange={() => setOnBoardWithoutID(!onBoardWithoutID)}
        /> */}
      </div>

      <form
        onSubmit={handleAddForm(onAddCenter)}
        className="flex flex-col gap-4 mt-4"
      >
        <div className="flex gap-4">
          {/* <div className="flex-grow"> */}
          {/* <Label title="Lab Center ID (Lab UID)" />
            <Controller
              name="center_uid"
              control={addForm}
              rules={{ required: !onBoardWithoutID }}
              disabled={onBoardWithoutID}
              render={({ field }) => (
                <Input
                  placeholder="Enter ID"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                />
              )}
            /> */}
          {/* </div> */}
          <div className="flex-grow">
            <Label title="Associated Lab Name" />
            <Controller
              name="lab_center_name"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Lab Name"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                  required
                />
              )}
            />
          </div>

          <div className="flex-grow">
            <Label title="Contact person first name" />
            <Controller
              name="first_name"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="First name"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                  required
                />
              )}
            />
          </div>
          <div className="flex-grow">
            <Label title="Contact person middle name (optional)" />
            <Controller
              name="middle_name"
              control={addForm}
              rules={{ required: false }}
              render={({ field }) => (
                <Input
                  placeholder="Middle name"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                />
              )}
            />
          </div>
          <div className="flex-grow">
            <Label title="Contact person last name" />
            <Controller
              name="last_name"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Last name"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                  required
                />
              )}
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-grow">
            <Label title="Email" />
            <Controller
              name="email"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Enter email"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                  required
                />
              )}
            />
          </div>

          <div className="flex-grow">
            <Label title="Mobile" />
            <Controller
              name="mobile"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Enter mobile"
                  className="w-full focus:outline-none flex-grow"
                  {...field}
                  type="number"
                  required
                />
              )}
            />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-grow">
            <Label title="State" />
            <Controller
              name="state"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  className="w-full focus:outline-none"
                  placeholder="Select State"
                  {...field}
                  value={selectedState}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setSelectedState(e.target.value);
                    setSelectedDistrict(null); // Reset district when state changes
                  }}
                >
                  <option value="" className="hidden">
                    Select State
                  </option>
                  {Object.keys(addressLookup).map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </Select>
              )}
            />
          </div>

          {/* District Dropdown */}
          <div className="flex-grow">
            <Label title="District" />
            <Controller
              name="district"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Select
                  className="w-full focus:outline-none"
                  placeholder="Select District"
                  {...field}
                  value={selectedDistrict}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setSelectedDistrict(e.target.value);
                  }}
                  disabled={!selectedState} // Disable if no state selected
                >
                  <option value="" className="hidden">
                    Select District
                  </option>
                  {selectedState &&
                    Object.keys(addressLookup[selectedState] || {}).map(
                      (district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      )
                    )}
                </Select>
              )}
            />
          </div>

          <div className="flex-grow">
            <Label title="City" />
            <Controller
              name="city"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Enter City"
                  className="w-full focus:outline-none"
                  {...field}
                  required
                />
              )}
            />
          </div>
        </div>
        <div className="flex gap-4">
          {" "}
          {/* Added flex and spacing */}
          <div className="flex-1">
            <Label title="Address" />
            <Controller
              name="center_address"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Enter Lab Address"
                  className="w-full focus:outline-none"
                  {...field}
                  required
                />
              )}
            />
          </div>
          <div className="flex-1">
            <Label title="Pin-Code" />
            <Controller
              name="pincode"
              control={addForm}
              rules={{ required: true }}
              render={({ field }) => (
                <Input
                  placeholder="Enter Pin Code"
                  className="w-full focus:outline-none"
                  {...field}
                  required
                />
              )}
            />
          </div>
        </div>

        <div className="flex gap-8 justify-end">
          <div className="flex gap-4 items-center">
            <p>Set Test price</p>
            <img
              src={Settings}
              alt=""
              className="cursor-pointer"
              onClick={() => setSelectTestModalIsOpen(true)}
            />
          </div>
          {/* <div className="flex gap-4 items-center">
                        <p>Send Collaboration Request</p>
                        <Switch defaultChecked disabled />
                    </div> */}
          <Button
            title={isLoading ? "Loading..." : "Add Associated Lab"}
            type={"submit"}
            disable={isLoading}
          />
        </div>
      </form>

      <SelectTestAndPriceModal
        selectTestModalIsOpen={selectTestModalIsOpen}
        setSelectTestModalIsOpen={() => setSelectTestModalIsOpen(false)}
        listOfSelectedTests={listOfSelectedTests}
        setListOfSelectedTests={setListOfSelectedTests}
        authToken={authToken}
      />

      {/* <EditAssociatedLab
        errorNotify={errorNotify}
        authToken={authToken}
        decodedToken={decodedToken}
        getIsLoading={getIsLoading}
        setGetIsLoading={setGetIsLoading}
        data={data}
        setData={setData}
        getLabApi={getLabApi}
      /> */}
    </div>
  );
};

export default AddAssociatedLab;
