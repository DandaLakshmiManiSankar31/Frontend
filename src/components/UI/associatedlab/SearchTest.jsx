import { axiosInstance } from "@config/axiosconfig";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import {
  FETCH_LAB_CENTERS_TEST_LIST,
  GET_OUT_LAB_TEST_LIST,
  GET_REMOTE_OUTLAB_TESTS,
} from "../../../config";
import { toast } from "react-toastify";
import { AutoComplete } from "antd";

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
  searchTerm,
  setSearchTerm,
  listOfSelectedTests,
}) => {
  const details = useSelector((state) => state.labInfo.data);
  const [labDetails, setLabDetails] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [remoteTests, setRemoteTests] = useState([]);
  const [centerTests, setCenterTests] = useState([]);
  const [shuffledDetails, setShuffledDetails] = useState([]);

  const fetchOutLabTests = async () => {
    try {
      const { data } = await axiosInstance.get(GET_REMOTE_OUTLAB_TESTS, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setRemoteTests(
          data.data.map((item) => {
            return { ...item, is_out_lab: false, is_remote_outlab: true };
          })
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCenterTestlist = async () => {
    try {
      const { data } = await axiosInstance.get(FETCH_LAB_CENTERS_TEST_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setCenterTests(
          data.data.map((test) => {
            return {
              ...test,
              test_price: test.final_price,
              is_remote_outlab: false,
              is_out_lab: true,
            };
          })
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  const shuffleArray = (array) => {
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [
        shuffledArray[j],
        shuffledArray[i],
      ];
    }
    return shuffledArray;
  };

  const handleShuffling = () => {
    if (labDetails.length !== 0) {
      const filteredDetails = labDetails.filter(
        (item) =>
          !listOfSelectedTests.some(
            (selected) => selected.test_uid === item.test_uid
          )
      );

      setShuffledDetails(shuffleArray(filteredDetails).slice(0, 5));
    }
  }

  useEffect(() => {
    if (authToken) {
      fetchCenterTestlist();
      fetchOutLabTests();
    }
  }, [authToken]);

  useEffect(() => {
    if (details.length) {
      setLabDetails([
        ...details.map((item) => {
          return { ...item, is_out_lab: false, is_remote_outlab: false };
        }),
        ...remoteTests,
        ...centerTests,
      ]);
    }
  }, [details, remoteTests, centerTests]);

  useEffect(() => {
    if (labDetails.length) {
      setShuffledDetails(shuffleArray(labDetails).slice(0, 5));
    }
  }, [labDetails])

  const options = labDetails.map((item) => ({
    value: item.testname,
    label: `${item.testname} ${item.is_out_lab ? `(B2B | ${item.lab_name})` : ""
      } ${item.is_remote_outlab ? "Outlab" : ""}`,
    testData: item,
  }));

  const handleSelect = (value, option) => {
    const isExited = listOfSelectedTests.some(
      (selected) => selected.test_uid === option.testData.test_uid
    );

    if (!isExited) {
      setData({
        test_uid: option.testData.test_uid,
        testname: option.testData.testname,
        test_price: option.testData.test_price || option.testData.testprice,
        is_out_lab: option.testData.is_out_lab,
        is_remote_outlab: option.testData.is_remote_outlab,
      });
      setSearchTerm(option.testData.testname);
    } else {
      alreadyAddedNotify();
    }
  };

  return (
    <div className="flex flex-col">
      <AutoComplete
        options={options}
        value={searchTerm}
        onChange={setSearchTerm}
        onSelect={handleSelect}
        placeholder="Search Test Here"
        filterOption={(inputValue, option) => {
          return option.value.toLowerCase().includes(inputValue.toLowerCase());
        }}
        defaultActiveFirstOption
      />
      <div className="flex items-center gap-4 mt-4">
        <p>Suggestions: </p>
        <div className="flex flex-wrap gap-4 items-center">
          {shuffledDetails?.map((item) => {
            const isExited = listOfSelectedTests.some(
              (selected) => selected.test_uid === item.test_uid
            );

            return (
              <Suggestions
                key={item.test_uid}
                onClick={() => {
                  if (!isExited) {
                    setData({
                      test_uid: item.test_uid,
                      testname: item.testname,
                      test_price: item.test_price || item.testprice,
                      is_out_lab: item.is_out_lab,
                      is_remote_outlab: item.is_remote_outlab,
                    });
                    setSearchTerm(item.testname);
                    handleShuffling();
                  } else {
                    alreadyAddedNotify();
                  }
                }}
                className={isExited ? "hidden" : ""}
              >
                {item.testname}
              </Suggestions>
            );

          })}
        </div>
      </div>
    </div>
  );
};

export default SearchTest;
