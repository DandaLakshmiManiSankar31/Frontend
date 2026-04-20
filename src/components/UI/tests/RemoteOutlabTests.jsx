import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../Universal/Button'
import HorizontalLine from '../../Universal/HorizontalLine'
import SearchTable from '../../Universal/SearchTable'
import {axiosInstance} from '@config/axiosconfig'
import { CREATE_REMOTE_OUTLAB_TEST, GET_REMOTE_OUTLAB_TESTS, TOGGLE_REMOTE_OUTLAB_TEST_CONCESSION, TOGGLE_REMOTE_OUTLAB_TEST_STATUS, UPDATE_REMOTE_OUTLAB_TEST } from '../../../config'
import AntSpinner from '../../Universal/AntSpinner'
import { DangerBadge, SuccessBadge } from '../../Universal/Badges'
import { EditFilled } from "@ant-design/icons";
import { Modal, Switch } from 'antd'
import Label from '../../styled/Label'
import { Input } from '../../styled/StyledComponents';
import { toast } from 'react-toastify'

const errorNotify = () => toast.error("Something went wrong. Try again later!");
const addNotify = () => toast.success("Test added successfully!");
const updateNotify = () => toast.success("Test updated successfully!");
const toggleNotify = () => toast.success("Test concession updated successfully!");

