import { Modal, Table } from 'antd';
import React, { useEffect, useState } from 'react'
import SearchTest from '../UI/tests/SearchTest';
import HorizontalLine from '../Universal/HorizontalLine';
import { Input } from '../styled/StyledComponents';
import Delete from "../../assets/icons/delete.svg";
import { useLocation } from 'react-router-dom';
import Label from '../styled/Label';
import styled from 'styled-components';
import Button from '../Universal/Button';
import { PDFDownloadLink } from '@react-pdf/renderer';
import PatientDocumnet from '../Universal/PatientDocumnet';
import { GET_BASE64, GET_ENABLED_AUTHENTICATORS } from '../../config';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { jwtDecode } from 'jwt-decode';
import {axiosInstance} from '@config/axiosconfig';

const InputContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-itmes: center;
  border-radius: 4px;
  border: 1px solid #f1f1f1;
  padding: 8px 8px;
`;

const AddTests = () => {

    const { state } = useLocation();

    const [selectedTests, setSelectedTests] = useState([]);
    const [amount, setAmount] = useState("");
    const [open, setOpen] = useState(false);
    const [authenticators, setAuthenticators] = useState([]);
    const [documentData, setDocumentData] = useState({});
    const [logo, setLogo] = useState("");
    const [currentTime, setCurrentTime] = useState('');
    const currentDate = new Date().toISOString().split("T")[0];

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

    const {
        register,
        handleSubmit
    } = useForm();

    const handleRemove = (key) => {
        const newData = selectedTests.filter(item => item.key !== key);
        setSelectedTests(newData)
    }

    const columns = [
        {
            title: "S.No",
            dataIndex: "sno",
            render: (text, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Test Name",
            dataIndex: "testName",
        },
        {
            title: "Price",
            dataIndex: "price",
            render: (_, record) => (
                <>
                    <div className="flex gap-2 items-center">
                        <p>₹</p>
                        <Input
                            type="number"
                            className="focus:outline-none flex-grow"
                            value={record.price}
                            onChange={(e) => handlePriceChange(record.key, e.target.value)}
                        />
                    </div>
                </>
            ),
        },
        {
            title: "",
            dataIndex: "action",
            key: "action",
            render: (_, record) => (
                <>
                    <img src={Delete} alt="" className="cursor-pointer" onClick={() => handleRemove(record.key)} />
                </>
            ),
        },
    ];


    const fetchAuthenticators = async (decoded) => {
        try {
            const { data } = await axiosInstance.get(GET_ENABLED_AUTHENTICATORS, {
                headers: {
                    "Authorization": `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setAuthenticators(data.data.filter(item => item.authenticator_uid === decoded.user_uid));
            } else {
                console.log(data);
                setAuthenticators([]);
            }
        } catch (error) {
            console.log(error);
        }
    };

    const getbase64 = async () => {
        try {
            const { data } = await axiosInstance.get(GET_BASE64, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setLogo(data.data)

            }
            else {
                console.log(data)
            }
        } catch (error) {
            console.log(error);
        }
    };

    const onSubmit = async (values) => {
        setAmount({ ...state, test: selectedTests, cash: values.cash, upi: values.online });
        setOpen(true);
    };

    const getCurrentTime = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    useEffect(() => {
        let totalAmount = 0;
        for (let i = 0; i < selectedTests.length; i++) {
            totalAmount += Number(selectedTests[i].price);
        }

        setAmount(totalAmount)
    }, [selectedTests]);

    useEffect(() => {
        if (authToken) {
            fetchAuthenticators(jwtDecode(authToken));
            getbase64();
        }
    }, [authToken]);

    useEffect(() => {
        setCurrentTime(getCurrentTime());
    }, []);

    return (

        <div className='px-8 pb-4 bg-white'>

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
                    <SearchTest data={selectedTests} setData={setSelectedTests} authToken={authToken} />

                    <p className="font-bold text-xl mt-8">Test Preview</p>
                    <HorizontalLine />

                    <Table columns={columns} dataSource={selectedTests} className="mt-4 custom-table" />

                    <form className="flex items-end gap-8 mt-4" onSubmit={handleSubmit(onSubmit)}>
                        <div className="flex-grow">
                            <Label title="Total Amount" />
                            <InputContainer style={{ background: '#e9e9e9' }}>
                                <input type="number" className="w-fit focus:outline-none border-0" value={amount} disabled />
                                <p>In&nbsp;₹</p>
                            </InputContainer>
                        </div>

                        <div className="flex-grow">
                            <Label title="Cash" />
                            <Input placeholder="Enter Cash" defaultValue={0} className="w-full focus:outline-none" {...register("cash")} />
                        </div>

                        <div className="flex-grow">
                            <Label title="Online" />
                            <Input placeholder="Enter UPI Amount" defaultValue={0} className="w-full focus:outline-none" {...register("online")} />
                        </div>

                        <Button type="submit" title={"Submit"} background="#15C2D5" />
                    </form>
                </div>
            </div>

            <Modal
                title="Press print to download receipt"
                centered
                open={open}
                cancelButtonProps={{ style: { display: 'none' } }}
                width={"25%"}
                okButtonProps={{ style: { display: 'none' } }}
            >
                <PDFDownloadLink document={<PatientDocumnet authenticators={authenticators} documentData={documentData} profile={logo} />} filename={`PATIENT_${currentDate + "-" + currentTime.replace(':', '-')}`} download={`PATIENT_${currentDate + "-" + currentTime.replace(':', '-')}`}>
                    {({ loading }) => (<Button type="button" title={loading ? "Loading..." : "Print Preview"} background="#ADADAD" svg={Print} id="pdf-download-link"
                        onClick={() => {
                            setTimeout(() => {
                                navigate("/")
                            }, 1000);
                        }}
                    />)}
                </PDFDownloadLink>
            </Modal>

        </div>
    )
}

export default AddTests