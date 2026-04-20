import React, { useState } from "react";
import HorizontalLine from "../../Universal/HorizontalLine";
import { Table } from "antd";
import { DangerBadge, SuccessBadge } from "../../Universal/Badges";

const refundReasons = [
  "Test Cancelled By Patient Request",
  "Booked by Mistake",
  "Lab Unavailability",
  "Other Reasons",
];

const Refund = ({ setRefundReason, refundTests, refundReason }) => {
  const [otherReason, setOtherReason] = useState(""); // State for custom reason

  const columns = [
    {
      title: "S.No",
      dataIndex: "sno",
      render: (text, record, index) => <p>{index + 1}</p>,
    },
    {
      title: "Test Name",
      dataIndex: "testname",
      render: (text, record) => (
        <div>
          <p className="font-bold">
            {text}{" "}
            <span className="text-slate-400 text-sm">
              {record.is_out_lab && `(B2B | ${record.lab_name})`}
              {record.is_remote_outlab && `(Outlab)`}
              {!record.is_remote_outlab && !record.is_out_lab && `(B2C)`}
            </span>
          </p>
          {/* {record.params.map((param) => (
                    <p key={param.id} className="gray-text">{param.parameter}</p>
                  ))} */}
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "test_price",
      render: (text) => (
        <p>₹ {text}</p>
        // <>
        //   <div className="flex gap-2 items-center">
        //     <p>₹</p>
        //     <Input
        //       type="number"
        //       className="focus:outline-none flex-grow"
        //       value={record.test_price}
        //       onChange={(e) => handlePriceChange(record.key, e.target.value)}
        //     />
        //   </div>
        // </>
      ),
    },
    {
      title: "Discount",
      dataIndex: "concession_applicable",
      render: (text, record) =>
        text ? (
          <div>
            <SuccessBadge title={"Applied"} />
          </div>
        ) : (
          <div>
            <DangerBadge title={"Not Applied"} />
          </div>
        ),
    },
  ];

  return (
    <div className="mt-4 ps-8">
      {refundTests.length > 0 && (
        <>
          <p className="font-bold text-xl">Refund Details</p>
          <HorizontalLine />

          <Table columns={columns} dataSource={refundTests} pagination={false}/>
        </>
      )}

      <p className="font-bold text-xl mt-4">Reason For Refund</p>
      <HorizontalLine />

      <div className="flex gap-4 flex-wrap items-center">
        {refundReasons.map((reason) => (
          <div
            key={reason}
            className={`flex gap-2 items-center ${
              refundReason === reason
                ? "border-primary bg-[#E8FAFF]"
                : "border-[#adadad]"
            } border-[1px] rounded-full p-2 flex-grow cursor-pointer`}
          >
            <input
              type="radio"
              name="refundReason"
              id={reason}
              value={reason}
              onChange={() => {
                setRefundReason(reason);
                if (reason !== "Other Reasons") {
                  setOtherReason(""); // Reset custom reason if other is not selected
                }
              }}
            />
            <label htmlFor={reason} className="w-full cursor-pointer">
              {reason}
            </label>
          </div>
        ))}
      </div>

      {refundReason === "Other Reasons" && (
        <input
          type="text"
          className="border border-[#adadad] rounded p-2 mt-2 w-1/2"
          placeholder="Enter your reason"
          value={otherReason}
          onChange={(e) => setOtherReason(e.target.value)}
        />
      )}
    </div>
  );
};

export default Refund;
