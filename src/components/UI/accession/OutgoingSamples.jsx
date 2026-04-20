import React, { useEffect, useState } from 'react'
import SearchTable from '../../Universal/SearchTable'
import { MONITOR_ACCESSION_DEPARTMENT_DETAILS } from '../../../config';
import {axiosInstance} from '@config/axiosconfig';
import { useSelector } from 'react-redux';
import { Spin } from 'antd';
import { AwaitedBadge, DangerBadge, SuccessBadge } from '../../Universal/AntBadges';
import AntSpinner from '../../Universal/AntSpinner';
import moment from 'moment';

const OutgoingSamples = () => {
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [accessionData, setAccessionData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const columns = [
        {
            title: "S.No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Patient Details",
            render: (_, record) => (
                <>
                    <p>UID: {record?.patient_details?.patient_uid}</p>
                    <p className='font-semibold'>{record?.patient_details?.patient_name}</p>
                    <p>{record?.patient_details?.gender} / {record?.patient_details?.age} years</p>
                    <p>Registered At : {record.registered_at.lab_name}</p>
                </>
            )
        },
        {
            title: "Assigned Phlebotomist",
            render: (_, record) => (
                <>
                    <p>{record?.phelobo_details?.salutation} {record?.phelobo_details?.first_name}</p>
                    <p>{record?.phelobo_details?.middle_name} {record?.phelobo_details?.last_name}</p>
                    <span className='gray-text'>({record?.phelobo_details?.user_type === "MOBILE_PHLEBOTOMIST" ? "Mobile" : "Inhouse"})</span>
                </>
            )
        },
        {
            title: "Test Details",
            render: (_, record) => (
                <div className='flex flex-col gap-1'>
                    {record?.test_details?.map((test, index) => (
                        <p>{index + 1}. {test?.testname}</p>
                    ))}
                </div>
            ),
        },
        {
            title: "Sample Status",
            render: (_, record) => (
                <div className='flex flex-col gap-2'>
                    {record?.test_details?.map((test, index) => (
                        <>
                            {record?.accession_status?.[test?.testuid] === "AWAITED" ? <AwaitedBadge text={"Awaited"} /> : record?.accession_status?.[test?.testuid] === "ACCEPTED" ? <SuccessBadge text={"Accepted"} /> : <DangerBadge text={"Rejected"} />}
                        </>
                    ))}
                </div>
            )
        },
        {
            title: "Sample Status From Lab tech.",
            render: (_, record) => (
                <div className='flex flex-col gap-2 items-center'>
                    {record?.test_details?.map((test, index) => (
                        <>
                            {record?.lab_tech_status?.[test?.testuid] === "AWAITED" ? <AwaitedBadge text={"Awaited"} /> : record?.lab_tech_status?.[test?.testuid] === "ACCEPTED" ? <SuccessBadge text={"Accepted"} /> : <DangerBadge text={"Rejected"} />}
                        </>
                    ))}
                </div>
            )
        }
    ];

    const getAccessionData = async () => {
        setIsLoading(true);
        try {
            const { data } = await axiosInstance.get(MONITOR_ACCESSION_DEPARTMENT_DETAILS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            console.log("monitoring",data)

            if (data.status) {
                setAccessionData(data.data.map((item, index) => {
                    return {
                        ...item,
                        key: index
                    }
                }))
            }

        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }

    };

    useEffect(() => {
        if (authToken) {
            getAccessionData();
        }
    }, [authToken]);

    if (isLoading) {
        return <AntSpinner/>
    }

    return (
        <SearchTable columns={columns} dataSource={accessionData} />
    )
}

export default OutgoingSamples