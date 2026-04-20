import { axiosInstance } from '@config/axiosconfig'
import React from 'react'
import { STOCKS_LOG_LIST } from '../../config';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import SearchTable from '../Universal/SearchTable';
import { Spin } from 'antd';
import { DangerBadge, SuccessBadge } from '../Universal/Badges';
import AntSpinner from '../Universal/AntSpinner';

const StocksLog = () => {

    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

    const columns = [
        {
            title: "S.No.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Product Name",
            render: (_, record) => (
                <>
                    <p className='gray-text'>({record.stock_id})</p>
                    <p>{record.product_name}</p>
                    <p>{record.brand}</p>
                </>
            )
        },
        {
            title: "Quantity",
            render: (_, record) => (
                <>
                    <p>Current Qty. : {record.stock_qty}</p>
                    <p>Qty Changed : {record.qty}</p>
                </>
            )
        },
        {
            title: "Stock Note",
            render: (_, record) => (
                <div dangerouslySetInnerHTML={{ __html: record.update_note }} />
            )
        },
        {
            title: "Status",
            render: (_, record) => {
                return record.status === "credit" ? <SuccessBadge title={"Added"}/>: <DangerBadge title={"Substracted"}/>
            }
        },
        {
            title: "Time Stamp",
            render: (_, record) => (
                <p>{record.created_at}</p>
            )
        }
    ]

    const getStockLogs = async () => {
        try {
            const { data } = await axiosInstance.get(STOCKS_LOG_LIST, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            })

            if (data.status) {
                return data.data.map((item) => {
                    return {
                        key: item.id,
                        ...item
                    }
                })
            } else {
                return [];
            }
        } catch (error) {
            console.log(error)
            return [];
        }
    }

    const { data, isLoading } = useQuery({
        queryFn: getStockLogs,
        queryKey: ['getStocksLogs'],
        enabled: !!authToken
    });

    if (isLoading) {
        return <AntSpinner/>
    }

    return (
        <div className="px-12 pt-18 bg-white">
            <SearchTable columns={columns} dataSource={data} />
        </div>
    )
}

export default StocksLog