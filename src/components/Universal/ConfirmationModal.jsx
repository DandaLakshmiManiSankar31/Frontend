import { Modal } from "antd";
import React from "react";
import HorizontalLine from "./HorizontalLine";
import Button from "./Button";
import OutlinedButton from "./OutlinedButton";

const ConfirmationModal = ({
  title,
  open,
  onOk,
  onCancel,
  desc,
  isLoading,
  confirmTitle,
  svg,
  cancelTitle
}) => {
  return (
    <Modal
      title={""}
      centered
      open={open}
      cancelButtonProps={{ style: { display: "none" } }}
      okButtonProps={{ style: { display: "none" } }}
      onCancel={onCancel}
    >
      <div className="text-center">
        <img src={svg} alt="" className="mx-auto mt-2 w-32 h-32 object-contain" />
        <p className="font-bold mt-6 text-lg">{title}</p>
        <p className="mt-1">{desc}</p>

        <div className="mt-6 flex justify-center items-center gap-4">
          <OutlinedButton title={cancelTitle} onClick={onCancel} style={{ border: "1px solid #AF0000", color: "#AF0000", width: "152px" }} />
          <Button
            title={isLoading ? "Loading..." : confirmTitle}
            onClick={onOk}
            disable={isLoading}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
