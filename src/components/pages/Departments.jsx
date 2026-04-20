import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import Label from '../styled/Label';
import Button from "../Universal/Button";
import {axiosInstance} from '@config/axiosconfig';
import { ADD_DEPARTMENTS, GET_LAB_DEPARTMENTS, DELETE_LAB_DEPARTMENT } from '../../config';
import { useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { Table } from 'antd';
import Delete from "../../assets/icons/delete.svg";
import 'react-toastify/dist/ReactToastify.css';
import { toast } from 'react-toastify';
import { Spin } from 'antd';
import SearchTable from '../Universal/SearchTable';

const Input = styled.input`
  border-radius: 12px;
  border: 1px solid #adadad;
  background: #fafafa;
  padding: 10px 10px;
`;

const Centers = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [decodedToken, setDecodedToken] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleteLoading, setIsDeleteLoading] = useState(false);
    const [getIsLoading, setGetIsLoading] = useState(false);
    const [deptName, setDeptName] = useState("");
    const [error, setError] = useState(null);
    const [data, setData] = useState([]);
    const [isValid, setIsValid] = useState(true);

    const notify = () => toast.success("Center added succesfully!", {
        theme: "dark",
    });

    const errorNotify = () => toast.error("Something went wrong. Try again later!", {
        theme: "dark",
    });

    const removeNotify = () => toast.success("Center removed succesfully!", {
        theme: "dark",
    });

    const columns = [
        {
            title: "S.No.",
            render: (text, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Department ID",
            render: (_, record) => (
                <>
                    <p className='text-xs'>{record.dept_uid}</p>
                </>
            )
        },
        {
            title: "Department Name",
            dataIndex: "dept_name",

        },
        {
            title: "Action",
            render: (_, record) => (
                isDeleteLoading ? <Spin /> : <img src={Delete} onClick={() => deleteDeptApi(record.dept_uid)} className='cursor-pointer' />
            )

        }

    ];

    const addDeptCenterApi = async () => {
        if (deptName.trim() === "") {
            setIsValid(false);
        } else {
            setIsLoading(true)
            const postData = {
                lab_uid: decodedToken.uid,
                dept_name: deptName
            }

            const formData = new URLSearchParams();

            for (const key in postData) {
                formData.append(key, postData[key]);
            }

            try {
                const { data } = await axiosInstance.post(ADD_DEPARTMENTS, formData, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                });

                if (data.status) {

                    setIsLoading(false);
                    getDeptApi()
                    setDeptName("");
                    notify()
                } else {
                    console.log(data)
                    setIsLoading(false)
                    setError("Something went wrong! Please try again.");
                    errorNotify()
                }
            } catch (error) {
                setIsLoading(false)
                console.log(error);
                errorNotify();
            }
        }

    };

    const deleteDeptApi = async (dept_id) => {

        setIsDeleteLoading(true);

        const postData = {
            lab_uid: decodedToken.uid,
            dept_uid: dept_id
        }

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const { data } = await axiosInstance.post(DELETE_LAB_DEPARTMENT, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            if (data.status) {

                setIsDeleteLoading(false)
                getDeptApi()
                removeNotify();
            } else {
                console.log(data)
                setIsDeleteLoading(false)
                setError("Something went wrong! Please try again.");
                errorNotify()
            }
        } catch (error) {
            setIsLoading(false)
            setIsDeleteLoading(false)
            console.log(error);
            errorNotify()
        }
    }

    const getDeptApi = async () => {
        setGetIsLoading(true)
        try {
            const { data } = await axiosInstance.get(GET_LAB_DEPARTMENTS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                },
            })

            if (data.status) {
                setGetIsLoading(false)
                setData(data.data.map((item) => {
                    return {
                        ...item,
                        key: item.dept_uid
                    }
                }))

            } else {
                setGetIsLoading(false)
                setData([]);
                console.log(data)
            }

        } catch (error) {
            setGetIsLoading(false)
            console.log(error)
        }
    };


    useEffect(() => {
        if (authToken) {
            const decoded = jwtDecode(authToken);
            setDecodedToken(decoded);
            getDeptApi();
        }
    }, [authToken]);

    return (
        <div className='bg-white px-8'>
            <div className=' flex gap-4 items-end'>
                <div className='w-[75%]'>
                    <Label title="Department" />
                    <Input placeholder='Department Name' className='w-full focus: outline-none' value={deptName} onChange={(e) => setDeptName(e.target.value)} />
                </div>
                <Button title={isLoading ? "Loading..." : "Add"} onClick={addDeptCenterApi} disable={isLoading} />
            </div>
            {!isValid && <p className='mt-2 text-red-500'>Please enter valid department</p>}

            <div className='pt-8'>
            {getIsLoading && <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}
                {!getIsLoading && <SearchTable columns={columns} dataSource={data}/>}
            </div>
        </div>
    )
}

export default Centers;