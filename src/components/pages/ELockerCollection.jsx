import React, { useEffect, useState } from 'react'
import { axiosInstance } from '@config/axiosconfig';
import { E_LOCKER_COLLECTION, LAB_PAYMENT_LOGS } from '../../config';
import { useSelector } from 'react-redux';
import SearchTable from '../Universal/SearchTable';
import PaymentGateway from '../Universal/PaymentGateway';
import moment from 'moment';

const ELockerCollection = () => {

    const [isLoading, setIsLoading] = useState(false);
    const [data, setData] = useState([]);
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

    const ELockerCollection = async () => {
        setIsLoading(true)
        try {
            const { data } = await axiosInstance.get(LAB_PAYMENT_LOGS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            })

            console.log(data);

            setData(data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    }

    const columns = [
        {
            title: "S. No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Transaction ID",
            dataIndex: "transaction_id"
        },
        {
            title: "Amount",
            dataIndex: "amount_paid"
        },
        {
            title: "Timestamp",
            dataIndex: "created_at",
            render: (text) => (
                <>
                    <p>Date : {moment(text.split(" ")[0]).format("DD/MM/YYYY")}</p>
                    <p>Time : {text.split(" ")[1]}</p>
                </>
            )
        }
        // {
        //     title: "Remark",
        //     dataIndex: "remark"
        // }
    ];

    useEffect(() => {
        if (authToken) {
            ELockerCollection();
        }
    }, [authToken])

    return (
        <div className='bg-white px-8 py-4'>
            <div className='flex gap-8 items-center'>
                <div className='flex flex-col gap-8'>
                    <div className='shadow-sm border-[1px] border-slate-200 rounded-lg py-4 px-8 w-fit h-fit'>
                        <p className='font-semibold text-xl'>Balance Left</p>

                        <div className="flex items-center gap-6 mt-4">
                            <div className='bg-[#D7F6FF] rounded-full p-3'>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#15C2D5" className="size-10">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 8.25H9m6 3H9m3 6-3-3h1.5a3 3 0 1 0 0-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                </svg>
                            </div>
                            <p className='font-semibold text-xl'>{data.balance}</p>
                        </div>
                    </div>
                </div>
                <div className='flex-grow'>
                    <PaymentGateway ELockerCollection={ELockerCollection} />
                </div>
            </div>

            <SearchTable columns={columns} dataSource={data.logs} />
        </div>
    )
}

export default ELockerCollection