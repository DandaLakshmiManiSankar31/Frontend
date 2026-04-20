import React, { useEffect, useState } from 'react'
import Title from '../UI/patiententry/Title'
import HorizontalLine from '../Universal/HorizontalLine'
import Label from '../styled/Label'
import DisabledInput from '../Universal/DisabledInput'
import { InputWithIcon } from '../styled/StyledComponents'
import SampleImg from "../../assets/icons/sample-img.svg";
import { Modal, Spin, Switch, Table } from 'antd'
import { BarcodeOutlined, MessageFilled } from "@ant-design/icons";
import Button from '../Universal/Button'
import PhleboAssignment from './PhleboAssignment'
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import { useLocation } from 'react-router-dom'
import {axiosInstance} from '@config/axiosconfig'
import { GET_PARTICULAR_TEST_REJECTION_DETAILS, REASSIGN_PHLEBO } from '../../config'
import { useSelector } from 'react-redux'
import { AwaitedBadge, DangerBadge, SuccessBadge } from '../Universal/AntBadges'
import AntSpinner from '../Universal/AntSpinner'
import { jwtDecode } from 'jwt-decode'
import { toast } from 'react-toastify'
import moment from 'moment'
import AccessionDeptNote from '../UI/notification/AccessionDeptNote'
import SampleRejectionNote from '../UI/notification/SampleRejectionNote'

const notify = () => toast.success("Inhouse Phlebotomist reassigned successfully!");
const errorNotify = () => toast.error("Something went wrong, Please try later!");

