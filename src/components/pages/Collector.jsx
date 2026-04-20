import { Modal, Spin, Switch } from 'antd'
import { axiosInstance } from '@config/axiosconfig';
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { GET_SAMPLE_COLLECTOR_DETAILS, LINK_SAMPLE_UID_TO_REPORT, TOGGLE_SAMPLE_COLLECTED, UPDATE_SAMPLE_NOTE } from '../../config';
import { CheckOutlined, CloseOutlined, EditOutlined, PhoneOutlined, MessageFilled, BarcodeOutlined} from "@ant-design/icons"
import HorizontalLine from '../Universal/HorizontalLine';
import { toast } from 'react-toastify';
import SearchTable from '../Universal/SearchTable';
import Button from '../Universal/Button';
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import Location from "../../assets/icons/location-sign.svg"
import { InputWithIcon } from '../styled/StyledComponents';
import AskQuestion from "../../assets/icons/ask-question.svg";
import Comment from "../../assets/icons/comment.svg";
import ButtonFullWidth from '../Universal/ButtonFullWidth';
import { Link } from 'react-router-dom';
import AccessionDeptNote from '../UI/notification/AccessionDeptNote';
import QuestionaireModal from '../UI/phlebo/QuestionaireModal';
import OutlinedButton from '../Universal/OutlinedButton';
import AntSpinner from '../Universal/AntSpinner';
import { AwaitedBadge, DangerBadge, SuccessBadge } from '../Universal/AntBadges';
import { calculateAgeWithDetails } from '../../utils/calculateAgeWithDetails';

