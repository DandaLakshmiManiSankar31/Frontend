import React, { useState } from 'react'
import Title from '../patiententry/Title'
import HorizontalLine from '../../Universal/HorizontalLine'
import { Table } from 'antd'
import { DangerBadge, SuccessBadge } from '../../Universal/Badges';
import Delete from "../../../assets/icons/delete.svg";
import RefundSvg from "../../../assets/confirmationicons/refund.svg";
import ConfirmationModal from '../../Universal/ConfirmationModal';

const PackagePreview = ({ selectedPackage, setSelectedPackage, prevPackages, setRefundTests }) => {

    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState({
        open: false,
        key: "",
        test_name: "",
    });

    const handlePackageRemove = (packId, type) => {
        setSelectedPackage((prevPackages) => {
            const updatedPackages = prevPackages.filter((item) => item.key !== packId);

            if (type !== "REMOVED") {
                const removedPackage = prevPackages.find((item) => item.key === packId);
                if (removedPackage) {
                    setRefundTests((prevRefundTests) => [
                        ...prevRefundTests,
                        {
                            key: removedPackage.key,
                            testname: removedPackage.package_name,
                            test_price: removedPackage.package_price,
                            concession_applicable: removedPackage.concession_applicable,
                        }
                    ]);
                }
            }

            return updatedPackages;
        });

        setIsConfirmationModalOpen({ open: false, key: "", test_name: "" });
    };

    const packageColumns = [
        {
            title: "S.No",
            dataIndex: "sno",
            render: (text, record, index) => <p>{index + 1}</p>,
        },
        {
            title: "Package Name",
            dataIndex: "package_name",
            render: (text, record) => (
                <div>
                    <p className="font-bold">{text}</p>
                </div>
            ),
        },
        {
            title: "Price",
            dataIndex: "package_price",
            render: (_, record) => (
                <>
                    <div className="flex gap-2 items-center">
                        <p>₹ {record.package_price}</p>
                    </div>
                </>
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
                <>
                    <img
                        src={Delete}
                        alt=""
                        className="cursor-pointer"
                        // onClick={() => handlePackageRemove(record.key)}
                        onClick={() =>
                            prevPackages?.includes(record.key)
                                ? setIsConfirmationModalOpen({
                                    open: true,
                                    key: record.key,
                                    test_name: record.package_name
                                })
                                : handlePackageRemove(record.key, "REMOVED")
                        }
                    />
                </>
            ),
        },
    ];

    return (
        <div className='mt-4 ps-8'>
            <Title title="Package Preview" />
            <HorizontalLine />

            <Table
                columns={packageColumns}
                dataSource={selectedPackage}
                pagination={false}
                className="mt-4"
            />

            <ConfirmationModal
                title={"Would You Like to Process a Refund ?"}
                open={isConfirmationModalOpen.open}
                onOk={() =>
                    handlePackageRemove(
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

export default PackagePreview