const ReassignPhlebo = () => {
    const location = useLocation();
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

    const report_uid = location.state;
    const [isLoading, setIsLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [isAssignPhlebo, setIsAssignPhlebo] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState({});
    const [phleboDate, setPhleboDate] = useState(new Date().toISOString().split("T")[0]);
    const [selectedPhlebo, setSelectedPhlebo] = useState("");
    const [note, setNote] = useState("");
    const [patientDetails, setPatientDetails] = useState({});
    const [testDetails, setTestDetails] = useState([]);
    const [phleboDetails, setPhleboDetails] = useState({});
    const [decodedToken, setDecodedToken] = useState({});
    const [testDataToSend, setTestDataToSend] = useState({});
    const [open, setOpen] = useState({
        open: false,
        rejectionData: {}
    });
    const [sampleId, setSampleId] = useState("");

    const columns = [
        {
            title: "S.no.",
            render: (_, record, index) => (
                <p>{index + 1}</p>
            )
        },
        {
            title: "Investigation",
            render: (_, record) => (
                <p>{record.testname} <span className='gray-text'>{record.lab_id === decodedToken.uid ? "(B2C)" : "(B2B)"}</span></p>
            )
        },
        {
            title: "Sample Status",
            render: (_, record) => (
                <>
                    {record.accession_status === "AWAITED" && <AwaitedBadge text={"Awaited"} />}
                    {record.accession_status === "ACCEPTED" && <SuccessBadge text={"Accepted"} />}
                    {record.accession_status === "REJECTED" && <DangerBadge text={"Rejected"} />}
                    {!record.accession_status && <AwaitedBadge text={"Not Found"} />}
                </>
            )
        },
        {
            title: "Lab Tech. Status",
            render: (_, record) => (
                <>
                    {record.lab_tech_status === "AWAITED" && <AwaitedBadge text={"Awaited"} />}
                    {record.lab_tech_status === "ACCEPTED" && <SuccessBadge text={"Accepted"} />}
                    {record.lab_tech_status === "REJECTED" && <DangerBadge text={"Rejected"} />}
                    {!record.lab_tech_status && <AwaitedBadge text={"Not Found"} />}
                </>
            )
        },
        {
            title: "Lab Details",
            dataIndex: "lab_name",
        },
        {
            title: "Rejection Note",
            render: (_, record) => (
                <MessageFilled onClick={() => { setOpen({ open: true, rejectionData: record.rejectionNote }) }} className='cursor-pointer text-2xl' />
            )
            // render: (_, record) => (
            //     <div dangerouslySetInnerHTML={{ _html: "<p>djksfkjfnb</p>" }} />
            // )
        }
    ];

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setNote(data);
    };

    const getDetails = async () => {
        setIsLoading(true)
        try {
            const { data } = await axiosInstance.get(`${GET_PARTICULAR_TEST_REJECTION_DETAILS}?report_uid=${report_uid}`, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            console.log(data)

            if (data.status) {
                setPatientDetails(data.data.patient_details);
                setSampleId(data.data.sample_uid);
                const result = [];

                Object.keys(data.data.test_details).forEach(labUid => {
                    const labName = data.data.lab_details[labUid]?.lab_name;

                    data.data.test_details[labUid].forEach(test => {
                        const { testuid, testname } = test;
                        const rejection = data.data.rejection_reasons[testuid] || {};

                        result.push({
                            test_uid: testuid,
                            testname,
                            lab_id: labUid,
                            lab_name: labName,
                            rejectionNote: rejection,
                            accession_status: data?.data?.sample_status?.accession_status[testuid],
                            lab_tech_status: data?.data?.sample_status?.lab_tech_status[testuid]
                        });
                    });
                });

                setTestDetails(result);

                setPhleboDetails(data.data.phelobo_details);
                setTestDataToSend(data.data.test_uid);
            }

        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    };

    // console.log(phleboDetails)

    const onSubmit = async () => {
        setSubmitLoading(true);

        const transformedOutlab = Object.fromEntries(
            Object.entries(testDataToSend).filter(([key]) => key !== decodedToken.uid).map(([key, value]) => [
                key,
                value.map(item => item.test_uid),
            ])
        );

        const currentTests = testDataToSend[decodedToken.uid] || [];
        const testsForPost = currentTests.filter(test => test.investigation_type === "TEST");
        
        const packagesForPost = currentTests
            .filter(test => test.investigation_type === "PACKAGE")
            .map(pkg => ({ package_uid: pkg.test_uid, investigation_type: "PACKAGE" }));

        const postData = {
            test: testsForPost.map(test => test.test_uid),
            package: packagesForPost.map(pkg => pkg.package_uid),
            outlab: transformedOutlab,
            phlebo_assigned_uid: selectedPhlebo,
            patientuid: patientDetails.patient_uid,
            phlebo_appt_date: phleboDate,
            phlebo_time_slot: selectedSlot.timeSlot,
            phlebo_slot_details: selectedSlot.details,
            report_uid: report_uid,
            ref_note: note,
            is_phlebo_assigned: isAssignPhlebo,
        }

        console.log(postData)
        try {
            const { data } = await axiosInstance.post(REASSIGN_PHLEBO, postData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                notify();
            } else {
                errorNotify();
            }

        } catch (error) {
            console.log(error)
        } finally {
            setSubmitLoading(false);
        }

    }

    useEffect(() => {
        if (authToken) {
            const decoded = jwtDecode(authToken);
            setDecodedToken(decoded);
            getDetails();
        }
    }, [authToken]);

    if (isLoading) {
        return <AntSpinner />
    }

    return (
        <div className='px-8 bg-white'>
            <Title title={"Patient Details"} />
            <HorizontalLine />

            <div className='flex gap-4'>
                <div className='flex-grow'>
                    <Label title={"Patient ID"} />
                    <DisabledInput>{patientDetails?.patient_uid}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Patient Name"} />
                    <DisabledInput>{patientDetails?.patient_name}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"D.O.B"} />
                    <DisabledInput>{moment(patientDetails?.dob).format('DD/MM/YYYY')}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Gender"} />
                    <DisabledInput>{patientDetails?.gender}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Age"} />
                    <DisabledInput>{patientDetails?.age}</DisabledInput>
                </div>
            </div>

            <div className='flex gap-4 mt-4'>
                <div className='flex-grow'>
                    <Label title={"Address"} />
                    <DisabledInput>{patientDetails?.street_address}, {patientDetails?.district}, {patientDetails?.state}, {patientDetails?.pincode}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Mobile Number"} />
                    <DisabledInput>{patientDetails?.mobile}</DisabledInput>
                </div>
            </div>

            <div className="flex gap-16 mt-8">
                <div className='flex-grow'>
                    <Label title={"Test Sample ID :"} />
                    <InputWithIcon className='flex gap-2 items-center'>
                        <input type="text" name="" id="" className='outline-none border-0 flex-grow bg-transparent' value={sampleId} disabled onChange={() => { }} />
                        <BarcodeOutlined className='text-lg' />
                    </InputWithIcon>
                </div>
                {/* <div className='flex gap-4 flex-grow items-center mt-4'>
                    <p className='text-tertiary'>Test Sample Image</p>
                    <img src={SampleImg} alt="" className='w-10 cursor-pointer' />
                </div> */}
            </div>

            <Table className='mt-4' columns={columns} dataSource={testDetails} />

            <Title title={"Assigned Phlebotomist Details"} />
            <HorizontalLine />

            <div className='flex flex-col gap-4 mt-4'>
                <p className='text-sm font-bold'>Previously Assigned Phlebotomist Details </p>
                <div className="flex gap-4">
                    <div className='flex-grow'>
                        <Label title={"Phlebotomist ID"} />
                        <DisabledInput>{phleboDetails?.user_uid}</DisabledInput>
                    </div>
                    <div className='flex-grow'>
                        <Label title={"Phlebotomist Name"} />
                        <DisabledInput>{phleboDetails?.user_name}</DisabledInput>
                    </div>
                    <div className='flex-grow'>
                        <Label title={"Phlebotomist type"} />
                        <DisabledInput>{phleboDetails?.user_type}</DisabledInput>
                    </div>
                </div>
            </div>

            {/* <div className="flex gap-4 items-center justify-end mt-8">
                <p className="text-[18px]">Assign Phlebotomist</p>
                <Switch value={isAssignPhlebo} onChange={() => setIsAssignPhlebo(!isAssignPhlebo)} />
            </div> */}

            {isAssignPhlebo && (
                <PhleboAssignment selectedSlot={selectedSlot} setSelectedSlot={setSelectedSlot} phleboDate={phleboDate} setPhleboDate={setPhleboDate} selectedPhlebo={selectedPhlebo} setSelectedPhlebo={setSelectedPhlebo} />
            )}

            <Title title={"Write A Note (Optional)"} />
            <HorizontalLine />

            <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                <CKEditor
                    editor={ClassicEditor}
                    config={{
                        plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                        toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                    }}
                    data={note}
                    onChange={handleEditorChange}
                />
            </CKEditorContext>

            {/* <p className='mt-8 text-base text-tertiary'>Select the person you want to send this note</p>

            <div className="flex gap-4 mt-4">
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Patient</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Admin</p>
                        <p className='text-sm text-tertiary'>lab malik</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Center Admin</p>
                        <p className='text-sm text-tertiary'>Star Lab</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Pathologist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Phlebotomist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-5 h-5' />
                    <div>
                        <p>Front Desk</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
            </div> */}

            <div className="flex justify-end my-4">
                <Button title={submitLoading ? "Loading..." : "Reassign"} onClick={onSubmit} disable={submitLoading} />
            </div>

            <Modal
                title=""
                centered
                open={open.open}
                okButtonProps={{ style: { display: 'none' } }}
                width={"80%"}
                onCancel={() => setOpen({ open: false, rejectionData: {} })}
            >
                <SampleRejectionNote rejectionData={open.rejectionData} />
            </Modal>

        </div>
    )
}

export default ReassignPhlebo