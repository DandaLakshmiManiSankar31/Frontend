import { useEffect, useState } from "react";
import { Table, Spin, Modal, Switch, Button } from "antd";
import {
  EditOutlined,
  RedoOutlined, SettingOutlined,
  CheckOutlined,
  CloseOutlined, CaretDownOutlined
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import Spinner from "../../Universal/Spinner";
import {
  UPDATE_TEST_PRICE, UPDATE_REF_RANGE, GET_OUT_LAB_TEST_LIST,
  TOGGLE_TEST_CONCESSION,
  GET_TEST_PARAMETER_FOOTER,
  FETCH_TEST_FOOTER,
  RESET_TEST_PARAMETER_REF_RANGE,
  UPDATE_TEST_FOOTER,
  RESET_TEST_FOOTER
} from "../../../config";
import { getData } from "../../../utils/local";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getTestsData } from "../../../utils/testData";
import { labDetailActions } from "../../../store/getLabs";

import Label from "../../styled/Label";
import { jwtDecode } from "jwt-decode";
import Delete from "../../../assets/icons/delete.svg";
import SearchTable from "../../Universal/SearchTable";
import { axiosInstance } from "@config/axiosconfig";
import HorizontalLine from "../../Universal/HorizontalLine";
import { Link } from "react-router-dom";
import { Input, Select } from "../../styled/StyledComponents";
import {
  ClassicEditor,
  Context,
  Bold,
  Essentials,
  Italic,
  Paragraph,
  ContextWatchdog,
  Heading,
  List,
  TableToolbar,
  Table as ckEditorTable,
} from "ckeditor5";
import { CKEditor, CKEditorContext } from "@ckeditor/ckeditor5-react";
import Title from "../patiententry/Title";
import Reset from "../../../assets/icons/reset-icon.svg";
import ButtonUni from "../../Universal/Button";
import { CSVLink } from "react-csv";
import moment from "moment";
import ConfirmationModal from "../../Universal/ConfirmationModal";
import ResetSvg from "../../../assets/confirmationicons/reset.svg";
import MethodSelector from "./MethodSelector";
// const Select = styled.select`
//   border: 1px solid #adadad;
//   background: #fafafa;
// `;

const notify = () => toast.success("Price updated succesfully!");
const toggleNotify = () => toast.success("Discount has been applied!");
const deactiveNotify = () => toast.error("Discount has been removed!");
const warnNotify = () => toast.warn("Please change value to update!");
const errorNotify = () => toast.error("Something went wrong. Try again later!");
const addRefNotify = () =>
  toast.success("New Reference Range Added Succesfully!");
const updateRefNotify = () =>
  toast.success("Reference Range Updated Succesfully!");
const accessNotify = () => toast.error("You don't have access to update this!");
const removeNotify = () =>
  toast.success("Reference Range removed succesfully!");
const resetNotify = () => toast.success("Reference Range reset successfully!");
const testFooterNotify = () =>
  toast.success("Test Footer updated successfully!");
const resetTestFooterNotify = () =>
  toast.success("Test Footer reset successfully!");

const ckConfig = {
  plugins: [
    Essentials,
    Bold,
    Italic,
    Paragraph,
    Heading,
    List,
    ckEditorTable,
    TableToolbar,
  ],
  toolbar: [
    "undo",
    "redo",
    "|",
    "bold",
    "italic",
    "|",
    "heading",
    "bulletedList",
    "numberedList",
    "insertTable",
    "tableColumn",
    "tableRow",
    "mergeTableCells",
  ],
};

