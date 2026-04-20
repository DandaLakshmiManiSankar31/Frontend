import React, { useEffect, useRef, useState } from "react";
import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import SubmitBtn from "./SubmitBtn";
import CancelBtn from "./CancelBtn";
import { ADD_NEW_OPTION, MODIFY_OPTIONS } from "../../../config";
import { axiosInstance } from "@config/axiosconfig";

const Select = ({
  val,
  options,
  onChange,
  normalresults,
  parameter_uid,
  textual_input_parameters,
  setTextualInputParameters,
  test_uid,
  token,
  addOptionNotify,
  deleteOptionNotify,
  updateOptionNotify,
  errorNotify,
  disabled,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [addNew, setAddNew] = useState(false);
  const [newOption, setNewOption] = useState("");
  const [isAbnormal, setIsAbnormal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedOption, setEditedOption] = useState("");
  const [currentEditingOption, setCurrentEditingOption] = useState("");
  const [currentDeletingOption, setCurrentDeletingOption] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleOptionClick = (option) => {
    onChange(option);
    setIsOpen(false);
  };

  const onAddNew = async () => {
    if (!newOption.trim()) {
      alert("Option cannot be empty.");
      return;
    }

    const postData = {
      testuid: test_uid,
      paramuid: parameter_uid,
      abnormal: isAbnormal,
      result: newOption.trim(),
    };

    try {
      setIsLoading(true);
      const { data } = await axiosInstance.post(ADD_NEW_OPTION, postData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.status) {
        setTextualInputParameters((prevState) => {
          const updatedState = { ...prevState };
          const parameterData = updatedState[parameter_uid] || {
            possibleresults: [],
            normalresults: [],
          };

          if (!parameterData.possibleresults.includes(newOption.trim())) {
            parameterData.possibleresults.push(newOption.trim());
          }

          if (!isAbnormal && !parameterData.normalresults.includes(newOption.trim())) {
            parameterData.normalresults.push(newOption.trim());
          }

          updatedState[parameter_uid] = parameterData;
          return updatedState;
        });

        setNewOption("");
        setIsAbnormal(false);
        setAddNew(false);
        addOptionNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const onConfirmDelete = async () => {
    setIsLoading(true);

    try {
      const updatedState = { ...textual_input_parameters };
      const parameterData = updatedState[parameter_uid];

      if (parameterData) {
        parameterData.possibleresults = parameterData.possibleresults.filter(
          (item) => item !== currentDeletingOption
        );
        parameterData.normalresults = parameterData.normalresults.filter(
          (item) => item !== currentDeletingOption
        );
      }

      const postData = {
        testuid: test_uid,
        paramuid: parameter_uid,
        normalresults: parameterData.normalresults,
        possibleresults: parameterData.possibleresults,
      };

      const { data } = await axiosInstance.post(MODIFY_OPTIONS, postData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.status) {
        setTextualInputParameters(updatedState);
        deleteOptionNotify();
        setCurrentDeletingOption(null);
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  const onEdit = async () => {
    if (!editedOption.trim()) {
      alert("Option cannot be empty.");
      return;
    }

    try {
      setIsLoading(true);

      const updatedState = { ...textual_input_parameters };
      const parameterData = updatedState[parameter_uid];

      if (parameterData) {
        parameterData.possibleresults = parameterData.possibleresults.map((item) =>
          item === currentEditingOption ? editedOption.trim() : item
        );

        if (isAbnormal) {
          parameterData.normalresults = parameterData.normalresults.filter(
            (item) => item !== currentEditingOption
          );
        } else {
          if (!parameterData.normalresults.includes(editedOption.trim())) {
            parameterData.normalresults.push(editedOption.trim());
          }
        }

        updatedState[parameter_uid] = parameterData;
      }

      const postData = {
        testuid: test_uid,
        paramuid: parameter_uid,
        normalresults: parameterData.normalresults,
        possibleresults: parameterData.possibleresults,
      };

      const { data } = await axiosInstance.post(MODIFY_OPTIONS, postData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.status) {
        setTextualInputParameters(updatedState);
        setEditedOption("");
        setIsAbnormal(false);
        setEditMode(false);
        updateOptionNotify();
      } else {
        errorNotify();
      }
    } catch (error) {
      console.log(error);
      errorNotify();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setAddNew(false);
        setEditMode(false);
        setCurrentDeletingOption(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div className="relative mt-1" ref={dropdownRef}>
      <div
        className={`focus:outline-none px-1 w-[157px] h-8 border-[1px] border-[#adadad] rounded-md flex justify-between items-center bg-white ${
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="overflow-hidden text-ellipsis whitespace-nowrap w-[calc(100%-20px)]">
          {val ? (
            <p
              className={`${
                !textual_input_parameters[parameter_uid]?.normalresults.includes(val)
                  ? "text-red-500"
                  : ""
              }`}
            >
              {val}
            </p>
          ) : (
            <p>Select an option</p>
          )}
        </div>
        <DownOutlined className="flex-shrink-0" />
      </div>

      {isOpen && (
        <div className="absolute min-w-[157px] z-10 my-1 bg-white border border-gray-300 rounded-md max-h-[300px] overflow-y-auto">
          {options.map((option) => (
            <React.Fragment key={option}>
              <div className="px-3 py-1 hover:bg-gray-100 cursor-pointer flex justify-between items-center gap-10">
                <div
                  className="flex gap-2 items-center flex-grow"
                  onClick={() => handleOptionClick(option)}
                >
                  <p className="flex-grow">{option}</p>
                  {!normalresults.includes(option) && (
                    <span className="text-[#AF0000] bg-[#FFD9D9] py-1 px-4 rounded-full text-xs">
                      Abnormal
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <EditOutlined
                    className="cursor-pointer hover:text-primary text-md"
                    onClick={() => {
                      setEditMode(true);
                      setCurrentEditingOption(option);
                      setEditedOption(option);
                      setIsAbnormal(!normalresults.includes(option));
                    }}
                  />
                  <DeleteOutlined
                    className="cursor-pointer hover:text-red-500 text-md"
                    onClick={() => setCurrentDeletingOption(option)}
                  />
                </div>
              </div>

              {currentDeletingOption === option && (
                <div className="bg-white border border-y-[0.7px] border-x-0 border-gray-300 p-4 flex flex-col">
                  <p>Are you sure?</p>
                  <div className="flex gap-2 mt-2">
                    <button
                      className="bg-red-500 text-white px-5 py-1 rounded-md"
                      onClick={onConfirmDelete}
                      disabled={isLoading}
                    >
                      {isLoading ? "Loading..." : "Delete"}
                    </button>
                    <CancelBtn onClick={() => setCurrentDeletingOption(null)} />
                  </div>
                </div>
              )}

              {editMode && currentEditingOption === option && (
                <div className="bg-white border border-y-[0.7px] border-x-0 border-gray-300 p-4 flex flex-col">
                  <input
                    className="focus:outline-none px-1 h-8 border-[1px] border-[#adadad] rounded-md"
                    value={editedOption}
                    onChange={(e) => setEditedOption(e.target.value)}
                    placeholder="Edit option"
                  />
                  <div className="flex gap-2 mt-2 items-center">
                    <input
                      type="checkbox"
                      className="focus:outline-none"
                      checked={isAbnormal}
                      onChange={(e) => setIsAbnormal(e.target.checked)}
                    />
                    <p>Abnormal</p>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <SubmitBtn onClick={onEdit} title={isLoading ? "Saving..." : "Save"} disable={isLoading} />
                    <CancelBtn onClick={() => setEditMode(false)} />
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}

          {/* Add New Button / Form always at bottom */}
          <div className="border-t-[0.7px] border-slate-300 mt-2">
            {!addNew ? (
              <div
                className="flex text-primary gap-2 font-bold bg-secondary py-2 px-4 cursor-pointer"
                onClick={() => setAddNew(true)}
              >
                <PlusOutlined />
                <p>Add New</p>
              </div>
            ) : (
              <div className="py-2 px-4 flex flex-col gap-2">
                <input
                  className="focus:outline-none px-1 h-8 border-[1px] border-[#adadad] rounded-md"
                  value={newOption}
                  onChange={(e) => setNewOption(e.target.value)}
                  placeholder="Enter new option"
                />
                <div className="flex gap-2">
                  <input
                    type="checkbox"
                    className="focus:outline-none"
                    checked={isAbnormal}
                    onChange={(e) => setIsAbnormal(e.target.checked)}
                  />
                  <p>Abnormal</p>
                </div>
                <div className="flex gap-2">
                  <SubmitBtn
                    onClick={onAddNew}
                    disable={isLoading}
                    title={isLoading ? "Loading..." : "Save"}
                  />
                  <CancelBtn onClick={() => setAddNew(false)} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Select;