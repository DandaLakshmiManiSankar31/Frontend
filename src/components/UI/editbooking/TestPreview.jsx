import { Table } from 'antd'
import React, { useState } from 'react'
import { DangerBadge, SuccessBadge } from '../../Universal/Badges';
import Delete from "../../../assets/icons/delete.svg";
import Title from '../patiententry/Title';
import HorizontalLine from '../../Universal/HorizontalLine';
import ConfirmationModal from '../../Universal/ConfirmationModal';
import RefundSvg from "../../../assets/confirmationicons/refund.svg";
import Button from '../../Universal/Button';
import { toast } from 'react-toastify';

const TestPreview = ({ data, setData, prevTests, setRefundTests, setIsCancelBookingOpen, decodedToken }) => {

    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState({
        open: false,
        key: "",
        test_name: "",
    });

    const handleTestRemove = (testId, type) => {
        setData((prevData) => {
            const filteredData = prevData.filter((item) => item.key !== testId);

            if (type !== "REMOVED") {
                const removedTest = prevData.find((item) => item.key === testId);
                if (removedTest) {
                    setRefundTests((prevRefundTests) => [...prevRefundTests, removedTest]);
                }
            }

            return filteredData;
        });

        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
    };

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
                            {/* {!record.is_remote_outlab && !record.is_out_lab && `(B2C)`} */}
                        </span>
                    </p>
                </div>
            ),
        },
        {
            title: "Price",
            dataIndex: "test_price",
            render: (text) => (
                <p>₹ {text}</p>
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
        {
            title: "Delete",
            dataIndex: "action",
            key: "action",
            render: (_, record) => (
                <div className="flex justify-center items-center">
                    <img
                        src={Delete}
                        alt=""
                        className="cursor-pointer"
                        // onClick={() => handleTestRemove(record.key)}
                        onClick={() => {
                            if (decodedToken?.permissions?.includes("modify-tests") || decodedToken?.user_type === "ADMIN") {
                                prevTests?.includes(record.key)
                                    ? setIsConfirmationModalOpen({
                                        open: true,
                                        key: record.key,
                                        test_name: record.testname
                                    })
                                    : handleTestRemove(record.key, "REMOVED")
                            } else {
                                toast.error("You don't have permission to modify tests");
                            }
                        }}
                    />
                </div>
            ),
        },
    ];

    const handleCancelBtn = () => {
        if (decodedToken?.permissions.includes("cancel-booking") || decodedToken?.user_type === "ADMIN") {
            setIsCancelBookingOpen(true)
        } else {
            toast.error("You don't have permission to cancel booking");
        }
    }

    return (
        <div className='mt-4 ps-8'>
            <div className="flex justify-between">
                <Title title="Test Preview" />
                <Button
                    title={"Cancel Booking"}
                    type="button"
                    style={{ backgroundColor: "#D75252" }}
                    onClick={handleCancelBtn}
                />
            </div>
            <HorizontalLine />
            <Table
                columns={columns}
                dataSource={data}
                className="mt-4 custom-table"
                pagination={false}
            />

            <ConfirmationModal
                title={"Would You Like to Process a Refund ?"}
                open={isConfirmationModalOpen.open}
                onOk={() =>
                    handleTestRemove(
                        isConfirmationModalOpen.key,
                        "REFUND"
                    )
                }
                onCancel={() =>
                    setIsConfirmationModalOpen({ open: false, key: "", test_name: "" })
                }
                desc={`You've removed ${isConfirmationModalOpen.test_name} from the list. Would you like to process a refund for this change ?`}
                isLoading={false}
                confirmTitle={"Yes, Issue Refund"}
                cancelTitle={"No, Keep Payment"}
                svg={RefundSvg}
            />


        </div>
    )
}

export default TestPreview