const FinalPreview = () => {
  const [data, setData] = useState([]);
  const [selectedParam, setSelectedParam] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPanelEdit, setSelectedPanelEdit] = useState(null);
  const [childPanelData, setChildPanelData] = useState([]);
  const [priceIsLoading, setPriceIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmTestReset, setConfirmTestReset] = useState(false);
  const [confirmFooterReset, setConfirmFooterReset] = useState(false);
  const [testPriceVal, setTestPriceVal] = useState({
    lab_uid: "",
    test_uid: "",
    price: "",
  });

  const [paramPriceVal, setParamPriceVal] = useState({
    lab_uid: "",
    parameter_uid: "",
    test_uid: "",
    price: "",
  });
  const [refRangesToDisplay, setRefRangesToDisplay] = useState([]);
  const [newRefData, setNewRefData] = useState({
    test_uid: "",
    parameter_uid: "",
    dayfrom: "",
    dayto: "",
    gender: "M",
    normalrange: "",
    panichigh: "",
    paniclow: "",
    default: "",
  });

  const [paramIsLoading, setParamIsLoading] = useState(false);
  const [decodedToken, setDecodedToken] = useState(undefined);
  const [tableData, setTableData] = useState([]);
  const [outLabTests, setOutLabTests] = useState([]);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [testFooter, setTestFooter] = useState("");
  const [paramUnit, setParamUnit] = useState("");
  const [parameterFooter, setParameterFooter] = useState("");
  const [testFooterIsOpen, setTestFooterIsOpen] = useState({
    open: false,
    test_uid: "",
    test_name: "",
  });
  const [isDropDownOpen, setIsDropDownOpen] = useState(null);
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [parameter, setParameter] = useState();

  const labDetails = useSelector((state) => state.labInfo.data);

  const dispatch = useDispatch();

  const authToken = getData("token");

  const columns = [
    {
      title: "S.No.",
      render: (_, record, index) => {
        const { current, pageSize } = record.pagination;
        return <p>{(current - 1) * pageSize + index + 1}</p>;
      },
    },
    {
      title: "Test Name",
      dataIndex: "testName",
      render: (text, record, index) => {
        let isDropDown;
        record.childData.map((item) => (isDropDown = isDropDownOpen == index));

        return (
          <div className={`flex gap-2 items-center bg-transparent`}>
            <div className="w-1/2">
              <p>{text}</p>
              <div className="flex gap-2 mt-2 items-center">
                <Button
                  className="bg-primary rounded-lg w-fit p-1 h-fit flex flex-col items-center"
                  onClick={() => {
                    setTestFooterIsOpen({
                      open: true,
                      test_uid: record.testuid,
                      test_name: record.testName,
                    });
                    // setTestFooter(record.test_footer || "");
                    getTestFooter(record.testuid);
                  }}
                >
                  <SettingOutlined className="text-white" />
                </Button>
                <p className="gray-text">Test Footer</p>
              </div>
            </div>

            <div className="w-1/2 flex flex-col gap-2">
              {record.childData
                .slice(0, isDropDown ? record.childData.length : 3)
                .map((item, index) => (
                  <div
                    className="flex gray-text gap-2 text-xs"
                    key={item.parameter}
                  >
                    <p>
                      {index + 1}. {item.parameter}
                    </p>
                  </div>
                ))}

              <div>
                {record.childData.length > 3 && (
                  <Button
                    type="link"
                    onClick={() => setIsDropDownOpen(isDropDown ? null : index)}
                    className="text-gray-500 w-1/2 flex"
                    style={{ paddingLeft: 0 }}
                  >
                    <span> {isDropDown ? "See Less" : "See More"}</span>
                    <CaretDownOutlined
                      className={`transition-all duration-300 pt-1 ${isDropDown ? "rotate-180" : ""
                        }`}
                    />
                  </Button>
                )}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      title: "Price",
      dataIndex: "testPrice",
      render: (text, record) => (
        <>
          {!(selectedPanelEdit === record.key) && (
            <p className="p-2 w-[163px]">₹ {text}</p>
          )}
          {selectedPanelEdit === record.key && (
            <div className="border-2 flex items-center p-2 justify-between bg-white">
              <input
                type="number"
                placeholder="Enter Amount"
                className="border-0 focus:outline-none bg-transparent w-[163px]"
                value={testPriceVal.price}
                onChange={(e) =>
                  setTestPriceVal({ ...testPriceVal, price: e.target.value })
                }
              />
              {priceIsLoading ? (
                <Spin />
              ) : (
                <RedoOutlined
                  style={{ color: "green", fontSize: "20px" }}
                  className="cursor-pointer"
                  onClick={testPricePost}
                />
              )}
            </div>
          )}
        </>
      ),
    },
    {
      title: (
        <div>
          <p className="text-center">Action</p>
          <div className="flex justify-between whitespace-nowrap gap-8 mt-4">
            <p>Edit ₹</p>
            <p>Ref. Ranges</p>
            <p>Method</p>
            {decodedToken?.user_type === "ADMIN" && <p>Discount</p>}
          </div>
        </div>
      ),
      render: (_, record, index) => {
        return (
          <div className="flex justify-between gap-8">
            <div className="flex flex-col gap-4">
              {/* {Number((current - 1) * pageSize + index + 1) % 10 === 1 && } */}
              {/* <p className="whitespace-nowrap">Edit ₹</p> */}
              <EditOutlined
                className="text-lg cursor-pointer"
                onClick={() => {
                  if (decodedToken?.user_type !== "ADMIN") {
                    if (
                      decodedToken?.permissions?.includes("edit-test-price")
                    ) {
                      setTestPriceVal({
                        lab_uid: record.labuid,
                        test_uid: record.testuid,
                        price: record.testPrice,
                      });
                      setSelectedPanelEdit((prev) =>
                        prev === record.key ? null : record.key
                      );
                    } else {
                      accessNotify();
                    }
                  } else {
                    setTestPriceVal({
                      lab_uid: record.labuid,
                      test_uid: record.testuid,
                      price: record.testPrice,
                    });
                    setSelectedPanelEdit((prev) =>
                      prev === record.key ? null : record.key
                    );
                  }
                }}
              />
            </div>

            <div className="flex flex-col gap-4">
              {/* <p className="whitespace-nowrap">Ref. Ranges</p> */}
              <SettingOutlined
                className="text-lg cursor-pointer"
                onClick={() => {
                  if (decodedToken?.user_type !== "ADMIN") {
                    if (
                      decodedToken?.permissions?.includes(
                        "view-reference-range-option"
                      )
                    ) {
                      handlePanelClick(record.testName, record.childData);
                      setOpen(true);
                    } else {
                      accessNotify();
                    }
                  } else {
                    handlePanelClick(record.testName, record.childData);
                    setOpen(true);
                  }
                }}
              />
            </div>
            <div>
              <span
                onClick={() => {
                  setIsModalOpen(true);
                  setParameter(record);
                }}
                className="cursor-pointer inline-block"
              >
                <img src="/addmethod.svg" alt="Add Method" className="w-6 h-6" />
              </span>
            </div>

            {decodedToken?.user_type === "ADMIN" && (
              <div className="flex flex-col gap-4">
                <Switch
                  checkedChildren={<CheckOutlined />}
                  unCheckedChildren={<CloseOutlined />}
                  loading={switchLoading}
                  defaultValue={record.concession_applicable}
                  onChange={() =>
                    toggleConcession(
                      record.testuid,
                      !record.concession_applicable
                    )
                  }
                />
              </div>
            )}
          </div>
        );
      },
    },
  ];

  const headers = [
    { label: "S.No.", key: "S_No" },
    { label: "Test Name", key: "test_name" },
    { label: "Test Parameter", key: "test_params" },
    { label: "Active", key: "testPrice" },
  ];

  const csvData = tableData.flatMap((record, index) =>
    record?.childData?.map((param, paramIndex) => ({
      S_No: paramIndex === 0 ? index + 1 : "",
      test_name: paramIndex === 0 ? record?.testName || "N/A" : "",
      test_params: param.parameter || "N/A",
    }))
  );

  const childPanelColumn = [
    {
      title: "Special Case",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <p className="h-[32px] pt-2 font-semibold">{item.specialcase}</p>
          ))}
        </div>
      ),
    },
    {
      title: "Entry",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <p className="h-[32px] pt-2 font-semibold">
              {item.entrytype === "D"
                ? "Day"
                : item.entrytype === "M"
                  ? "Month"
                  : "Year"}
            </p>
          ))}
        </div>
      ),
    },
    {
      title: "Age (From - To)",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <p className="h-[32px] pt-2 font-semibold">
              {item.dayfrom} - {item.dayto}
            </p>
          ))}
        </div>
      ),
    },
    {
      title: "Gender",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <p className="h-[32px] pt-2 font-semibold">
              {item.gender === "M" ? "Male" : "Female"}
            </p>
          ))}
        </div>
      ),
    },
    {
      title: "Normal Range",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>

          {record?.ref_range?.map((item, index) => (
            <input
              key={index}
              defaultValue={item.normalrange}
              className={`border-[1px] p-1 focus:outline-none bg-transparent border-[#CBCBCB] rounded-lg ${record?.is_empty_ref_range && "cursor-not-allowed"}`}
              onChange={(e) => {
                record.status
                  ? setNewRefData((prevRef) => ({
                    ...prevRef,
                    normalrange: e.target.value,
                  }))
                  : updateNewRefRange(index, e.target.value, "normalrange");
              }}
              disabled={record?.is_empty_ref_range}
            />

          ))}
        </div>
      ),
    },
    {
      title: "Normal Results / Panic Low",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <input
              key={index}
              defaultValue={item?.paniclow || item?.normalresults?.join(", ")}
              className={`border-[1px] p-1 focus:outline-none bg-transparent border-[#CBCBCB] rounded-lg ${(record?.is_textual_report || record?.is_empty_ref_range || record?.is_refer_interpretation) && "cursor-not-allowed"}`}
              onChange={(e) => {
                record.status
                  ? setNewRefData((prevRef) => ({
                    ...prevRef,
                    paniclow: e.target.value,
                  }))
                  : updateNewRefRange(index, e.target.value, "paniclow");
              }}
              disabled={record?.is_textual_report || record?.is_empty_ref_range || record?.is_refer_interpretation}
            />
          ))}
        </div>
      ),
    },
    {
      title: "Possible Results / Panic High",
      render: (_, record, index) => (
        <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
          {record?.ref_range?.map((item, index) => (
            <input
              key={index}
              defaultValue={item?.panichigh || item?.possibleresults?.join(", ")}
              className={`border-[1px] p-1 focus:outline-none bg-transparent border-[#CBCBCB] rounded-lg ${(record?.is_textual_report || record?.is_empty_ref_range || record?.is_refer_interpretation) && "cursor-not-allowed"}`}
              onChange={(e) => {
                record.status
                  ? setNewRefData((prevRef) => ({
                    ...prevRef,
                    panichigh: e.target.value,
                  }))
                  : updateNewRefRange(index, e.target.value, "panichigh");
              }}
              disabled={record?.is_textual_report || record?.is_empty_ref_range || record?.is_refer_interpretation}
            />
          ))}
        </div>
      ),
    },
    // {
    //   title: "Default",
    //   render: (_, record, index) => (
    //     <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
    //       {record?.ref_range?.map((item, index) => (
    //         <div className="flex gap-2 items-center" key={index}>
    //           <input defaultValue={item.default} className="border-2 flex-grow p-1 focus:outline-none bg-transparent"
    //             onChange={(e) => {
    //               record.status ? setNewRefData(prevRef => ({
    //                 ...prevRef,
    //                 default: e.target.value
    //               })) : updateNewRefRange(index, e.target.value, "default");
    //             }}
    //           />
    //           {!record.status && <button onClick={() => { removeRefRange(index, record.testuid, record.paramuid) }} disabled={paramIsLoading}>{paramIsLoading ? <Spin /> : <img src={Delete} />}</button>}
    //         </div>
    //       ))}
    //     </div>
    //   )
    // },
    // {
    //   title: "Action",
    //   render: (_, record, index) => (
    //     <div className={`flex flex-col gap-4 ${index === 1 && "mt-10"}`}>
    //       {(record.ref_range && record.ref_range.length) &&
    //         <button className="p-2 h-max whitespace-nowrap bg-primary rounded-lg text-white" onClick={() => {
    //           if (record.status) {
    //             if (decodedToken?.user_type !== "ADMIN") {
    //               if (decodedToken?.permissions?.includes("add-reference-ranges")) {
    //                 addNewRefRange();
    //               } else {
    //                 accessNotify();
    //               }
    //             }
    //             else {
    //               addNewRefRange();
    //             }
    //           } else {
    //             if (decodedToken?.user_type !== "ADMIN") {
    //               if (decodedToken?.permissions?.includes("add-reference-ranges")) {
    //                 updateRefRangeApi()
    //               } else {
    //                 accessNotify();
    //               }
    //             }
    //             else {
    //               updateRefRangeApi()
    //             }
    //           }

    //         }}
    //           disabled={paramIsLoading}>
    //           {paramIsLoading ? "Updating..." : record.status ? "Add" : "Update"}
    //         </button>
    //       }

    //     </div>
    //   ),
    // }
  ];

  const outLabColumns = [
    {
      title: "S.No.",
      render: (_, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      dataIndex: "testname",
    },
    {
      title: "Price",
      render: (_, record) => <p>₹ {record.test_price}</p>,
    },
    {
      title: "Action",
      render: () => (
        <div className="flex gap-4">
          <SettingOutlined className="text-lg cursor-pointer" />
          <img src={Delete} alt="" />
        </div>
      ),
    },
  ];

  const fetchOutLabTests = async () => {
    try {
      const { data } = await axiosInstance.get(GET_OUT_LAB_TEST_LIST, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        setOutLabTests(
          data.data.map((item) => {
            return { ...item, key: item.test_uid };
          })
        );
      } else {
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // const addNewRefRange = () => {
  //   const formData = new URLSearchParams();

  //   for (const key in newRefData) {
  //     formData.append(key, newRefData[key]);
  //   }

  //   const newRefApi = async () => {
  //     setParamIsLoading(true);
  //     try {
  //       const { data } = await axiosInstance.post(ADD_NEW_REF_RANGE, formData, {
  //         headers: {
  //           Authorization: `Bearer ${authToken}`,
  //         },
  //       });

  //       if (data.status) {
  //         afterAddNewSuccess();
  //         setParamIsLoading(false);
  //         addRefNotify();
  //         console.log(data);
  //       } else {
  //         setParamIsLoading(false);
  //         errorNotify();
  //         console.log(data);
  //       }
  //     } catch (error) {
  //       setParamIsLoading(false);
  //       errorNotify();
  //       console.log(error);
  //     }
  //   };

  //   newRefApi();
  // };

  const updateNewRefRange = (index, val, key) => {
    const statusFalseData = refRangesToDisplay.filter((item) => !item.status);

    if (
      statusFalseData.length > 0 &&
      index >= 0 &&
      index < statusFalseData[0].ref_range.length
    ) {
      const updatedRefRanges = [...refRangesToDisplay]; // Create a copy of refRangesToDisplay array
      const updatedRefRange = [...statusFalseData[0].ref_range]; // Create a copy of ref_range at the specified index

      // Clone the object at the specified index to ensure it's mutable
      const updatedRefRangeItem = { ...updatedRefRange[index] };

      // Update the value at the specified key
      updatedRefRangeItem[key] = val;

      // Update the ref_range array with the modified object
      updatedRefRange[index] = updatedRefRangeItem;

      // Update the ref_range of the status: false object
      updatedRefRanges.find((item) => item.status === false).ref_range =
        updatedRefRange;

      // Update state with the updated array
      setRefRangesToDisplay(updatedRefRanges);
    }
  };

  // const removeRefRange = (indexToRemove, testuid, paramuid) => {
  //   setParamIsLoading(true);

  //   const postData = {
  //     testuid: testuid,
  //     parameteruid: paramuid,
  //     refIndex: indexToRemove,
  //   };

  //   const formData = new URLSearchParams();

  //   for (const key in postData) {
  //     formData.append(key, postData[key]);
  //   }

  //   const removeApi = async () => {
  //     try {
  //       const { data } = await axiosInstance.post(REMOVE_REF_RANGE, formData, {
  //         headers: {
  //           Authorization: `Bearer ${authToken}`,
  //         },
  //       });

  //       if (data.status) {
  //         setParamIsLoading(false);
  //         afterRemoveSuccess(indexToRemove, testuid, paramuid);
  //         console.log(data);
  //         removeNotify();
  //       } else {
  //         setParamIsLoading(false);
  //         console.log(data);
  //         errorNotify();
  //       }
  //     } catch (error) {
  //       console.log(error);
  //       setParamIsLoading(false);
  //       errorNotify();
  //     }
  //   };

  //   removeApi();
  // };

  const updateRefRangeApi = () => {
    setParamIsLoading(true);
    const cleanedFooter = stripFigureWrapper(parameterFooter);

    const dataToPost = {
      ...refRangesToDisplay[0],
      parameter_footer: cleanedFooter,
    };

    const updateApi = async () => {
      try {
        const { data } = await axiosInstance.post(
          UPDATE_REF_RANGE,
          dataToPost,
          {
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (data.status) {
          afterUpdateSuccess(dataToPost);
          updateRefNotify();
        } else {
          errorNotify();
        }
      } catch (error) {
        setParamIsLoading(false);
        console.log(error);
        errorNotify();
      } finally {
        setParamIsLoading(false);
      }
    };

    updateApi();
  };

  // const afterAddNewSuccess = () => {
  //   // Update refRangesToDisplay
  //   const updatedRefRanges = [...refRangesToDisplay];
  //   let updatedRefRange = [];

  //   if (updatedRefRanges[1].ref_range) {
  //     updatedRefRange = [...updatedRefRanges[1].ref_range];
  //   }

  //   updatedRefRange.push({
  //     dayfrom: newRefData.dayfrom,
  //     dayto: newRefData.dayto,
  //     normalrange: newRefData.normalrange,
  //     panichigh: newRefData.panichigh,
  //     paniclow: newRefData.paniclow,
  //     default: newRefData.default,
  //     gender: newRefData.gender,
  //   });

  //   updatedRefRanges[1].ref_range = updatedRefRange;

  //   setRefRangesToDisplay(updatedRefRanges);

  //   // Update labDetails
  //   const updatedLabDetails = JSON.parse(JSON.stringify(labDetails));
  //   const matchedObject = updatedLabDetails.find((item) =>
  //     item.param.some(
  //       (param) => param.parameter_uid === newRefData.parameter_uid
  //     )
  //   );
  //   if (matchedObject) {
  //     const paramIndex = matchedObject.param.findIndex(
  //       (param) => param.parameter_uid === newRefData.parameter_uid
  //     );
  //     if (paramIndex !== -1) {
  //       const updatedRefRange = [
  //         ...(matchedObject.param[paramIndex].ref_range
  //           ? matchedObject.param[paramIndex].ref_range
  //           : []),
  //       ];

  //       updatedRefRange.push({
  //         dayfrom: newRefData.dayfrom,
  //         dayto: newRefData.dayto,
  //         normalrange: newRefData.normalrange,
  //         panichigh: newRefData.panichigh,
  //         paniclow: newRefData.paniclow,
  //         default: newRefData.default,
  //         gender: newRefData.gender,
  //       });

  //       matchedObject.param[paramIndex].ref_range = updatedRefRange;
  //       const matchedObjectIndex = updatedLabDetails.findIndex(
  //         (item) => item === matchedObject
  //       );
  //       if (matchedObjectIndex !== -1) {
  //         updatedLabDetails[matchedObjectIndex] = matchedObject;
  //       }
  //     } else {
  //       console.error(
  //         "Param object not found with matching parameter_uid in the labDetails"
  //       );
  //     }
  //   } else {
  //     console.error(
  //       "Object not found in labDetails with matching parameter_uid"
  //     );
  //   }
  //   dispatch(labDetailActions.updateLabDetails(updatedLabDetails));

  //   // Update childPanelData
  //   const updatedChildPanelData = JSON.parse(JSON.stringify(childPanelData));
  //   const matchedChildPanel = updatedChildPanelData.find(
  //     (item) => item.key === newRefData.parameter_uid
  //   );
  //   if (matchedChildPanel) {
  //     console.log("matchedChildPanel", matchedChildPanel);
  //     if (matchedChildPanel.ref_range) {
  //       matchedChildPanel.ref_range.push({
  //         dayfrom: newRefData.dayfrom,
  //         dayto: newRefData.dayto,
  //         normalrange: newRefData.normalrange,
  //         panichigh: newRefData.panichigh,
  //         paniclow: newRefData.paniclow,
  //         default: newRefData.default,
  //         gender: newRefData.gender,
  //       });
  //     } else {
  //       matchedChildPanel.ref_range = [];
  //       matchedChildPanel.ref_range.push({
  //         dayfrom: newRefData.dayfrom,
  //         dayto: newRefData.dayto,
  //         normalrange: newRefData.normalrange,
  //         panichigh: newRefData.panichigh,
  //         paniclow: newRefData.paniclow,
  //         default: newRefData.default,
  //         gender: newRefData.gender,
  //       });
  //     }
  //   } else {
  //     console.error(
  //       "Object not found in childPanelData with matching parameter_uid"
  //     );
  //   }
  //   setChildPanelData(updatedChildPanelData);
  // };

  const afterUpdateSuccess = (updatedData) => {
    const updatedLabDetails = JSON.parse(JSON.stringify(labDetails)); // Deep clone

    const matchedObject = updatedLabDetails.find(
      (item) =>
        item.test_uid === updatedData.testuid &&
        item.param.some((param) => param.parameter_uid === updatedData.paramuid)
    );

    if (matchedObject) {
      const paramIndex = matchedObject.param.findIndex(
        (param) => param.parameter_uid === updatedData.paramuid
      );

      if (paramIndex !== -1) {
        const updatedRefRange = [...matchedObject.param[paramIndex].ref_range];

        updatedRefRange.forEach((ref, index) => {
          const refData = updatedData.ref_range[index];
          updatedRefRange[index] = {
            ...ref,
            dayfrom: refData.dayfrom,
            dayto: refData.dayto,
            normalrange: refData.normalrange,
            panichigh: refData?.panichigh,
            paniclow: refData?.paniclow,
            default: refData.default,
            gender: refData.gender,
          };
        });

        matchedObject.param[paramIndex].ref_range = updatedRefRange;

        const matchedObjectIndex = updatedLabDetails.findIndex(
          (item) => item === matchedObject
        );

        if (matchedObjectIndex !== -1) {
          updatedLabDetails[matchedObjectIndex] = matchedObject;
        }

        dispatch(labDetailActions.updateLabDetails(updatedLabDetails));

        setRefRangesToDisplay((prevRanges) => {
          if (prevRanges[0]?.paramuid === updatedData.paramuid) {
            return prevRanges.map((range) => ({
              ...range,
              ref_range: updatedRefRange,
              unit: matchedObject.param[paramIndex].parameter_units,
            }));
          }
          return prevRanges;
        });

        // ✅ Update childPanelData
        setChildPanelData((prev) =>
          prev.map((panel) =>
            panel.paramuid === updatedData.paramuid
              ? {
                ...panel,
                ref_range: updatedRefRange,
              }
              : panel
          )
        );
      } else {
        console.error("Param object not found with matching paramuid in the labDetails");
      }
    } else {
      console.error("Object not found in labDetails with matching testuid and paramuid");
    }
  };


  // const afterRemoveSuccess = (indexToRemove, testuid, paramuid) => {
  //   // Remove the reference range item from refRangesToDisplay state
  //   const updatedRefRanges = [...refRangesToDisplay];
  //   const statusFalseData = updatedRefRanges.find((item) => !item.status);

  //   if (
  //     statusFalseData &&
  //     indexToRemove >= 0 &&
  //     indexToRemove < statusFalseData.ref_range.length
  //   ) {
  //     const updatedRefRange = [...statusFalseData.ref_range];
  //     updatedRefRange.splice(indexToRemove, 1); // Remove the item at the specified index

  //     // Update the ref_range array of the status: false object
  //     updatedRefRanges.find((item) => item.status === false).ref_range =
  //       updatedRefRange;

  //     // Update state with the updated array
  //     setRefRangesToDisplay(updatedRefRanges);
  //   } else {
  //     console.error("Invalid index or status false data not found");
  //   }

  //   // Remove the reference range item from labDetails state
  //   const updatedLabDetails = JSON.parse(JSON.stringify(labDetails)); // Deep clone the labDetails array

  //   // Find the object in the labDetails array with the matching testuid
  //   const matchedTest = updatedLabDetails.find(
  //     (item) => item.test_uid === testuid
  //   );

  //   if (matchedTest) {
  //     // Find the param object within the matched test object with the matching paramuid
  //     const matchedParam = matchedTest.param.find(
  //       (param) => param.parameter_uid === paramuid
  //     );

  //     if (matchedParam) {
  //       // Check if indexToRemove is valid
  //       if (
  //         indexToRemove >= 0 &&
  //         indexToRemove < matchedParam.ref_range.length
  //       ) {
  //         // Remove the reference range item from the ref_range array of the matched param object
  //         matchedParam.ref_range.splice(indexToRemove, 1);
  //       } else {
  //         console.error("Invalid indexToRemove");
  //       }
  //     } else {
  //       console.error(
  //         "Param object not found with matching paramuid in the labDetails"
  //       );
  //     }
  //   } else {
  //     console.error("Object not found in labDetails with matching testuid");
  //   }

  //   // Update state with the modified labDetails array
  //   dispatch(labDetailActions.updateLabDetails(updatedLabDetails));
  //   setData(updatedLabDetails);

  //   // Remove the reference range item from childPanelData state
  //   const updatedChildPanelData = JSON.parse(JSON.stringify(childPanelData)); // Deep clone the childPanelData array

  //   // Find the child panel object in the updatedChildPanelData array with the matching paramuid
  //   const matchedChildPanel = updatedChildPanelData.find(
  //     (item) => item.key === paramuid
  //   );

  //   if (matchedChildPanel) {
  //     // Check if indexToRemove is valid
  //     if (
  //       indexToRemove >= 0 &&
  //       indexToRemove < matchedChildPanel.ref_range.length
  //     ) {
  //       // Remove the reference range object from the ref_range array of the matched child panel object
  //       matchedChildPanel.ref_range.splice(indexToRemove, 1);
  //     } else {
  //       console.error("Invalid indexToRemove");
  //     }
  //   } else {
  //     console.error(
  //       "Object not found in childPanelData with matching paramuid"
  //     );
  //   }

  //   // Update state with the modified childPanelData array
  //   setChildPanelData(updatedChildPanelData);
  // };

  const getParamFooter = async (test_uid, parameter_uid) => {
    try {
      const { data } = await axiosInstance.get(
        `${GET_TEST_PARAMETER_FOOTER}?test_uid=${test_uid}&parameter_uid=${parameter_uid}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setParameterFooter(data.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePanelClick = (panelName, childPanels) => {
    // console.log("childPanels",childPanels)
    setChildPanelData(
      childPanels?.map((childPanel) => ({
        key: childPanel.parameter_uid,
        is_textual_report: childPanel.is_textual_report,
        is_empty_ref_range: childPanel.is_empty_ref_range,
        is_refer_interpretation: childPanel.is_refer_interpretation,
        childPanelName: childPanel.parameter,
        unit: childPanel.parameter_units,
        paramPrice: childPanel.param_price,
        labuid: childPanel.lab_uid,
        testuid: childPanel.test_uid,
        paramuid: childPanel.parameter_uid,
        ref_range: childPanel.ref_range,
      }))
    );
    setSelectedParam(childPanels[0].parameter_uid);
    setParamUnit(childPanels[0].parameter_units);
    setNewRefData((prevRef) => ({
      ...prevRef,
      test_uid: childPanels[0].test_uid,
      parameter_uid: childPanels[0].parameter_uid,
    }));
    setRefRangesToDisplay([
      {
        key: childPanels[0].parameter_uid,
        childPanelName: childPanels[0].parameter,
        unit: childPanels[0].parameter_units,
        paramPrice: childPanels[0].param_price,
        labuid: childPanels[0].lab_uid,
        testuid: childPanels[0].test_uid,
        paramuid: childPanels[0].parameter_uid,
        status: false,
        ref_range: childPanels[0].ref_range,
        is_textual_report: childPanels[0].is_textual_report,
        is_empty_ref_range: childPanels[0].is_empty_ref_range,
        is_refer_interpretation: childPanels[0].is_refer_interpretation
      },
    ]);
    getParamFooter(childPanels[0].test_uid, childPanels[0].parameter_uid);
  };

  // console.log("childPanelData", childPanelData)
  const handleParameterSelect = (e) => {
    const selectedParamUid = e.target.value;
    const filteredData = childPanelData.filter(
      (item) => item.paramuid === selectedParamUid
    );
    console.log("filteredData", filteredData)
    setSelectedParam(selectedParamUid);
    setParamUnit(filteredData[0].unit);
    setNewRefData((prevRef) => ({
      ...prevRef,
      test_uid: filteredData[0].testuid,
      parameter_uid: filteredData[0].paramuid,
    }));

    setRefRangesToDisplay([
      { ...filteredData[0], status: false }
    ]);

    getParamFooter(filteredData[0].testuid, filteredData[0].paramuid);
  };

  const testPricePost = () => {
    const formData = new URLSearchParams();

    for (const key in testPriceVal) {
      formData.append(key, testPriceVal[key]);
    }

    const postData = async () => {
      setPriceIsLoading(true);
      try {
        const { data } = await axiosInstance.post(UPDATE_TEST_PRICE, formData, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (data.status) {
          const updatedData = await getTestsData();
          dispatch(labDetailActions.updateLabDetails(updatedData));
          setPriceIsLoading(false);
          setSelectedPanelEdit(null);
          notify();
        } else {
          setPriceIsLoading(false);
          warnNotify();
        }
      } catch (error) {
        console.log(error);
        setPriceIsLoading(false);
        errorNotify();
      }
    };

    postData();
  };

  // const testParamPricePost = () => {
  //   const formData = new URLSearchParams();

  //   for (const key in paramPriceVal) {
  //     formData.append(key, paramPriceVal[key]);
  //   }

  //   const postData = async () => {
  //     setPriceIsLoading(true);
  //     try {
  //       const { data } = await axiosInstance.post(UPDATE_PARAM_TEST_PRICE, formData, {
  //         headers: {
  //           Authorization: `Bearer ${authToken}`
  //         },
  //       });
  //       console.log(data);

  //       if (data.status) {
  //         const updatedData = await getTestsData();
  //         dispatch(labDetailActions.updateLabDetails(updatedData))
  //         setPriceIsLoading(false);
  //         notify()
  //       }
  //       else {
  //         setPriceIsLoading(false);
  //         errorNotify()
  //       }

  //     } catch (error) {
  //       console.log(error)
  //       setPriceIsLoading(false);
  //       errorNotify()
  //     }
  //   }

  //   postData();
  // }

  const toggleConcession = async (test_uid, status) => {
    setSwitchLoading(true);
    const postData = {
      test_uid,
      status,
    };

    try {
      const { data } = await axiosInstance.post(
        TOGGLE_TEST_CONCESSION,
        postData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (data.status) {
        if (status) {
          toggleNotify();
        } else {
          deactiveNotify();
        }
        dispatch(labDetailActions.updateTestConcession({ test_uid, status }));
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSwitchLoading(false);
    }
  };

  const handleTestFooterEditor = (e, editor) => {
    setTestFooter(editor.getData());
  };

  const getTestFooter = async (test_uid) => {
    setParamIsLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `${FETCH_TEST_FOOTER}?lab_uid=${decodedToken.uid}&test_uid=${test_uid}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        setTestFooter(data.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setParamIsLoading(false);
    }
  };

  const handleParamUnitChange = (newUnit) => {
    setParamUnit(newUnit); // Update the input value
    setRefRangesToDisplay((prevRanges) =>
      prevRanges.map((range, index) => {
        // Update the unit for the specific range
        if (index === 0) {
          // Or use a specific condition if needed
          return { ...range, unit: newUnit };
        }
        return range;
      })
    );
  };

  const onResetRefRanges = async (testuid, paramuid) => {
    setParamIsLoading(true);
    const formData = new FormData();
    formData.append("test_uid", testuid);
    formData.append("parameter_uid", paramuid);

    try {
      const { data } = await axiosInstance.post(
        RESET_TEST_PARAMETER_REF_RANGE,
        formData,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (data.status) {
        const updatedData = await getTestsData();
        const filteredData = updatedData.filter(
          (item) => item.test_uid === testuid
        );
        dispatch(labDetailActions.updateLabDetails(updatedData));
        setRefRangesToDisplay(filteredData);
        // setRefRangesToDisplay(initialRefRanges);
        resetNotify();
        // window.location.reload();
      } else {
        console.log(data);
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setParamIsLoading(false);
    }
  };

  const resetTestFooter = async () => {
    setParamIsLoading(true);
    const formData = new FormData();
    formData.append("testUid", testFooterIsOpen.test_uid);

    try {
      const { data } = await axiosInstance.post(RESET_TEST_FOOTER, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (data.status) {
        // setTestFooterIsOpen({ open: false, test_uid: "" });
        setTestFooter(data.data.test_footer);
        resetTestFooterNotify();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setParamIsLoading(false);
    }
  };

  const stripFigureWrapper = (html) => {
    return html.replace(/<figure class="table">([\s\S]*?)<\/figure>/g, '$1');
  };

  const updateTestFooter = async () => {
    setParamIsLoading(true);
    try {
      const cleanedFooter = stripFigureWrapper(testFooter);

      const formData = new FormData();
      formData.append("testUid", testFooterIsOpen.test_uid);
      formData.append("testFooter", cleanedFooter);

      const { data } = await axiosInstance.post(UPDATE_TEST_FOOTER, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (data.status) {
        testFooterNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setParamIsLoading(false);
    }
  };

  useEffect(() => {
    if (labDetails) {
      // setData(labDetails);
      setTableData(
        Array.isArray(labDetails)
          ? labDetails?.map((test) => ({
            key: test.test_uid,
            testName: test.testname,
            childData: test.param,
            testPrice: test.test_price,
            labuid: test.lab_uid,
            testuid: test.test_uid,
            concession_applicable: test.concession_applicable,
            test_footer: test.test_footer,
          }))
          : []
      );
      setIsLoading(false);
    }
  }, [labDetails]);

  useEffect(() => {
    if (authToken) {
      const decoded = jwtDecode(authToken);
      setDecodedToken(decoded);
      fetchOutLabTests();
    }
  }, [authToken]);

  return (
    <div className="pb-4">
      <div className="flex justify-between items-center mt-4">
        <h1 className="font-bold text-lg">My Test and Parameters</h1>
        <Link to={"/advancetestsettings"}>
          <ButtonUni title={"Advanced Test Setting"} />
        </Link>
      </div>
      <HorizontalLine />

      {isLoading ? (
        <div className="mt-24">
          <Spinner />
        </div>
      ) : (
        <div>
          <SearchTable columns={columns} dataSource={tableData} />
          <div className="flex justify-end mt-2">
            {tableData && (
              <CSVLink
                data={csvData}
                headers={headers}
                filename={`My Test & Parameter ${moment().format(
                  "DD-MM-YYYY"
                )}`}
                className="rounded-lg px-4 py-2 bg-[#15C2D5]  text-white hover:text-white"
              >
                Download CSV
              </CSVLink>
            )}
          </div>
        </div>
      )}

      {/* <h1 className="font-bold text-lg mt-8">Out Lab Test and Parameters</h1>
      <HorizontalLine/>

      <SearchTable columns={outLabColumns} dataSource={outLabTests} /> */}

      <Modal
        title="Test Parameters"
        centered
        open={open}
        okButtonProps={{ style: { display: "none" } }}
        cancelButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setOpen(false);
          setRefRangesToDisplay([]);
        }}
        width={"100%"}
      >
        <HorizontalLine />
        <div className="flex justify-between gap-6 items-center">
          <div className="flex-grow">
            <Label title={"Select Parameter"} />
            <Select
              className="p-2 mb-4 rounded-lg h-12 focus:outline-none w-full"
              onChange={handleParameterSelect}
              value={selectedParam}
            >
              {childPanelData?.map((item) => (
                <option key={item.paramuid} value={item.paramuid}>
                  {item.childPanelName}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex-grow">
            <Label title={"Parameter Unit"} />
            <Input
              placeholder="Parameter Unit"
              value={paramUnit}
              onChange={(e) => handleParamUnitChange(e.target.value)}
            />
          </div>

          <div className="flex gap-1 items-center">
            <Label title={"Reset Ref. Range"} />
            <div className="cursor-pointer">
              {paramIsLoading ? (
                <Spin />
              ) : (
                <img
                  src={Reset}
                  alt=""
                  onClick={() => setConfirmTestReset(true)}
                />
              )}
            </div>
          </div>
        </div>

        {paramIsLoading ? (
          <Spin />
        ) : (
          <Table
            columns={childPanelColumn}
            dataSource={refRangesToDisplay}
            pagination={false}
            className="custom-table my-8"
          />
        )}

        <Title title={"Test Parameter Footer"} />
        <HorizontalLine />

        <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
          <CKEditor
            editor={ClassicEditor}
            config={ckConfig}
            data={parameterFooter}
            // onChange={handleTestFooterEditor}
            onChange={(e, editor) => {
              setParameterFooter(editor.getData());
            }}
          />
        </CKEditorContext>

        <div className="flex justify-end mt-4">
          <ButtonUni
            title={paramIsLoading ? "Loading..." : "Update"}
            onClick={updateRefRangeApi}
            disable={paramIsLoading}
          />
        </div>
      </Modal>

      <Modal
        title="Test Footer"
        centered
        open={testFooterIsOpen.open}
        okButtonProps={{ style: { display: "none" } }}
        cancelButtonProps={{ style: { display: "none" } }}
        onCancel={() => {
          setTestFooterIsOpen({ open: false, test_uid: "", test_name: "" });
          setTestFooter("");
        }}
        width={"90%"}
      >
        <HorizontalLine />
        {paramIsLoading ? (
          <Spin tip="Loading..." size="large" className="pt-10">
            Loading...
          </Spin>
        ) : (
          <>
            <div className="flex items-center justify-between mb-2">
              <Title title={testFooterIsOpen.test_name} />
              <div className="flex gap-2 items-center">
                <Label title={"Reset Test Footer"} />
                <img
                  src={Reset}
                  alt=""
                  onClick={() => setConfirmFooterReset(true)}
                  className="cursor-pointer"
                />
              </div>
            </div>
            <CKEditorContext
              context={Context}
              contextWatchdog={ContextWatchdog}
            >
              <CKEditor
                editor={ClassicEditor}
                config={ckConfig}
                data={testFooter}
                onChange={(e, editor) => {
                  setTestFooter(editor.getData());
                }}
              />
            </CKEditorContext>

            <div className="mt-4 flex justify-end">
              <ButtonUni
                title={paramIsLoading ? "Loading..." : "Update"}
                onClick={updateTestFooter}
                disable={paramIsLoading}
              />
            </div>
          </>
        )}
      </Modal>

      <ConfirmationModal
        open={confirmTestReset}
        title={"Reset Reference Range to Default ?"}
        onOk={() => (
          <>
            {onResetRefRanges(
              refRangesToDisplay[0].testuid,
              refRangesToDisplay[0].paramuid
            )}
            {setConfirmTestReset(false)}
          </>
        )}
        desc={
          "This will reset the reference range values to the original settings provided by Theranize. Do you want to proceed ?"
        }
        onCancel={() => setConfirmTestReset(false)}
        confirmTitle="Yes, Reset"
        svg={ResetSvg}
        cancelTitle={"Cancel"}
      />

      <ConfirmationModal
        open={confirmFooterReset}
        title={"Reset Test Footer to Default ?"}
        desc={
          "This will reset the test footer values to the original settings provided by Theranize. Do you want to proceed ?"
        }
        onOk={() => (
          <>
            {resetTestFooter()}
            {setConfirmFooterReset(false)}
          </>
        )}
        onCancel={() => setConfirmFooterReset(false)}
        confirmTitle="Yes, Reset"
        svg={ResetSvg}
        cancelTitle={"Cancel"}
      />
      <Modal
        title="Test - Method Selection"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={800}
        centered
        destroyOnClose
      >
        <MethodSelector
          parameters={parameter}
          setIsModalOpen={setIsModalOpen}
          testList = {labDetails}
          // labUid="lab_123"
        />
      </Modal>
    </div>
  );
};

export default FinalPreview;
