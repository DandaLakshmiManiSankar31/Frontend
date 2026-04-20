import React, { useEffect, useState } from 'react'
import styled from "styled-components"
import { Spin, Table } from "antd"
import { useSelector } from 'react-redux';
import { DEPARTMENT_WISE_REPORTS, GET_LAB_DEPARTMENTS } from '../../config';
import {axiosInstance} from '@config/axiosconfig'
import SearchTable from '../Universal/SearchTable';
import { PhoneOutlined } from "@ant-design/icons";

const Select = styled.select`
  border-radius: 8.384px;
  border: 0.524px solid #adadad;
`;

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
            <div>
                <p className='gray-text'>({record.patient_details.patient_uid})</p>
                <p>{record.patient_details.patient_name} ({record.patient_details.age} Yrs. / {record.patient_details.gender})</p>
                <p><PhoneOutlined />{" : "} {record.patient_details.mobile}</p>
            </div>
        )
    },
    {
        title: "Reffer Details",
        render: (_, record) => (
            <div>
                <p className='gray-text'>({record.refferer_details.doctor_uid})</p>
                <p>{record.refferer_details.doctor_name}</p>
                <p>({record.refferer_details.area})</p>
            </div>
        )
    },
    {
        title: "Test Details",
        render: (_, record) => (
            <div className='flex'>
                {record.testDetails.map((item, index) => (
                    <React.Fragment key={item.testname}>
                        <p>{item.testname}</p>
                        {index !== record.testDetails.length - 1 && <span>,&nbsp;</span>}
                    </React.Fragment>
                ))}
            </div>
        )
    }
];

const DepartmentWiseDetails = () => {

    const [deptData, setDeptData] = useState([]);
    const [allDepts, setAllDepts] = useState([]);
    const [isLoading, setIsLoading] = useState(false)
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [selectedDept, setSelectedDept] = useState("All");

    const getDeptApi = async () => {
        setIsLoading(true)
        try {
            const { data } = await axiosInstance.get(DEPARTMENT_WISE_REPORTS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });


            if (data.status) {
                setIsLoading(false)
                setDeptData(data.data.map(item => {
                    return {
                        key: item.id,
                        ...item
                    }
                }));

            }
            else {
                setIsLoading(false)
                console.log(data)
            }
        } catch (error) {
            setIsLoading(false)
            console.log(error)
        }
    }

    const allDeptApi = async () => {
        try {
            const { data } = await axiosInstance.get(GET_LAB_DEPARTMENTS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                },
            })

            if (data.status) {

                setAllDepts(data.data)
            } else {
                setAllDepts([]);
                console.log(data)
            }

        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        if (authToken) {
            getDeptApi();
            allDeptApi();
        }
    }, [authToken]);

    const filteredData = selectedDept === 'All' ? deptData : deptData.filter(item => item.department === selectedDept);

    return (
        <div className='bg-white px-12'>
            <div className="flex gap-2 flex-col">
                <h1 className="font-bold text-lg">Department Wise Reports</h1>
                <Select className="focus:outline-none p-2" onChange={(e) => setSelectedDept(e.target.value)}>
                    <option value="All">All</option>
                    {allDepts.map(item => (
                        <option value={item.dept_uid} key={item.dept_uid}>{item.dept_name}</option>
                    ))}
                </Select>
            </div>
            {isLoading && <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}
            {!isLoading && <SearchTable columns={columns} dataSource={filteredData}/>}
        </div>
    )
}

export default DepartmentWiseDetails