const Collector = () => {

    const authToken = useSelector(state => state.userInfo.data);

    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    // const [isNoteLoading, setIsNoteLoading] = useState(false);
    const [switchLoading, setSwitchLoading] = useState(false);
    const [sampleNote, setSampleNote] = useState({});
    const [open, setOpen] = useState(false);
    const [questionaireModalIsOpen, setQuestionaireModalIsOpen] = useState({
        patient_uid: "",
        report_uid: "",
        patient_name: "",
        dob: "",
        gender: "",
        mobile: "",
        clinical_data: {},
        open: false
    });
    const [sampleID, setSampleId] = useState({});
    const [rejectionData, setRejectionData] = useState([]);

    const notify = () => toast.success("Collected status toggled");
    const noteNotify = () => toast.success("Note submitted succesfully");
    const sampleIdNotify = () => toast.success("Sample ID linked successfully");
    const errorNotify = () => toast.error("Something went wrong, Please try again later!");

    const getSampleTests = async (isSampleIDSubmitted) => {
        if (!isSampleIDSubmitted) {
            setIsLoading(true);
        }
        try {
            const { data } = await axiosInstance.get(GET_SAMPLE_COLLECTOR_DETAILS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            console.log(data)

            if (data.status) {
                setData(data.data.map((item, index) => {
                    return {
                        key: index,
                        ...item
                    }
                }));
            }
        } catch (error) {
            console.log(error);
        }
        finally {
            setIsLoading(false);
        }

    };

    // const updateSampleNote = async (report_uid, patient_uid) => {

    //     setIsNoteLoading(true);

    //     const postData = {
    //         patient_uid,
    //         report_uid,
    //         sample_note: sampleNote[report_uid]
    //     }

    //     try {
    //         const { data } = await axiosInstance.post(UPDATE_SAMPLE_NOTE, postData, {
    //             headers: {
    //                 Authorization: `Bearer ${authToken}`,
    //             }
    //         });

    //         if (data.status) {
    //             console.log(postData)
    //             noteNotify();
    //         } else {
    //             console.log(data)
    //             errorNotify();
    //         }

    //     } catch (error) {
    //         console.log(error);
    //         errorNotify();
    //     } finally {
    //         setIsNoteLoading(false);
    //     }
    // }

    const handleChange = async (report_uid, test_uid, patient_uid, status, inLab, type) => {

        setSwitchLoading(true);

        const postData = {
            report_uid, test_uid, patient_uid, status, inLab, type
        };

        // console.log(postData)

        const formData = new URLSearchParams();

        for (const key in postData) {
            formData.append(key, postData[key]);
        }

        try {
            const { data } = await axiosInstance.post(TOGGLE_SAMPLE_COLLECTED, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setSwitchLoading(false);
                notify();
            } else {
                console.log(data)
                setSwitchLoading(false);
                errorNotify();
            }

        } catch (error) {
            setSwitchLoading(false);
            console.log(error);
            errorNotify();
        }
    };

    const uploadSampleID = async (patient_uid, report_uid) => {

        setSwitchLoading(true);

        const formData = new FormData();
        formData.append("patient_uid", patient_uid);
        formData.append("report_uid", report_uid);
        formData.append("sample_uid", sampleID[report_uid]);

        try {
            const { data } = await axiosInstance.post(LINK_SAMPLE_UID_TO_REPORT, formData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                getSampleTests(true);
                sampleIdNotify();
            } else {
                errorNotify();
            }
        } catch (error) {
            console.log(error);
            errorNotify()
        } finally {
            setSwitchLoading(false);
        }
    }

    const columns = [
        {
            title: <p className='whitespace-nowrap'>S. No.</p>,
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Patient Details",
            render: (_, record) => (
                <>
                    <p className='gray-text'>({record.patient_details.patient_uid})</p>
                    <p>{record.patient_details.patient_name}</p>
                    <p>{calculateAgeWithDetails(record?.patient_details?.dob).age + " " + calculateAgeWithDetails(record?.patient_details?.dob).type}/{record.patient_details.gender}</p>
                    <p><PhoneOutlined />{" : "} {record.patient_details.mobile}</p>
                </>
            ),
        },
        {
            title: <div className='flex justify-between gap-6'>
                <p className='w-[80%]'>Test Details</p>
                <p className='w-1/5'>Action</p>
                <p className='w-1/5'>Lab Tech. Status</p>
            </div>,
            render: (_, record) => {
                let sno = 0;
                const isSampleIdPresent = Boolean(record.sample_details.sample_uid);

                return (
                    <div className='flex gap-8 justify-between'>
                        <div className='flex flex-col gap-1 w-full'>
                            {record.tests.map((item, index) => {
                                sno++;
                                return (
                                    <div className='flex gap-2 justify-between items-center'>
                                        <p className='w-[80%]' key={item.testname + index}>{sno}. {item.testname} <span className='gray-text'>(B2C)</span></p>
                                        <Switch
                                            checkedChildren={<CheckOutlined />}
                                            unCheckedChildren={<CloseOutlined />}
                                            defaultChecked={item.status}
                                            loading={switchLoading}
                                            // disabled={!isSampleIdPresent} 
                                            className='w-fit'
                                            onChange={() => handleChange(
                                                record.sample_details.report_uid,
                                                item.testuid,
                                                record.sample_details.patient_uid,
                                                item.status,
                                                true,
                                                "TEST"
                                            )}
                                            key={item.testname + index}
                                        />

                                        <div className='w-1/5'>
                                            {record?.lab_tech_status?.[item?.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                        </div>
                                    </div>
                                )
                            })}

                            {record.outlabtests.map((item, index) => {
                                sno++;
                                return (
                                    <div className="flex gap-2 items-center justify-between" key={item.testname + index}>
                                        <p className='w-[80%]'>{sno}. {item.testname} <span className='gray-text'>(B2B)</span></p>
                                        <Switch
                                            checkedChildren={<CheckOutlined />}
                                            unCheckedChildren={<CloseOutlined />}
                                            defaultChecked={item.status}
                                            loading={switchLoading}
                                            // disabled={!isSampleIdPresent} 
                                            onChange={() => handleChange(
                                                record.sample_details.report_uid,
                                                item.testuid,
                                                record.sample_details.patient_uid,
                                                item.status,
                                                false,
                                                "TEST"
                                            )}
                                            className='w-fit'
                                            key={item.testname + index}
                                        />
                                        <div className='w-1/5'>
                                            {record?.lab_tech_status?.[item.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                        </div>
                                    </div>
                                )
                            })}

                            {record.package.map((item, index) => {
                                sno++;
                                return <div key={item.package_uid + index} className="flex gap-2 items-center justify-between">
                                    <p className='w-[80%]'>{sno}. {item.package_name} </p>
                                    <Switch
                                        checkedChildren={<CheckOutlined />}
                                        unCheckedChildren={<CloseOutlined />}
                                        defaultChecked={item.status}
                                        loading={switchLoading}
                                        // disabled={!isSampleIdPresent} 
                                        onChange={() => handleChange(
                                            record.sample_details.report_uid,
                                            item.package_uid,
                                            record.sample_details.patient_uid,
                                            item.status,
                                            true,
                                            "PACKAGE"
                                        )}
                                        className='w-fit'
                                        key={item.package_name + index}
                                    />
                                    <div className='w-1/5'>
                                        {record?.lab_tech_status?.[item?.package_uid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.package_uid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                    </div>
                                </div>
                            })}

                            {record.remote_outlab.map((item, index) => {
                                sno++;
                                return <div key={item.testname + index}>
                                    <p className='whitespace-nowrap'>{sno}. {item.testname} <span className='gray-text'>(Outlab)</span></p>
                                </div>
                            })}
                        </div>

                        {/* <div className='flex flex-col gap-2 w-1/5'>
                            {record.tests.map((item, index) => (
                                <Switch
                                    checkedChildren={<CheckOutlined />}
                                    unCheckedChildren={<CloseOutlined />}
                                    defaultChecked={item.status}
                                    loading={switchLoading}
                                    // disabled={!isSampleIdPresent} 
                                    className='w-fit'
                                    onChange={() => handleChange(
                                        record.sample_details.report_uid,
                                        item.testuid,
                                        record.sample_details.patient_uid,
                                        item.status,
                                        true,
                                        "TEST"
                                    )}
                                    key={item.testname + index}
                                />
                            ))}

                            {record.outlabtests.map((item, index) => (
                                <Switch
                                    checkedChildren={<CheckOutlined />}
                                    unCheckedChildren={<CloseOutlined />}
                                    defaultChecked={item.status}
                                    loading={switchLoading}
                                    // disabled={!isSampleIdPresent} 
                                    onChange={() => handleChange(
                                        record.sample_details.report_uid,
                                        item.testuid,
                                        record.sample_details.patient_uid,
                                        item.status,
                                        false,
                                        "TEST"
                                    )}
                                    className='w-fit'
                                    key={item.testname + index}
                                />
                            ))}

                            {record.package.map((item, index) => (
                                <Switch
                                    checkedChildren={<CheckOutlined />}
                                    unCheckedChildren={<CloseOutlined />}
                                    defaultChecked={item.status}
                                    loading={switchLoading}
                                    // disabled={!isSampleIdPresent} 
                                    onChange={() => handleChange(
                                        record.sample_details.report_uid,
                                        item.package_uid,
                                        record.sample_details.patient_uid,
                                        item.status,
                                        true,
                                        "PACKAGE"
                                    )}
                                    className='w-fit'
                                    key={item.package_name + index}
                                />
                            ))}
                        </div>

                        <div className='flex flex-col gap-2 w-1/5'>
                            {record.tests.map((item, index) => (
                                <div key={item.testuid + index}>
                                    {record?.lab_tech_status?.[item?.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                </div>
                            ))}

                            {record.
                                outlabtests.map((item, index) => (
                                    <div key={item.testuid + index}>
                                        {record?.lab_tech_status?.[item.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                    </div>
                                ))}

                            {record.
                                package.map((item, index) => (
                                    <div key={item.testuid + index}>
                                        {record?.lab_tech_status?.[item?.package_uid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.package_uid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
                                    </div>
                                ))}
                        </div> */}
                    </div>
                )
            }
        },
        // {
        //     title: <p className='whitespace-nowrap'>Lab Tech. Status</p>,
        //     render: (_, record) => (
        //         <div>
        //             {record.tests.map((item, index) => (
        //                 <div key={item.testuid + index}>
        //                     {record?.lab_tech_status?.[item?.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
        //                 </div>
        //             ))}

        //             {record.
        //                 outlabtests.map((item, index) => (
        //                     <div key={item.testuid + index}>
        //                         {record?.lab_tech_status?.[item.testuid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.testuid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
        //                     </div>
        //                 ))}

        //             {record.
        //                 package.map((item, index) => (
        //                     <div key={item.testuid + index}>
        //                         {record?.lab_tech_status?.[item?.package_uid] === "ACCEPTED" ? <SuccessBadge text={"ACCEPTED"} /> : record.lab_tech_status[item.package_uid] === "AWAITED" ? <AwaitedBadge text={"AWAITED"} /> : <DangerBadge text={"REJECTED"} />}
        //                     </div>
        //                 ))}
        //         </div>
        //     )
        // },
        {
            title: "Upload Sample ID",
            render: (_, record) => (
                <div className='flex flex-col gap-2'>
                    <InputWithIcon className='flex gap-2 items-center'>
                        <input
                            type="text"
                            className='outline-none border-0 w-24 flex-grow bg-transparent'
                            value={sampleID[record.sample_details.report_uid] || ""}
                            onChange={(e) => setSampleId({
                                [record.sample_details.report_uid]: e.target.value
                            })}
                            placeholder={record.sample_details.sample_uid ?? 'Scan Sample ID'}
                        />
                        <BarcodeOutlined className='text-lg' />
                    </InputWithIcon>
                    {record.sample_details.sample_uid ?
                        <OutlinedButton
                            title={switchLoading ? "Loading..." : "Submit Again"}
                            onClick={() => uploadSampleID(
                                record.patient_details.patient_uid,
                                record.sample_details.report_uid
                            )}
                            disable={switchLoading}
                            style={{ width: "100%" }}
                        />
                        :
                        <ButtonFullWidth
                            title={switchLoading ? "Loading..." : "Submit"}
                            onClick={() => uploadSampleID(
                                record.patient_details.patient_uid,
                                record.sample_details.report_uid
                            )}
                            disable={switchLoading}
                        />
                    }
                </div>
            ),
            width: 200
        },
        {
            title: <div>
                <p className='text-center'>Action</p>
                <div className="flex justfy-between gap-4 text-xs text-tertiary">
                    <p className='text-center'>Questioner</p>
                    <p className='text-center'>Acc. Dept. Note</p>
                </div>
            </div>,
            render: (_, record, index) => (
                // <EditOutlined className="text-lg cursor-pointer" onClick={() => { setOpen({ isModalOpen: true, report_uid: record.sample_details.report_uid, patient_uid: record.patient_details.patient_uid }) }} />
                <div className='flex justify-around'>
                    <img src={AskQuestion} alt="" className='cursor-pointer'
                        onClick={() => {
                            setQuestionaireModalIsOpen(
                                {
                                    open: true,
                                    patient_uid: record["patient_details"].patient_uid,
                                    report_uid: record["sample_details"].report_uid,
                                    patient_name: record["patient_details"].patient_name,
                                    dob: record["patient_details"].dob,
                                    gender: record["patient_details"].gender,
                                    mobile: record["patient_details"].mobile,
                                    clinical_data: record["clinical_data"] || {}
                                }
                            )
                        }}
                    />
                    {record.rejectionData.length ? <MessageFilled onClick={() => { setOpen(true); setRejectionData(record.rejectionData) }} className='cursor-pointer text-primary text-2xl' /> : <MessageFilled className='text-tertiary text-2xl' />}

                </div>
            )
        }
    ];

    const handleTestEditor = (e, report_uid, editor) => {
        setSampleNote(prevData => ({
            ...prevData,
            [report_uid]: editor.getData()
        }))
    };

    useEffect(() => {
        getSampleTests(false);
    }, [authToken]);

    if (isLoading) {
        return <AntSpinner />
    }

    return (
        <div className='bg-white px-8'>
            <h1 className="font-bold text-lg my-4">Sample Tracking</h1>
            <HorizontalLine />
            <SearchTable columns={columns} dataSource={data} />

            {/* <Modal
                title="Sample Note"
                centered
                open={open.isModalOpen}
                okButtonProps={{ style: { display: 'none' } }}
                width={"100%"}
                cancelButtonProps={{ style: { display: 'none' } }}
                onCancel={() => setOpen({ isModalOpen: false, report_uid: "", patient_uid: "" })}
            >
                <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                    <CKEditor
                        key={open.patient_uid}
                        editor={ClassicEditor}
                        config={{
                            plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                            toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                        }}
                        data={sampleNote[open.report_uid] || ''}
                        onChange={(e, editor) => handleTestEditor(e, open?.report_uid, editor)}
                    />
                </CKEditorContext>

                <div className="mt-4">
                    <Button title={isNoteLoading ? <Spin /> : "Submit"} onClick={() => updateSampleNote(open.report_uid, open.patient_uid)} disable={isNoteLoading} />
                </div>
            </Modal> */}

            <QuestionaireModal questionaireModalIsOpen={questionaireModalIsOpen} setQuestionaireModalIsOpen={setQuestionaireModalIsOpen} authToken={authToken} />

            <Modal
                title=""
                centered
                open={open}
                okButtonProps={{ style: { display: 'none' } }}
                width={"80%"}
                onCancel={() => setOpen(false)}
            >
                <AccessionDeptNote rejectionData={rejectionData} />
            </Modal>
        </div>
    )
}

export default Collector;