/* eslint-disable react/prop-types */
import { Modal } from "antd";

const CreateInvoiveModal = ({ visible, onClose, title, children }) => {
  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      centered
      closable
      className="!w-[40%]"
      // style={}
    >
      <div className="p-6 !w-full ">
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
        {children}
      </div>
    </Modal>
  );
};

export default CreateInvoiveModal;
