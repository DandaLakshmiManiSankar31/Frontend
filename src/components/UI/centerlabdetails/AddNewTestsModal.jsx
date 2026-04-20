import React, { useState } from 'react'
import SearchTest from '../associatedlab/SearchTest';
import { toast } from "react-toastify";
import HorizontalLine from '../../Universal/HorizontalLine';
import Label from '../../styled/Label';
import { Input } from '../../styled/StyledComponents';
import Button from '../../Universal/Button';
import { Modal, Table } from 'antd';
import OutlinedButton from '../../Universal/OutlinedButton';
import Title from '../patiententry/Title';
import { DeleteFilled } from "@ant-design/icons";
import { axiosInstance } from '@config/axiosconfig';
import { ADD_MORE_TEST_FOR_CENTER } from '../../../config';

const warnToSelectTest = () => toast.warn("Select a test to add");
const addNotify = () => toast.success("Test has been added to the Test & Price preview list!");

const AddNewTestsModal = ({ selectTestModalIsOpen, setSelectTestModalIsOpen, authToken, alreadyExistedTest, center_uid, getAssociatedLabDetail }) => {
    const [selectedTest, setselectedTest] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [discountPrice, setDiscountPrice] = useState("");
    const [finalPrice, setFinalPrice] = useState("");
    const [listOfSelectedTests, setListOfSelectedTests] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const onConcessionChange = (e) => {
        const val = e.target.value;
        setDiscountPrice(val);
        if (val.includes("%")) {
            // If it's a percentage, calculate the amount to subtract from the total
            const percent = parseInt(val, 10); // Extract the percentage value
            setFinalPrice(Math.floor(
                Number(selectedTest.test_price) -
                (Number(selectedTest.test_price) * percent) / 100)
            );
        } else {
            // If it's a fixed amount, directly use it as the concession
            setFinalPrice(Number(selectedTest.test_price) - Number(val));
        }
    };

    const selectTestsForSmallLabColumn = [
        {
            title: "S. No.",
            render: (_, record, index) => <p>{index + 1}</p>,
        },
        {
            title: "Test Code",
            dataIndex: "test_uid",
        },
        {
            title: "Test Name",
            dataIndex: "testname",
        },
        {
            title: "Price",
            dataIndex: "test_price",
        },
        {
            title: "Discount",
            dataIndex: "discount",
        },
        {
            title: "Final Price",
            dataIndex: "final_price",
        },
        {
            title: "Action",
            render: (_, record) => (
                <DeleteFilled
                    className="text-red-600 text-lg"
                    onClick={() =>
                        setListOfSelectedTests(
                            listOfSelectedTests.filter((test) => record.key !== test.key)
                        )
                    }
                />
            ),
        },
    ];

    const onAddTest = () => {
        if (alreadyExistedTest.includes(selectedTest.test_uid)) {
            toast.warn("Test already exists");
            return;
        }

        if (!selectedTest.test_uid) {
            warnToSelectTest()
            return;
        }

        setListOfSelectedTests([
            ...listOfSelectedTests,
            {
                key: selectedTest.test_uid,
                test_uid: selectedTest.test_uid,
                discount: discountPrice,
                final_price: finalPrice,
                testname: selectedTest.testname,
                test_price: selectedTest.test_price,
                is_out_lab: selectedTest.is_out_lab,
                is_remote_outlab: selectedTest.is_remote_outlab
            },
        ]);

        setFinalPrice("");
        setselectedTest({ test_price: "" });
        setDiscountPrice(0);
        setSearchTerm("");
        addNotify();
    };

    const onSubmit = async () => {
        if (listOfSelectedTests.length === 0) {
            toast.warn("Please add atleast one test");
            return;
        }

        try {
            setIsLoading(true);
            const postData = {
                center_uid,
                testData: listOfSelectedTests
            }
            const { data } = await axiosInstance.post(ADD_MORE_TEST_FOR_CENTER, postData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            if (data.status) {
                toast.success("Tests added successfully");
                setSelectTestModalIsOpen(false);
                getAssociatedLabDetail();
            } else {
                toast.error("Something went wrong. Try again later!");
            }
        } catch (error) {
            console.log(error);
            toast.error("Something went wrong. Try again later!");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Modal
            title="Select Test & Price"
            centered
            open={selectTestModalIsOpen}
            okButtonProps={{ style: { display: "none" } }}
            onCancel={() => {
                setSelectTestModalIsOpen(false);
            }}
            cancelButtonProps={{ style: { display: "none" } }}
            width={"100%"}
            className="h-[90%]"
        >
            <HorizontalLine />
            <div className="py-2">
                <SearchTest
                    data={selectedTest}
                    setData={setselectedTest}
                    authToken={authToken}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    listOfSelectedTests={listOfSelectedTests}
                />
            </div>

            <div className="flex gap-4 mt-4">
                <div className="flex-grow">
                    <Label title={"Price"} />
                    <Input
                        placeholder="Test Price"
                        value={selectedTest.test_price}
                        onChange={(e) => {
                            setselectedTest({
                                ...selectedTest,
                                test_price: e.target.value,
                            });
                        }}
                    />
                </div>

                <div className="flex-grow">
                    <Label title={"Set Discount (In % or Rs)"} />
                    <Input
                        placeholder="Enter Discount in % or Rs"
                        value={discountPrice}
                        onChange={onConcessionChange}
                    />
                </div>

                <div className="flex-grow">
                    <Label title={"Final Price "} />
                    <Input
                        placeholder="Final Price"
                        value={finalPrice}
                        onChange={() => { }}
                        disabled
                    />
                </div>

            </div>
            <div className="mt-4 flex justify-end">
                <Button title={"Add"} onClick={onAddTest} />
            </div>

            <Title title={"Test & Price Preview"} />
            <HorizontalLine />

            <Table
                columns={selectTestsForSmallLabColumn}
                dataSource={listOfSelectedTests}
                className="mt-4"
            />

            <div className="flex gap-4 justify-end mt-4">
                <OutlinedButton
                    onClick={() => setSelectTestModalIsOpen(false)}
                    title={"Cancel"}
                    style={{ width: 152 }}
                />
                <Button
                    title={isLoading? "Loading...":"Submit"}
                    onClick={onSubmit}
                />
            </div>
        </Modal>
    )
}

export default AddNewTestsModal