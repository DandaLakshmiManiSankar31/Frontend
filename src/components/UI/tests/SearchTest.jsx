import { AutoComplete } from "antd";
import { axiosInstance } from "@config/axiosconfig";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { toast } from "react-toastify";
import {
  FETCH_LAB_CENTERS_TEST_LIST,
  GET_REMOTE_OUTLAB_TESTS,
  GET_WITHOUT_ID_LAB_CENTER_TEST_LIST,
} from "../../../config";

const Suggestions = styled.p`
  border-radius: 4px;
  background: #e8faff;
  padding: 8px 16px;
  white-space: nowrap;
  cursor: pointer;
`;

const alreadyAddedNotify = () =>
  toast.warn("This item is already in your list!");

const SearchTest = ({
  data,
  setData,
  authToken,
  isCenterSelected,
  center_uid,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const details = useSelector((state) => state.labInfo.data);
  const [remoteTests, setRemoteTests] = useState([]);
  const [centerTests, setCenterTests] = useState([]);
  const [labDetails, setLabDetails] = useState([]);
  const [shuffledDetails, setShuffledDetails] = useState([]);

  const fetchOutLabTests = async () => {
    try {
      const { data } = await axiosInstance.get(GET_REMOTE_OUTLAB_TESTS, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (data.status) {
        setRemoteTests(
          data.data.map((item) => ({
            ...item,
            is_out_lab: false,
            is_remote_outlab: true,
            test_price: item.final_price || item.testprice || 0,
          }))
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCenterTestlistWithID = async () => {
    try {
      const { data } = await axiosInstance.get(FETCH_LAB_CENTERS_TEST_LIST, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (data.status) {
        setCenterTests(
          data.data.map((test) => ({
            ...test,
            test_price: test.final_price || test.testprice || 0,
            is_remote_outlab: false,
            is_out_lab: false,
          }))
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCenterTestList = async () => {
    const formData = new FormData();
    formData.append("center_uid", center_uid);
    try {
      const { data } = await axiosInstance.post(
        GET_WITHOUT_ID_LAB_CENTER_TEST_LIST,
        formData,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      if (data.status) {
        setLabDetails(
          data.data.map((item) => ({
            ...item,
            is_remote_outlab: item.business_type !== "B2C",
            is_out_lab: false,
            test_price: item.final_price || item.testprice || 0,
          }))
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleShuffle = () => {
    const shuffled = [...labDetails].sort(() => 0.5 - Math.random());
    setShuffledDetails(shuffled);
  };

  useEffect(() => {
    if (authToken) {
      if (isCenterSelected) {
        fetchCenterTestList();
      } else {
        fetchCenterTestlistWithID();
        fetchOutLabTests();
      }
    }
  }, [authToken, center_uid]);

  useEffect(() => {
    if (details.length || remoteTests.length || centerTests.length) {
      setLabDetails([
        ...details.map((item) => ({
          ...item,
          is_out_lab: false,
          is_remote_outlab: false,
          test_price: item.test_price || item.final_price || item.testprice || 0,
        })),
        ...remoteTests,
        ...centerTests,
      ]);
    }
  }, [details, remoteTests, centerTests]);

  useEffect(() => {
    if (labDetails.length > 0) {
      handleShuffle();
    }
  }, [labDetails]);

  const options = labDetails.map((item) => ({
    value: `${item.testname}-${item.test_uid}`,
    label: `${item.testname} ${item.is_out_lab ? `(B2B | ${item.lab_name})` : ""} ${item.is_remote_outlab ? `(Outlab | ${item.center_name})` : ""}`,
    testData: item,
  }));

  const handleSelect = (value, option) => {
    const item = option.testData;
    if (!data.some((existing) => existing.key === item.test_uid)) {
      setData((prev) => [
        ...prev,
        {
          key: item.test_uid,
          testname: item.testname,
          test_price: item.test_price,
          params: item.param || [],
          is_out_lab: item.is_out_lab,
          is_remote_outlab: item.is_remote_outlab,
          concession_applicable: item.concession_applicable,
          lab_name: item.center_name,
          lab_uid: item.lab_uid,
          center_uid: item.center_uid,
        },
      ]);
    } else {
      alreadyAddedNotify();
    }
    setSearchTerm("");
  };

  return (
    <div className="flex flex-col">
      <AutoComplete
        options={options}
        value={searchTerm}
        onChange={setSearchTerm}
        onSelect={handleSelect}
        placeholder="Search Test Here"
        filterOption={(inputValue, option) =>
          option.label.toLowerCase().includes(inputValue.toLowerCase())
        }
        defaultActiveFirstOption
        className="h-12"
      />

      <div className="flex items-center gap-4 mt-4">
        <p>Suggestions: </p>
        <div className="flex flex-wrap gap-4 items-center">
          {shuffledDetails.slice(0, 5).map((item) => (
            <Suggestions
              key={item.test_uid + "-suggestion"}
              onClick={() => {
                handleShuffle();
                if (
                  !data.some((existing) => existing.key === item.test_uid)
                ) {
                  setData((prev) => [
                    ...prev,
                    {
                      key: item.test_uid,
                      testname: item.testname,
                      test_price: item.test_price,
                      params: item.param || [],
                      is_out_lab: item.is_out_lab,
                      is_remote_outlab: item.is_remote_outlab,
                      concession_applicable: item.concession_applicable,
                      lab_name: item.center_name,
                      lab_uid: item.lab_uid,
                      center_name: item.center_name,
                      center_uid: item.center_uid,
                    },
                  ]);
                } else {
                  alreadyAddedNotify();
                }
              }}
            >
              {item.testname}
            </Suggestions>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchTest;