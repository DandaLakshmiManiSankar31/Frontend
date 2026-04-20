import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import Label from '../styled/Label';
import Button from "../Universal/Button";
import {axiosInstance} from '@config/axiosconfig';
import { ADD_AREA, GET_LAB_AREAS, DELETE_LAB_AREA } from '../../config';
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

const Area = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [decodedToken, setDecodedToken] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [getIsLoading, setGetIsLoading] = useState(false);
    const [isDeleteLoading, setIsDeleteLoading] = useState(false);
    const [areaName, setAreaName] = useState("");
    const [data, setData] = useState([]);
    const [isValid, setIsValid] = useState(true);

    const notify = () => toast.success("Area added succesfully!", {
        theme: "dark",
    });

    const errorNotify = () => toast.error("Something went wrong. Try again later!", {
        theme: "dark",
    });

    const removeNotify = () => toast.success("Area removed succesfully!", {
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
            title: "Area ID",
            render: (_, record) => (
                <p className='text-xs'>{record.area_uid}</p>
            )
        },
        {
            title: "Area Name",
            dataIndex: "area_name",
        },
        {
            title: "Action",
            render: (_, record) => (
                isDeleteLoading ? "Loading..." : <img src={Delete} onClick={() => deleteAreaApi(record.area_uid)} className='cursor-pointer' />
            )

        }

    ];

    const addAreaApi = async () => {
        if (areaName.trim() === "") {
            setIsValid(false);
        } else {
            setIsLoading(true)
            const postData = {
                lab_uid: decodedToken.uid,
                area_name: areaName
            }

            const formData = new URLSearchParams();

            for (const key in postData) {
                formData.append(key, postData[key]);
            }

            try {
                const { data } = await axiosInstance.post(ADD_AREA, formData, {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                });

                if (data.status) {

                    setIsLoading(false);
                    getAreaApi()
                    setAreaName("");
                    notify();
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

    const deleteAreaApi = async (area_id) => {

        setIsDeleteLoading(true);

        const postData = {
            lab_uid: decodedToken.uid,
            area_uid: area_id
        }

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const { data } = await axiosInstance.post(DELETE_LAB_AREA, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            if (data.status) {

                setIsDeleteLoading(false)
                getAreaApi();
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

    const getAreaApi = async () => {
        setGetIsLoading(true)
        try {
            const { data } = await axiosInstance.get(GET_LAB_AREAS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                },
            })

            if (data.status) {
                setGetIsLoading(false)
                setData(data.data.map(item => {
                    return {
                        ...item,
                        key: item.id
                    }
                }))
            } else {
                setGetIsLoading(false)
                setData([])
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
            getAreaApi();
        }
    }, [authToken]);

    return (
        <div className='bg-white px-8'>
            <div className=' flex gap-4 items-end'>
                <div className='w-[75%]'>
                    <Label title="Area" />
                    <Input placeholder='Enter Area' className='w-full focus: outline-none' value={areaName} onChange={(e) => { setAreaName(e.target.value); setIsValid(true) }} />
                </div>
                <Button title={isLoading ? "Loading..." : "Add"} onClick={addAreaApi} disable={isLoading} />
            </div>

            {!isValid && <p className='mt-2 text-red-500'>Please enter valid area</p>}

            <div className='pt-8'>
                {getIsLoading && <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}
                {!getIsLoading && <SearchTable columns={columns} dataSource={data} />}
            </div>
        </div>
    )
}

export default Area