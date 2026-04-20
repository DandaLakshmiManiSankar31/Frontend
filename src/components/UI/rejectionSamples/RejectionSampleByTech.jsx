import React, { useEffect, useState } from 'react'
import { GET_SAMPLE_REJECTION_STATEMENTS_FOR_TECHNICIAN, REJECT_TEST_SAMPLE_BY_LAB_TECH, SUBMIT_SAMPLE_REJECTION_BY_ACCESSION } from '../../../config';
import {axiosInstance} from '@config/axiosconfig';
import { Modal } from 'antd';
import HorizontalLine from '../../Universal/HorizontalLine';
import Label from '../../styled/Label';
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import Button from '../../Universal/Button';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';

const rejectNotify = () => toast.error("Sample Rejected!");

const RejectionSampleByTech = ({ rejectionModal, setRejectionModal, otherData, fetchReportDetails, investigation_type }) => {
    const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
    const [rejectionCategories, setRejectionCategories] = useState([]);
    const [rejectionStatements, setRejectionStatements] = useState({});
    const [rejectionNote, setRejectionNote] = useState("");
    const [selectedCategory, setSelectedCategory] = useState({});
    const [selectedReasons, setSelectedReasons] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [decodedToken, setDecodedToken] = useState({});

    const getSampleRejection = async () => {
        try {
            const { data } = await axiosInstance.get(GET_SAMPLE_REJECTION_STATEMENTS_FOR_TECHNICIAN, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setRejectionCategories(data.data.category_details);
                setRejectionStatements(data.data.reasons);
            }
        } catch (error) {
            console.log(error)
        }

    };

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setRejectionNote(data);
    };

    const handleCategorySelection = (e) => {
        const selectedCategoryDetails = e.target.value;
        const [selectedCategoryID, selectedCategoryName] = selectedCategoryDetails.split("-");

        setSelectedCategory(prevData => {
            const newSelectedCategory = { ...prevData };

            if (e.target.checked) {
                // If checked, add category
                newSelectedCategory[selectedCategoryName] = rejectionStatements[selectedCategoryID];
            } else {
                // If unchecked, remove category
                delete newSelectedCategory[selectedCategoryName];

                // Clear the selected reasons for this category from selectedReasons
                setSelectedReasons(prevReasons => {
                    const updatedReasons = { ...prevReasons };
                    delete updatedReasons[selectedCategoryID];
                    return updatedReasons;
                });
            }

            return newSelectedCategory;
        });
    };

    const handleReasonSelection = (e, categoryID) => {
        const reasonID = e.target.value;

        setSelectedReasons(prevReasons => {
            const updatedReasons = { ...prevReasons };

            if (e.target.checked) {
                // If checked, add the reason to the array for this category
                if (!updatedReasons[categoryID]) {
                    updatedReasons[categoryID] = [];
                }
                updatedReasons[categoryID].push(reasonID);
            } else {
                // If unchecked, remove the reason from the array for this category
                updatedReasons[categoryID] = updatedReasons[categoryID].filter(id => id !== reasonID);

                // If there are no more reasons in the category, remove the category key
                if (updatedReasons[categoryID].length === 0) {
                    delete updatedReasons[categoryID];
                }
            }

            return updatedReasons;
        });
    };

    const sendRejection = async () => {
        setIsLoading(true);

        const postData = {
            lab_uid: otherData.lab_uid,
            patient_uid: otherData.patient_uid,
            report_uid: otherData.report_uid,
            phlebotomist_uid: otherData.phlebo_uid,
            sample_reviewer_uid: decodedToken.user_uid,
            rejected_by: "TECHNICIAN_DEPT",
            test_uid: rejectionModal.test_uid,
            patient_registered_at: otherData.patient_registered_at,
            "rejection_data": { selectedReasons, rejectionNote },
            investigation_type
        };

        console.log(postData)

        try {
            const { data } = await axiosInstance.post(REJECT_TEST_SAMPLE_BY_LAB_TECH, postData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            console.log(data);
            if (data.status) {
                fetchReportDetails(decodedToken.uid);
                onCancel();
                rejectNotify();
            }
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false)
        }
    }

    const onCancel = () => {
        setRejectionModal({ open: false, test_uid: "" });
        setSelectedCategory({});
        setSelectedReasons({});
        setRejectionNote("");
    }

    useEffect(() => {
        if (authToken) {
            getSampleRejection();
            setDecodedToken(jwtDecode(authToken))
        }
    }, [authToken]);

    return (
        <Modal
            title="Write Reason for Sample Rejection"
            centered
            open={rejectionModal.open}
            okButtonProps={{ style: { display: 'none' } }}
            width={"90%"}
            cancelButtonProps={{ style: { display: 'none' } }}
            onCancel={onCancel}
        >
            <HorizontalLine />

            <div className="flex flex-wrap gap-8">
                {rejectionCategories.map(category => (
                    <div className="flex items-center" key={category.category_uid}>
                        <input type="checkbox" name="" id="" className='w-4 h-4' value={category.category_uid + '-' + category.category_name} onChange={handleCategorySelection} checked={Object.keys(selectedCategory).includes(category.category_name)} />
                        <Label title={category.category_name} />
                    </div>
                ))}
            </div>

            <div className='border-tertiary border-[1px] rounded-lg px-4 py-4 mt-6 text-darkGray max-h-[50vh] overflow-scroll'>
                {Object.keys(selectedCategory).length > 0 ? <div className="flex flex-col gap-4">
                    {Object.keys(selectedCategory).map(item => (
                        <div key={item}>
                            <p className="font-bold text-lg">{item}</p>
                            <div className="flex flex-col gap-2 mt-2">
                                {selectedCategory[item].map(statement => (
                                    <div className='flex items-center' key={statement.reason_uid}>
                                        <input type="checkbox" name="" id="" className='w-4 h-4' value={statement.reason_uid} onChange={(e) => handleReasonSelection(e, statement.reason_category_uid)} />
                                        <Label title={statement.reason} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div> : <p className="font-bold text-sm">No category selected yet !</p>}
            </div>

            <p className='text-sm text-darkGray mt-12'>Other Reason (For sample rejection)</p>
            <HorizontalLine />
            <CKEditorContext context={Context} contextWatchdog={ContextWatchdog}>
                <CKEditor
                    editor={ClassicEditor}
                    config={{
                        plugins: [Essentials, Bold, Italic, Paragraph, Heading, List],
                        toolbar: ['undo', 'redo', '|', 'bold', 'italic', '|', 'heading', 'bulletedList', 'numberedList'],
                    }}
                    data={rejectionNote}
                    onChange={handleEditorChange}
                />
            </CKEditorContext>

            {/* <p className='mt-4 text-base'>Select the person you want to send this note</p>

            <div className="flex flex-wrap gap-6 mt-4">
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Patient</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Admin</p>
                        <p className='text-sm text-tertiary'>lab malik</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Center Admin</p>
                        <p className='text-sm text-tertiary'>Star Lab</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Pathologist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Phlebotomist</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Accession Department</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
                <div className='flex gap-2 items-center flex-grow'>
                    <input type="checkbox" name="" id="" className='w-4 h-4' />
                    <div>
                        <p>Front Desk</p>
                        <p className='text-sm text-tertiary'>Suresh Agarwal</p>
                    </div>
                </div>
            </div> */}
            <div className="mt-4 flex justify-end">
                <Button title={isLoading ? "Loading..." : "Send"} disable={isLoading} onClick={sendRejection} />
            </div>

        </Modal>
    )
}

export default RejectionSampleByTech