const RemoteOutlabTests = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [outlabTests, setOutlabTests] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [testName, setTestName] = useState("");
    const [testPrice, setTestPrice] = useState("");
    const [testStatus, setTestStatus] = useState(true);
    const [discountApplicable, setDiscountApplicable] = useState(true);
    const [testId, setTestId] = useState("");
    const [toggleLoading, setToggleLoading] = useState(false);

    const onEdit = (name, price, status, discount, id) => {
        setTestId(id);
        setEditOpen(true);
        setTestName(name);
        setTestPrice(price);
        setTestStatus(status);
        setDiscountApplicable(discount);
    };

    const cancelEdit = () => {
        setEditOpen(false);
        setOpen(false);
        setTestName("");
        setTestPrice("");
        setTestStatus(false);
        setDiscountApplicable(false);
        setTestId("");
    };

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
            dataIndex: "testname",
            render: (testname, record)=> (
                <>
                <p>{record.test_uid}</p>
                <p>{testname}</p>
                </>
            )
        },
        {
            title: "Price",
            dataIndex: "testprice",
            render: (price) => (
                <p>₹ {price}</p>
            )
        },
        {
            title: <div>
                <p className='text-center'>Actions</p>
                <div className="flex justify-between mt-2 gray-text gap-8">
                    <p className='w-1/2'>Test Status Control</p>
                    <p className='w-1/4'>Edit ₹</p>
                    <p className='w-1/4'>Discount</p>
                </div>
            </div>,
            width: 350,
            render: (_, record) => (
                <div className='flex justify-between gap-8 items-center'>
                    <div className='w-1/2'>
                        {record.is_active ? <SuccessBadge title={"Active"} /> : <DangerBadge title={"Inactive"} />}
                    </div>
                    <div className='w-1/4'>
                        <EditFilled className='text-lg' onClick={() => onEdit(record.testname, record.testprice, record.is_active, record.concession_applicable, record.test_uid)} />
                    </div>
                    <div className='w-1/4'>
                        <Switch defaultChecked={record.is_active} onChange={(checked) => onDiscountToggle(record.test_uid, checked)} loading={toggleLoading} />
                    </div>
                </div>
            )

        }
    ];

    const addAndEditTest = async (action) => {

        setSubmitLoading(true);

        const API = action === "add" ? CREATE_REMOTE_OUTLAB_TEST : UPDATE_REMOTE_OUTLAB_TEST;

        const formData = new FormData();

        formData.append("testname", testName);
        formData.append("testprice", testPrice);
        formData.append("is_active", testStatus);
        formData.append("concession_applicable", discountApplicable);

        if (action === "update") {
            formData.append("test_uid", testId);
        }

        // console.log(testName, testPrice,testStatus, discountApplicable, testId )

        try {
            const { data } = await axiosInstance.post(API, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                getRemoteTests();
                setOpen(false);
                setEditOpen(false);
                setTestName("");
                setTestPrice("");
                setTestStatus(false);
                setDiscountApplicable(false);

                if (action === "add") {
                    addNotify();
                } else {
                    updateNotify();
                }
            }

        } catch (error) {
            console.log(error)
            errorNotify();
        } finally {
            setSubmitLoading(false);
        }
    }

    const getRemoteTests = async () => {

        setIsLoading(true);
        try {
            const { data } = await axiosInstance.get(GET_REMOTE_OUTLAB_TESTS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            setOutlabTests(data.data);
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    };

    const onDiscountToggle = async (testid, checked) => {
        console.log(testid, checked)
        setToggleLoading(true);
        const formData = new FormData();
        formData.append("test_uid", testid);
        formData.append("concession_applicable", checked);
        try {
            const { data } = await axiosInstance.post(TOGGLE_REMOTE_OUTLAB_TEST_CONCESSION, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                toggleNotify();
            } else {
                errorNotify();
            }
        } catch (error) {
            console.log(error)
        } finally {
            setToggleLoading(false);
        }
    }

    useEffect(() => {
        getRemoteTests();
    }, [authToken]);

    if (isLoading) {
        return <AntSpinner />
    }

    return (
        <div className="pb-4">
            <div className="flex justify-between items-center">
                <h1 className="font-bold text-lg">Outlab Tests</h1>
                <Button title={"Add Outlab Tests"} onClick={() => setOpen(true)} />
            </div>
            <HorizontalLine />

            <SearchTable columns={columns} dataSource={outlabTests} />

            <Modal
                title="Add Outlab Tests"
                centered
                open={open}
                onCancel={cancelEdit}
                cancelButtonProps={{ style: { display: 'none' } }}
                width={"80%"}
                okButtonProps={{ style: { display: 'none' } }}
            >
                <HorizontalLine />
                <form onSubmit={(e) => { e.preventDefault(); addAndEditTest("add") }}>
                    <div className="flex gap-4">
                        <div className='w-2/3'>
                            <Label title={"Test Name"} />
                            <Input placeholder="Enter Test Name" value={testName} onChange={(e) => setTestName(e.target.value)} required />
                        </div>
                        <div className='w-1/3'>
                            <Label title={"Price"} />
                            <Input placeholder="Enter Price" value={testPrice} onChange={(e) => setTestPrice(e.target.value)} required />
                        </div>
                    </div>

                    <div className='flex justify-end gap-8 mt-4 items-center'>
                        <div className="flex gap-2 items-center">
                            <p>Test Status Control</p>
                            <Switch value={testStatus} onChange={(e) => setTestStatus(e)} />
                        </div>
                        <div className="flex gap-2 items-center">
                            <p>Discount Applicable</p>
                            <Switch value={discountApplicable} onChange={(e) => setDiscountApplicable(e)} />
                        </div>
                        <Button title={submitLoading ? "Loading..." : "Submit"} type={"submit"} disable={submitLoading} />
                    </div>
                </form>
            </Modal>

            <Modal
                title="Edit Outlab Tests"
                centered
                open={editOpen}
                onCancel={cancelEdit}
                cancelButtonProps={{ style: { display: 'none' } }}
                width={"80%"}
                okButtonProps={{ style: { display: 'none' } }}
            >
                <HorizontalLine />
                <form onSubmit={(e) => { e.preventDefault(); addAndEditTest("update") }}>
                    <div className="flex gap-4">
                        <div className='w-2/3'>
                            <Label title={"Test Name"} />
                            <Input placeholder="Enter Test Name" value={testName} onChange={(e) => setTestName(e.target.value)} required />
                        </div>
                        <div className='w-1/3'>
                            <Label title={"Price"} />
                            <Input placeholder="Enter Price" value={testPrice} onChange={(e) => setTestPrice(e.target.value)} required />
                        </div>
                    </div>

                    <div className='flex justify-end gap-8 mt-4 items-center'>
                        <div className="flex gap-2 items-center">
                            <p>Test Status Control</p>
                            <Switch value={testStatus} onChange={(e) => setTestStatus(e)} />
                        </div>
                        {/* <div className="flex gap-2 items-center">
                            <p>Discount Applicable</p>
                            <Switch value={discountApplicable} onChange={(e) => setDiscountApplicable(e)} />
                        </div> */}
                        <Button title={submitLoading ? "Loading..." : "Submit"} type={"submit"} disable={submitLoading} />
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default RemoteOutlabTests