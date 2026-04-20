import React, { useState } from 'react'
import { useLocation } from 'react-router-dom';
import HorizontalLine from '../Universal/HorizontalLine';
import { Table, Spin } from "antd";
import Delete from "../../assets/icons/delete.svg";
import { CANCEL_BOOKING, CANCEL_COMPLETE_BOOKING } from '../../config';
import { toast } from "react-toastify";
import { useSelector } from 'react-redux';
import Button from '../Universal/Button';
import { useNavigate } from 'react-router-dom';
import { axiosInstance } from '@config/axiosconfig';

const RemoveTests = () => {

    const { state } = useLocation();
    const navigate = useNavigate();
    const [testsData, setTestsData] = useState(state.testDetails.map((item) => {
        return { ...item, key: item.id }
    }));

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [isLoading, setIsLoading] = useState(false);

    const notify = () => toast.success("Booking Cancelled succesfully!", {
        theme: "dark",
    });

    const removeAllNotify = () => toast.success("All Tests Removed Successfully!", {
        theme: "dark",
    })

    const errorNotify = () => toast.error("Something went wrong. Try again later!", {
        theme: "dark",
    });

    const columns = [
        {
            title: "S.No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Test Name",
            dataIndex: "testname"
        },
        {
            title: "Action",
            render: (_, record) => (
                <Button title={isLoading ? "Loading..." : <img src={Delete} />} onClick={() => {
                    if (testsData.length === 1) {

                        cancelCompleteBooking(state.report_uid)
                    } else {

                        cancelBooking(state.report_uid, record.test_uid, record.test_price)
                    }
                }
                } disable={isLoading} />

            )
        }
    ];

    const cancelBooking = (reportid, testid, testPrice) => {

        setIsLoading(true);

        const postData = {
            reportuid: reportid,
            testuid: testid,
            testprice: testPrice
        }

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        const cancelApi = async () => {
            try {
                const { data } = await axiosInstance.post(CANCEL_BOOKING, formData, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                });

                if (data.status) {

                    setIsLoading(false)
                    const newData = testsData.filter(item => testid !== item.test_uid);
                    setTestsData(newData);
                    notify();
                } else {
                    console.log(data)
                    setIsLoading(false);
                    errorNotify();
                }
            } catch (error) {
                setIsLoading(false)
                console.log(error);
                errorNotify();
            }
        };

        cancelApi();
    }

    const cancelCompleteBooking = (reportid) => {
        setIsLoading(true);

        const postData = {
            reportuid: reportid
        }

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        const cancelApi = async () => {
            try {
                const { data } = await axiosInstance.post(CANCEL_COMPLETE_BOOKING, formData, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                });

                if (data.status) {

                    setIsLoading(false);
                    setTestsData([]);
                    removeAllNotify();
                    navigate("/cancelbooking");
                } else {
                    console.log(data);
                    setIsLoading(false);
                    errorNotify();
                }
            } catch (error) {
                setIsLoading(false);
                console.log(error);
                errorNotify();
            }
        };

        cancelApi();
    }

    return (
        <div className='px-8 bg-white'>

            <div className='flex'>
                <div className='w-1/4'>
                    <h1 className="font-bold text-lg">Registered Patients</h1>
                    <HorizontalLine />
                    <div className="flex gap-4 mt-4">
                        <div className='flex flex-col gap-2 text-right'>
                            <p>ID :</p>
                            <p>Name :</p>
                            <p>Age/Sex :</p>
                            {state?.department && <p>Department :</p>}
                        </div>

                        <div className="flex flex-col gap-2">
                            <p>{state?.patient_uid}</p>
                            <p>{state.patient_details.patient_name}</p>
                            <p>{state.patient_details.age} Years/{state.patient_details.gender}</p>
                            <p>{state?.department}</p>
                        </div>
                    </div>
                </div>

                <div className='w-full'>
                    <div className="flex justify-between">
                        <p className='font-bold text-xl'>Cancel Booking</p>
                        <Button title={isLoading ? "Loading..." : "Remove All"} background={"red"} onClick={() => cancelCompleteBooking(state.report_uid)} disable={isLoading} />
                    </div>

                    <HorizontalLine />

                    <Table columns={columns} dataSource={testsData} className='mt-4' />
                </div>
            </div>
        </div>
    )
}

export default RemoveTests