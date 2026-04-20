import React, { useEffect, useState } from 'react'
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'
import { Modal, Spin, Switch, Table } from 'antd'
import Button from '../Universal/Button'
import { axiosInstance } from '@config/axiosconfig'
import { LAB_USER_LIST, LAB_USER_MANAGEMENT } from '../../config'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
    EditFilled, DeleteFilled, CloseOutlined, CheckOutlined
} from "@ant-design/icons";
import { toast } from 'react-toastify'
import AntSpinner from '../Universal/AntSpinner'
import moment from 'moment'

const notify = () => toast.success("User Activated Successfully!");
const warn = () => toast.warning("User Deactivated Successfully!");
const error = () => toast.error("Something went wrong, Try again later!");

const LabUserList = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [users, setUsers] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleteLoading, setIsDeleteLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState("");
    const [switchLoading, setSwitchLoading] = useState(false);

    const columns = [
        {
            title: "S.No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "User Details",
            render: (_, record) => (
                <>
                    <p>UID : {record.user_uid}</p>
                    <p>{record.full_name}</p>
                    <p>{record.gender} {record.user_type !== "DOCTOR" ? ` / ${record.age} Years old` : ""}</p>
                </>
            )
        },
        {
            title: "Contact Details",
            render: (_, record) => (
                <>
                    <p>Username : {record.username}</p>
                    <p>Mobile No. : {record.user_mobile}</p>
                    <p>Email : {record.user_email}</p>
                </>
            )
        },
        {
            title: "Role Type",
            dataIndex: "user_type",
            render: (txt) => <p>{txt.split("_").join(" ")}</p>
        },
        {
            title: "Action",
            render: (_, record) => (
                <div className="flex justify-between">
                    <Link to={"/addlabuser"} state={record}><EditFilled className='text-lg cursor-pointer' /></Link>
                    <Switch checkedChildren={<CheckOutlined />} unCheckedChildren={<CloseOutlined />} defaultChecked={record.is_active === "1" ? true : false} onChange={(status) => onToggle(record.user_uid, status)} loading={switchLoading} />
                    {/* <DeleteFilled className='text-lg text-red-500 cursor-pointer' onClick={() => { setOpen(true); setSelectedUser(record.user_uid) }} /> */}
                </div>
            )
        },
    ];

    const getUsers = async () => {
        setIsLoading(true);

        try {
            const { data } = await axiosInstance.get(LAB_USER_LIST, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            setUsers(
                data.data
                    .filter((item) => item.user_type !== "MOBILE_PHLEBOTOMIST" && item.user_type !== "INHOUSE_PHLEBOTOMIST")
                    .map((item) => {
                        return {
                            ...item,
                            key: item.user_uid
                        }
                    })
            );

        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false)
        }

    };

    const onToggle = async (user_uid, status) => {
        setSwitchLoading(true);
        const formData = new FormData();
        if (status) {
            formData.append("action", "restore");
        } else {
            formData.append("action", "delete");
        }
        formData.append("user_uid", user_uid);

        try {
            const { data } = await axiosInstance.post(LAB_USER_MANAGEMENT, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                if (status) {
                    notify();
                } else {
                    warn();
                }
                // getUsers();
                // notify();
                // setOpen(false);
                // setSelectedUser("");
            }
            else {
                error();
            }
        } catch (error) {
            console.log(error);
            error();
        } finally {
            setSwitchLoading(false)
        }
    };

    useEffect(() => {
        if (authToken) {
            getUsers();
        }
    }, [authToken]);

    if (isLoading) {
        return <AntSpinner />;
    }

    return (
        <div className='px-8 bg-white pt-4'>
            <div className='flex justify-between'>
                <Title title={"Lab User Management"} />
                <Link to={"/addlabuser"}><Button title={"Create Lab User"} /></Link>
            </div>
            <HorizontalLine />

            <div className="flex flex-wrap gap-8 text-xs mb-4 justify-end">
                <div className="flex gap-2 items-center">
                    <div className='w-4 h-4 rounded-full bg-primary'></div>
                    <p>Activated ID</p>
                </div>

                <div className="flex gap-2 items-center">
                    <div className='w-4 h-4 rounded-full bg-[#7D7D7D]'></div>
                    <p>Deactivated ID</p>
                </div>
            </div>

            <Table columns={columns} dataSource={users} pagination={false} />

            {/* <Modal
                title="Are you sure you want to remove this user ?"
                centered
                open={open}
                cancelButtonProps={{ style: { display: 'none' } }}
                width={"30%"}
                okButtonProps={{ style: { display: 'none' } }}
                onCancel={() => setOpen(false)}
            >
                <HorizontalLine />
                <div className="flex gap-4 justify-center">
                    <Button title={"No"} onClick={() => setOpen(false)} />
                    <Button title={isDeleteLoading ? "Loading..." : "Yes"} style={{ backgroundColor: "#AF0000" }} onClick={onRemove} />
                </div>
            </Modal> */}
        </div>
    )
}

export default LabUserList