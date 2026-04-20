import React, { useEffect, useState } from 'react'
import StarlabsLogo from "../../assets/img/star-labs.png"
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'
import { Table } from 'antd'
import Button from '../Universal/Button'
import {axiosInstance} from '@config/axiosconfig'
import { COLABORATION_REQUEST_ACTION, FETCH_COLABORATION_REQUEST_DETAILS } from '../../config'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate, useNavigation } from 'react-router-dom'
import { toast } from 'react-toastify'

const acceptNotify = () => toast.success("You've accepted the collaboration request!");
const declineNotify = () => toast.warn("You've declined the collaboration request!");
const errorNotify = () => toast.error("Something went wrong, Try again later!");

const PreviewDiscountedMenu = () => {
    const { state } = useLocation();
    const navigation = useNavigate();
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [bigLabDetails, setBigLabDetails] = useState([]);
    const [testPreviewData, setTestPreviewData] = useState([]);
    const [centerStatus, setCenterStatus] = useState("PENDING");
    const [isLoading, setIsLoading] = useState(false);

    const labDetailColumn = [
        {
            title: "lab ID",
            dataIndex: "uid"
        },
        {
            title: "Lab Name",
            dataIndex: "lab_name"
        },
        {
            title: "Email",
            dataIndex: "email"
        },
        {
            title: "Mobile Number",
            dataIndex: "phone"
        },
        {
            title: "Address",
            dataIndex: "address"
        }
    ];

    const testPreviewColumn = [
        {
            title: "S.No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Test code",
            dataIndex: "test_uid"
        },
        {
            title: "Test Name",
            dataIndex: "testname"
        },
        {
            title: "Price",
            dataIndex: "test_price"
        },
        {
            title: "Discount",
            dataIndex: "discount"
        },
        {
            title: "Final Price",
            dataIndex: "final_price"
        }
    ];

    const fetchColaborationRequestDetails = async () => {
        try {
            const { data: response } = await axiosInstance.get(`${FETCH_COLABORATION_REQUEST_DETAILS}?receiver_uid=${state.receiver_uid}&sender_uid=${state.sender_uid}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (response.status) {
                setBigLabDetails([response.data["labdetails"]]);
                setTestPreviewData(response.data["testDetails"]?.map(item => {
                    return {
                        ...item,
                        key: item.test_uid
                    }
                }));
                setCenterStatus(response.data["centerdetails"]?.status);
            }

        } catch (error) {
            console.log(error)
        }
    };

    const responseToBigLab = async (action_status) => {
        setIsLoading(true);
        const formData = new FormData();

        formData.append("sender_uid", state.receiver_uid);
        formData.append("receiver_uid", state.sender_uid);
        formData.append("lab_name", state.big_lab_name); // big lab
        formData.append("lab_center_name", state.small_lab_name); // small lab
        formData.append("action_status", action_status);

        try {
            const { data } = await axiosInstance.post(COLABORATION_REQUEST_ACTION, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                if (action_status === "COLAB_APPROVED") {
                    acceptNotify();
                    navigation("/outgoingassociatedlabs");
                } else {
                    declineNotify();
                    navigation("/outgoingassociatedlabs");
                }
            } else {
                errorNotify()
            }
        } catch (error) {
            console.log(error);
            errorNotify()
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        if (authToken) {
            fetchColaborationRequestDetails();
        }
    }, [authToken]);

    return (
        <div className='px-8 bg-white pb-4'>
            <div className="flex gap-4 items center">
                <img src={StarlabsLogo} alt="" />
                <Title title={bigLabDetails[0]?.lab_name} />
            </div>
            <HorizontalLine />
            <Table columns={labDetailColumn} className='mt-4' dataSource={bigLabDetails} pagination={false} />

            <div className='mt-8'>
                <Title title={"Test Preview"} />
                <HorizontalLine />
                <Table columns={testPreviewColumn} className='mt-4' dataSource={testPreviewData} />
            </div>

            {centerStatus === "PENDING" && <div className="flex gap-4 justify-end mt-4">
                <Button title={isLoading ? "Loading..." : "Decline"} onClick={() => responseToBigLab("COLAB_DECLINED")} disable={isLoading} />
                <Button title={isLoading ? "Loading..." : "Accept"} onClick={() => responseToBigLab("COLAB_APPROVED")} disable={isLoading} />
            </div>}

            {centerStatus === "REJECTED" && <div className="flex gap-4 justify-end mt-4">
                <Button title={"Rejected"} disable={true} />
            </div>}

            {centerStatus === "ACCEPTED" && <div className="flex gap-4 justify-end mt-4">
                <Button title={"Accepted"} disable={true} />
            </div>}
        </div>
    )
}

export default PreviewDiscountedMenu