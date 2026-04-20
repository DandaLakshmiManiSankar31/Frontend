import React, { useEffect, useRef, useState } from "react";
import SearchTable from "../Universal/SearchTable";
import Title from "../UI/patiententry/Title";
import HorizontalLine from "../Universal/HorizontalLine";
import { useDispatch, useSelector } from "react-redux";
import {
  Checkbox,
  Modal,
  Table,
  Select as AntSelect,
  Spin,
  Tooltip,
} from "antd";
import { Input, Select } from "../styled/StyledComponents";
import {
  CloseCircleOutlined,
  RedoOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import Button from "../Universal/Button";
import Label from "../styled/Label";
import { EditFilled } from "@ant-design/icons";
import AntSpinner from "../Universal/AntSpinner";
import {
  Add_Remove_Lab_Test_Parameter_Post_Request,
  postReqForJson,
} from "../../Api/PostRequest";
import { AdvanceTestSettingsGet, useApiRequest } from "../../Api/GetRequest";
import { toast } from "react-toastify";
import { axiosInstance } from "@config/axiosconfig";
import {
  GET_PANEL_AND_LABS,
  GET_PARAM_OF_TEST_IN_ADVANCE_TEST_SETTING,
  TEST_LIST_OF_LAB,
  UPDATE_PARAMETER_SEQUENCE_OF_LAB_TEST,
  UPDATE_TEST_NAME_BY_LAB,
} from "../../config";
import { labDetailActions } from "../../store/getLabs";
import { RenderTestParameters } from "../UI/labManagement/renderTestParameter";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";

const RenderParameters = ({
  record,
  isRearrangeMode,
  isSelectMode,
  checkboxState,
  handleCheckboxChange,
  handleSaveParamSeq,
}) => {
  // Local state for ordering – initialized from record.param
  const [localParameters, setLocalParameters] = useState(record || []);
  useEffect(() => {
    if (!isRearrangeMode) {
      setLocalParameters(record);
    }
  }, [isRearrangeMode, record]);

  const onDragEnd = (result) => {
    if (!result.destination) return; // Dropped outside the list

    const items = Array.from(localParameters);
    // Remove the dragged item from its original position
    const [reorderedItem] = items.splice(result.source.index, 1);
    // Insert it into the new position
    items.splice(result.destination.index, 0, reorderedItem);
    setLocalParameters(items);
    handleSaveParamSeq(items);
  };

  // Inner component to ensure consistent width during dragging
  const DraggableItem = ({ item, index }) => {
    const itemRef = useRef(null);
    const [width, setWidth] = useState(null);

    // Measure the original width of the item when mounted
    useEffect(() => {
      if (itemRef.current) {
        setWidth(itemRef.current.offsetWidth);
      }
    }, []);

    return (
      <Draggable
        key={item.parameter_uid}
        draggableId={item.parameter_uid}
        index={index}
      >
        {(provided, snapshot) => (
          <div
            ref={(el) => {
              provided.innerRef(el);
              itemRef.current = el;
            }}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            style={{
              ...provided.draggableProps.style,
              zIndex: snapshot.isDragging ? 1000 : "auto",
              width: snapshot.isDragging && width ? width : "100%", // Ensure consistent width during drag
              background: snapshot.isDragging ? "#fafafa" : "inherit",
            }}
            className="flex items-center justify-between px-4 py-2 border border-gray-200 rounded-md bg-white"
          >
            {/* Left side: Checkbox and parameter name */}

            {<h1>{item?.parameter}</h1>}
            {/* Right side: Drag handle icon */}

            <div {...provided.dragHandleProps} className="cursor-move pl-5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-5 h-5 text-gray-500"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 5.25h16.5m-16.5 13.5h16.5M3.75 12h16.5"
                />
              </svg>
            </div>
          </div>
        )}
      </Draggable>
    );
  };

  return isRearrangeMode ? (
    // When Re-arrange mode is active, render a draggable list
    <div className="flex">
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId={`droppable-parameters-${record.uid}`}>
          {(provided) => (
            <div
              className="flex flex-col space-y-2"
              ref={provided.innerRef}
              {...provided.droppableProps}
              style={{ minHeight: "50px" }} // Prevents container collapse during dragging
            >
              {localParameters.map((item, index) => (
                <DraggableItem
                  key={item?.parameter_uid}
                  item={item}
                  index={index}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  ) : (
    // When not in Re-arrange mode, show a static list with optional checkboxes
    <div className="flex flex-col space-y-2">
      {record?.map((param) => (
        <div
          key={param.id}
          className="flex items-center space-x-2 p-2 bg-white"
        >
          {
            <input
              type="checkbox"
              checked={checkboxState[param?.parameter_uid] || false}
              className="form-checkbox h-5 w-5 text-blue-600"
              disabled={!isSelectMode}
              id={param.parameter_uid}
              onChange={(e) =>
                handleCheckboxChange(param.parameter_uid, e.target.checked)
              }
            />
          }

          <label htmlFor={param.parameter_uid}>{param.parameter}</label>
        </div>
      ))}
    </div>
  );
};

const AdvanceTestSettings = () => {
  const dispatch = useDispatch();
  const labDetails = useSelector((state) => state.labInfo?.data || []);
  const [tests, setTests] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [postLoading, setPostLoading] = useState(false);
  const [testParameter, setTestParameter] = useState([]);
  const [selectedTest, setSelectedTest] = useState(""); // State to store selected test
  const authToken = useSelector((state) => state.userInfo?.data || null);
  const [checkboxState, setCheckboxState] = useState({});
  const [refreshKey, setRefreshKey] = useState("");
  const [testParameterPostData, setTestParameterPostData] = useState({
    testuid: "",
    paramuid: [],
  });
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [isRearrangeMode, setIsRearrangeMode] = useState(false);
  const [selectedPanelEdit, setSelectedPanelEdit] = useState(null);
  const [testNameEdit, setTestNameEdit] = useState({
    test_uid: "",
    testname: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [parameterSeq, setParameterSeq] = useState([]);

  // Sample data for parameters
  const [parameters, setParameters] = useState([
    { id: "1", name: "Total Proteins" },
    { id: "2", name: "Albumin" },
    { id: "3", name: "Globulin" },
  ]);

  const {
    data: testListOfLab,
    loading: testListLoading,
    error: testListError,
    refetch: refetchTestList,
  } = useApiRequest(TEST_LIST_OF_LAB, "GET", null, authToken);

  const handleSaveOrder = async (test_uid, parametersArray) => {
    // Assuming record.uid is your test id

    const payload = {
      test_uid,
      parameters: parametersArray?.reduce((acc, param, index) => {
        acc[param.parameter_uid] = index + 1;
        return acc;
      }, {}),
    };
    // Now send `payload` to your backend with your preferred HTTP client

    const data = await postReqForJson(
      UPDATE_PARAMETER_SEQUENCE_OF_LAB_TEST,
      payload,
      setIsLoading,
      authToken
    );
    if (data.status) {
      console.log(data);
      refetch();
      setSelectedPanelEdit(null);
    } else {
      console.log("errorNotify");
    }

    // Example: axios.post('/api/updateOrder', payload)
  };

  const handleNameEdit = async () => {
    if (filteredTest[0].testname === testNameEdit.testname) {
      setSelectedPanelEdit(null);
      return;
    }
    const postData = testNameEdit;

    const data = await postReqForJson(
      UPDATE_TEST_NAME_BY_LAB,
      postData,
      setIsLoading,
      authToken
    );
    if (data.status) {
      refetch();
      refetchTestList();
      setSelectedPanelEdit(null);
    } else {
      console.log("errorNotify");
    }
  };

  const handleSaveParamSeq = (item) => {
    setParameterSeq(item);
  };

  const {
    data: testParamOfLab,
    loading: testListingLoading,
    error: testListingError,
    refetch,
  } = useApiRequest(
    selectedTest &&
      `${GET_PARAM_OF_TEST_IN_ADVANCE_TEST_SETTING}?testuid=${selectedTest}`,
    "GET",
    null,
    authToken
  );

  useEffect(() => {
    if (testParamOfLab) {
      setTestParameter(testParamOfLab);
      setTestParameterPostData((prevState) => ({
        ...prevState,
        paramuid: testParamOfLab
          .filter((test) => test.exists_in_lab)
          .map((test) => test.parameter_uid),
      }));
    }
  }, [testParamOfLab]);

  const handleTestChange = (value) => {
    setSelectedTest(value);

    // Find the selected test
    const selectedTestData = testParameter.find((test) => test.uid === value);

    if (selectedTestData) {
      // Initialize checkbox state based on `exists_in_lab`
      const initialCheckboxState = {};
      const initialParamUIDs = [];

      selectedTestData.forEach((param) => {
        if (param.exists_in_lab) {
          initialCheckboxState[param.parameter_uid] = true;
          initialParamUIDs.push(param.parameter_uid);
        } else {
          initialCheckboxState[param.parameter_uid] = false;
        }
      });

      // Update checkbox state
      setCheckboxState(initialCheckboxState);

      // Update testParameterPostData
      setTestParameterPostData({
        testuid: value, // Set the selected test UID
        paramuid: initialParamUIDs, // Set the initially checked parameters
      });
      setRefreshKey((prevKey) => prevKey + 1);
    }
  };

  useEffect(() => {
    if (testParameter?.length) {
      const initialState = {};
      testParameter.forEach((param) => {
        initialState[param.parameter_uid] = param.exists_in_lab;
      });

      setCheckboxState(initialState);
    }
  }, [testParameter]);

  const handleCheckboxChange = (paramuid, isChecked) => {
    // Update the checkbox state
    setCheckboxState((prevState) => ({
      ...prevState,
      [paramuid]: isChecked,
    }));

    // Update the post data
    setTestParameterPostData((prevState) => {
      const updatedParamuid = isChecked
        ? [...prevState.paramuid, paramuid] // Add if checked
        : prevState.paramuid.filter((id) => id !== paramuid); // Remove if unchecked

      return {
        ...prevState,
        paramuid: updatedParamuid,
      };
    });
  };

  const renderTestParameters = (record) => {
    return (
      <div className="flex flex-col gap-2">
        {record?.map((item) => {
          const checked = checkboxState[item.parameter_uid] || false;

          return (
            <div
              className="flex items-center justify-between"
              key={item.parameter_uid}
            >
              <Checkbox
                checked={checked}
                onChange={(e) =>
                  handleCheckboxChange(item.parameter_uid, e.target.checked)
                }
              >
                {item.parameter}
              </Checkbox>
              {/* <div className="w-52]">
                <Select>
                  <option value="">Select method</option>
                </Select>
              </div> */}
            </div>
          );
        })}
      </div>
    );
  };

  const filteredTest = testParameter.filter(
    (test) => test.uid === selectedTest
  );

  useEffect(() => {
    const getLabs = async (params) => {
      try {
        const { data } = await axiosInstance.get(GET_PANEL_AND_LABS, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          dispatch(labDetailActions.updateLabDetails(data.data));
          refetch();
        }
      } catch (error) {
        console.log(error);
      }
    };
    getLabs();
  }, [testNameEdit]);

  const handleUpdate = async (testuid) => {
    // if (!testuid || testParameterPostData.paramuid.length === 0) {
    //   alert("Please select parameters to update.");
    //   return;
    // }

    setLoading(true);
    try {
      const postData = {
        testuid: testuid,
        paramuidArr: testParameterPostData.paramuid,
      };

      const result = await Add_Remove_Lab_Test_Parameter_Post_Request(
        postData,
        setLoading,
        authToken
      );

      if (result?.status === true) {
        // setTestParameterPostData({ testuid: "", paramuid: [] });
        // getLabs();
        setIsSelectMode(false);
        refetch();
        toast.success("Update successful!");
      } else {
        toast.error("Update failed. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting:", error);
      toast.error(`Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  {
    if (!testParameter) return <AntSpinner />;
  }

  return (
    <div className="px-12 bg-white">
      <Title title={"Advance Test Settings"} />
      <HorizontalLine />

      {/* Dropdown to select test */}
      <div className="mb-4">
        <Label title="Select Test" />
        <AntSelect
          style={{ width: "100%" }}
          value={selectedTest}
          onChange={(e) => handleTestChange(e)}
          placeholder="Select a test"
          showSearch
          optionFilterProp="children"
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
        >
          {testListOfLab?.map((test) => (
            <AntSelect.Option key={test.test_uid} value={test.test_uid}>
              {test.testname}
            </AntSelect.Option>
          ))}
        </AntSelect>
      </div>

      {/* Show the table only for the selected test */}
      {/* {selectedTest ? (
        <Table
          columns={columns}
          dataSource={filteredTest || []}
          loading={loading}
        />
      ) : (
        <>Please Select any Test</>
      )} */}

      <div className="p-1">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-2 border-b text-left">S.No.</th>
              <th className="py-2 px-4 border-b text-left">Test Name</th>
              <th className="py-2 px-4 border-b text-left">Parameter</th>
              <th className="py-2 px-4 border-b text-left">
                Action For Parameter
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTest.length > 0 ? (
              <tr key={filteredTest[0].uid} className="border-b">
                <td className="py-2 px-4 w-[5%]">1</td>
                <td className="py-2 px-4 w-[25%]">
                  <div className="flex justify-between items-center gap-2">
                    <div className="w-[163px]">
                      {selectedPanelEdit !== filteredTest[0].uid ? (
                        <div className="p-2">{filteredTest[0].testname}</div>
                      ) : (
                        <div className="border-2 flex items-center p-2 justify-between bg-white">
                          <input
                            type="text"
                            placeholder="Enter Amount"
                            className="border-0 focus:outline-none bg-transparent"
                            value={testNameEdit?.testname}
                            onChange={(e) =>
                              setTestNameEdit({
                                ...testNameEdit,
                                testname: e.target.value,
                              })
                            }
                          />
                          {/* You can display a spinner or save icon here */}
                        </div>
                      )}
                    </div>
                    {selectedPanelEdit !== filteredTest[0].uid ? (
                      <Tooltip title={"Edit Test Name"}>
                        <div
                          className="mr-10"
                          onClick={() => {
                            setTestNameEdit({
                              test_uid: filteredTest[0].uid,
                              testname: filteredTest[0].testname,
                            });
                            setSelectedPanelEdit((prev) =>
                              prev === filteredTest[0].uid
                                ? null
                                : filteredTest[0].uid
                            );
                          }}
                        >
                          <EditFilled className="text-lg cursor-pointer" />
                        </div>
                      </Tooltip>
                    ) : (
                      <div
                        onClick={handleNameEdit}
                        className="py-3 px-6 cursor-pointer border rounded-md bg-primary text-white"
                      >
                        Save
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-2 px-4 w-[30%]">
                  {/* Render parameters for the first test */}
                  <RenderParameters
                    record={filteredTest}
                    isRearrangeMode={isRearrangeMode}
                    isSelectMode={isSelectMode}
                    checkboxState={checkboxState}
                    handleCheckboxChange={handleCheckboxChange}
                    // handleSaveOrder={handleSaveOrder}
                    handleSaveParamSeq={handleSaveParamSeq}
                  />
                </td>
                <td className="py-2 px-4 w-[25%]">
                  {/* Buttons to toggle modes */}
                  <div className="flex items-center space-x-2">
                    {!isRearrangeMode && !isSelectMode ? (
                      <div
                        className="border-[#07d2ff] border-[1px] text-center px-4 py-3 rounded-md min-w-28"
                        onClick={() => setIsRearrangeMode((prev) => !prev)}
                      >
                        Re-arrange
                      </div>
                    ) : (
                      <div>
                        {!isSelectMode && parameterSeq && (
                          <Button
                            onClick={() => {
                              handleSaveOrder(
                                parameterSeq[0]?.uid,
                                parameterSeq
                              );
                              setIsRearrangeMode((prev) => !prev);
                            }}
                            title={"Save"}
                          />
                        )}
                      </div>
                    )}
                    {isSelectMode && !isRearrangeMode ? (
                      <Button
                        title={"Save"}
                        onClick={() => {
                          setTestParameterPostData((prev) => ({
                            ...prev,
                            testuid: filteredTest[0]?.uid,
                          }));
                          handleUpdate(filteredTest[0]?.uid);
                        }}
                        disabled={loading}
                      />
                    ) : (
                      !isRearrangeMode && (
                        <Button
                          title={" Select & Deselect"}
                          onClick={() => {
                            setIsSelectMode(true);
                          }}
                          // disabled={loading}
                        />
                      )
                    )}

                    {(isRearrangeMode || isSelectMode) && (
                      <div className="pl-10">
                        <Tooltip title={"Cancel"}>
                          <CloseCircleOutlined
                            className="text-2xl cursor-pointer flex items-center justify-center"
                            onClick={() => {
                              if (isSelectMode) {
                                setIsSelectMode(false);
                                refetch();
                              } else {
                                setIsRearrangeMode((prev) => !prev);
                                handleSaveParamSeq([]);
                              }
                            }}
                          />
                          {/* <div
                            title={"x"}
                            onClick={() => {
                              isSelectMode
                                ? setIsSelectMode(false)
                                : setIsRearrangeMode((prev) => !prev);
                            }}
                            className="border rounded-full p-2 w-6 h-6 flex items-center justify-center"
                          >
                            X
                          </div> */}
                        </Tooltip>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              <>Please Select any Test</>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdvanceTestSettings;
