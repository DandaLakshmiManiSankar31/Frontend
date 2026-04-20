import React, { useState } from 'react'
import Label from '../styled/Label';
import { Input } from '../styled/StyledComponents';
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List, fastDiff, FindAndReplaceUtils } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import Button from '../Universal/Button';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { axiosInstance } from '@config/axiosconfig';
import { ADD_NEW_STOCK, STOCK_LIST, STOCK_STATUS_CHANGE, UPDATE_STOCKS } from '../../config';
import { Spin, Modal, Switch } from 'antd';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import SearchTable from '../Universal/SearchTable';
import { PlusSquareFilled, MinusSquareFilled, CheckOutlined, CloseOutlined } from "@ant-design/icons";

const Stocks = () => {

    const fibonacci = (n) => {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    };

    const [note, setNote] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [open, setOpen] = useState({
        isModalOpen: false,
        type: "",
        qty: "",
        stock_id: "",
        title: ""
    });
    const [qtyToChange, setQtyToChange] = useState("");
    const [updateNote, setUpdateNote] = useState("");
    const [switchLoading, setSwitchLoading] = useState(false);
    const [rangeError, setRangeError] = useState("");

    const {
        register,
        handleSubmit,
        reset
    } = useForm();

    const notify = () => toast.success("Product added to stocks!");
    const errorNotify = () => toast.error("Something went wrong, Try again later!");
    const updateNotify = () => toast.success("Stock updated succesfully!");
    const stockStatusNotify = () => toast.success("Stock Status Toggled!");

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
                </>
            )
        },
        {
            title: <p className='whitespace-nowrap'>Product Brand</p>,
            dataIndex: "brand"
        },
        {
            title: "Helping Note",
            render: (_, record) => (
                <div
                    dangerouslySetInnerHTML={{ __html: record.helping_note }}
                />
            ),
            width: "40%"
        },
        {
            title: "No. of Units",
            dataIndex: "qty"
        },
        {
            title: "Unit",
            dataIndex: "unit"
        },
        {
            title: "Action",
            render: (_, record) => (
                <div>
                    <Switch checkedChildren={<CheckOutlined />} unCheckedChildren={<CloseOutlined />} loading={switchLoading} defaultChecked={record.is_active} onChange={() => toggleStatus(record.stock_id, !record.is_active)} />

                    {record.is_active && (
                        <div className='flex gap-1 mt-2'>
                            <PlusSquareFilled className='text-lime-500 text-xl' onClick={() => { setOpen({ isModalOpen: true, type: "credit", stock_id: record.stock_id, qty: record.qty, title: "Add Quantity" }); setRangeError(""); }} color='' />
                            <MinusSquareFilled className='text-red-500 text-xl' onClick={() => { setOpen({ isModalOpen: true, type: "debit", stock_id: record.stock_id, qty: record.qty, title: "Remove Quantity" }); setRangeError("") }} />
                        </div>
                    )}

                </div>
            )
        }
    ]

    const getStocks = async () => {

        try {
            const { data } = await axiosInstance.get(STOCK_LIST, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                return data.data.map((item) => {
                    return {
                        ...item,
                        key: item.stock_id
                    }
                });
            } else {
                console.log(data);
                return []
            }
        } catch (error) {
            console.log(error);
            return [];
        }
    }

    const onSubmit = async (values) => {
        setIsLoading(true);

        const postData = {
            ...values,
            helping_note: note,
        }

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const { data } = await axiosInstance.post(ADD_NEW_STOCK, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                }
            });

            if (data.status) {
                notify();
                reset();
                refetch();
                setUpdateNote("");
            } else {
                console.log(data);
                errorNotify()
            }
        } catch (error) {
            errorNotify();
            console.log(error);
        } finally {
            setIsLoading(false)
        }

    }

    const updateStocks = async () => {

        const postData = {
            stock_id: open.stock_id,
            qty: qtyToChange,
            update_note: updateNote,
            status: open.type
        }

        if (postData.status === "debit" && postData.qty > open.qty) {
            setRangeError("Stock out of range");
        } else {
            setRangeError("");
            setIsLoading(true);
            const formData = new URLSearchParams();
            for (const key in postData) {
                formData.append(key, postData[key])
            }

            try {
                const { data } = await axiosInstance.post(UPDATE_STOCKS, formData, {
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                });

                if (data.status) {
                    updateNotify();
                    refetch();
                    setOpen({
                        isModalOpen: false,
                        type: "",
                        qty: "",
                        stock_id: "",
                        title: ""
                    });
                }
            } catch (error) {
                errorNotify()
                console.log(error)
            } finally {
                setIsLoading(false)
            }
        }
    };

    const toggleStatus = async (stock_id, is_active) => {
        setSwitchLoading(true);

        const postData = {
            stock_id,
            is_active
        }

        const formData = new URLSearchParams();
        for (const key in postData) {
            formData.append(key, postData[key])
        }

        try {
            const { data } = await axiosInstance.post(STOCK_STATUS_CHANGE, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                stockStatusNotify();
                refetch();
            }
            else {
                console.log(data);
                errorNotify()
            }
        } catch (error) {
            console.log(error);
            errorNotify()
        } finally {
            setSwitchLoading(false)
        }
    }

    const { data, isLoading: isListLoading, refetch } = useQuery({
        queryFn: getStocks,
        queryKey: ['getStocks'],
        enabled: !!authToken
    });

    return (
        <div className="px-12 pt-18 bg-white">
            <h1 className="font-bold text-lg">Stocks Entry</h1>
            <div className="break-line mt-4 mb-4"></div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex gap-4 mb-4 mt-8">
                    <div className='flex-grow'>
                        <Label title="Product Name" />
                        <Input className='w-full' placeholder='Enter Product Name' {...register("product_name")} required />
                    </div>
                    <div className='flex-grow'>
                        <Label title="Product Brand" />
                        <Input className='w-full' placeholder='Enter Product Brand' {...register("brand")} required />
                    </div>
                    <div className='flex-grow'>
                        <Label title="Quantity" />
                        <Input className='w-full' placeholder='Enter Quantity' type='number' {...register("qty")} required />
                    </div>
                    <div className='flex-grow'>
                        <Label title="Unit" />
                        <Input className='w-full' placeholder='Enter Unit' {...register("unit")} required />
                    </div>
                </div>

                <div className='flex flex-col gap-4'>
                    <div>
                        <Label title="Helping Note" />
                        <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                            <CKEditor
                                editor={ClassicEditor}
                                config={{
                                    plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                                    toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                                }}
                                data={note}
                                onChange={(e, editor) => setNote(editor.getData())}

                            />
                        </CKEditorContext>
                    </div>
                    
                    <Button  title={isLoading ? "Loading..." : "Submit"} type={"submit"} disable={isLoading} />
                </div>

            </form>

            <div>
                <h1 className="font-bold text-lg mt-12">Stock List</h1>
                <div className="break-line mt-4 mb-4"></div>

                <SearchTable columns={columns} dataSource={data} />
            </div>

            <Modal
                title={open.title}
                centered
                open={open.isModalOpen}
                onCancel={() => {
                    setOpen({
                        isModalOpen: false,
                        type: "",
                        qty: "",
                        stock_id: "",
                        title: ""
                    });
                    setQtyToChange(0);
                    setUpdateNote("");
                }}
                okButtonProps={{ style: { display: "none" } }}
            >
                <Input placeholder={open.title} type='number' className='mb-4' value={qtyToChange} onChange={(e) => setQtyToChange(e.target.value)} />
                {rangeError !== "" && <p className='text-red-500'>{rangeError}</p>}
                <div className='mb-4'>
                    <Label title="Stock Update Note" />
                    <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                        <CKEditor
                            editor={ClassicEditor}
                            config={{
                                plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                                toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                            }}
                            data={updateNote}
                            onChange={(e, editor) => setUpdateNote(editor.getData())}

                        />
                    </CKEditorContext>
                </div>
                <Button  title={isLoading ? "Loading..." : "Submit"} disable={isLoading} onClick={updateStocks} />
            </Modal>

        </div>
    )
}

export default Stocks;