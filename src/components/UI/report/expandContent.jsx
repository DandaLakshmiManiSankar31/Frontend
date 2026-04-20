import PropTypes from "prop-types";
import { useRef } from "react";
import { TextArea } from "../../styled/StyledComponents";
import Delete from "../../../assets/icons/delete.svg";
import { Tooltip } from "antd";

export const ExpandedContent = ({
  record,
  name,
  notesData,
  onInputChange,
  clearField,
}) => {
  // Get the value for this specific field (remark, note, or advice)
  const value = notesData?.[record.test_uid]?.[name.toLowerCase()] || "";
  const inputRef = useRef(null);

  return (
    <div className="rounded-md flex flex-col space-x-2 w-full">
      <div className="w-full flex space-x-2">
        <h1 className="text-center w-20 pt-5 font-bold italic">{name}</h1>
        <TextArea
          placeholder={`Write ${name}`}
          ref={inputRef}
          value={value}
          onChange={(e) =>
            onInputChange(record.test_uid, name.toLowerCase(), e.target.value)
          }
          onFocus={() => inputRef.current?.focus()}
          onResize="both"
          maxLength={400}
          height={100}
          className="mt-1"
          width="40%"
        />
        <Tooltip title={`Delete ${name}`} placement="rightTop">
          <div onClick={() => clearField(record.test_uid, name.toLowerCase())}>
            <img
              src={Delete}
              alt="Delete Icon"
              className="cursor-pointer w-4 mt-2"
            />
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

ExpandedContent.propTypes = {
  record: PropTypes.shape({
    test_uid: PropTypes.string.isRequired,
  }).isRequired,
  name: PropTypes.string.isRequired,
  notesData: PropTypes.object.isRequired,
  onInputChange: PropTypes.func.isRequired,
  clearField: PropTypes.func.isRequired,
};

export default ExpandedContent;
