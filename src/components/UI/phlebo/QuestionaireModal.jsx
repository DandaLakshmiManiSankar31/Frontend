import { Modal } from 'antd'
import React, { useEffect, useState } from 'react'
import HorizontalLine from '../../Universal/HorizontalLine'
import Label from '../../styled/Label'
import DisabledInput from '../../Universal/DisabledInput'
import Title from '../patiententry/Title'
import { ClassicEditor, Context, Bold, Essentials, Italic, Paragraph, ContextWatchdog, Heading, List } from 'ckeditor5';
import { CKEditor, CKEditorContext } from '@ckeditor/ckeditor5-react';
import PrevBtn from '../patiententry/PrevBtn'
import NextBtn from '../patiententry/NextBtn'
import {axiosInstance} from '@config/axiosconfig'
import { CLINICAL_ANSWERS_SUBMITTION, GET_PHLEBOTOMIST_QUESTIONS } from '../../../config'
import Button from '../../Universal/Button'
import { toast } from 'react-toastify'
import moment from 'moment'

const QuestionaireModal = ({ questionaireModalIsOpen, setQuestionaireModalIsOpen, authToken }) => {

    const [questions, setQuestions] = useState([]);
    const [activeQuestion, setActiveQuestion] = useState("");
    const [answers, setAnswers] = useState({});
    const [note, setNote] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const notify = () => toast.success("Clinical answers saved succesfully");
    const errorNotify = () => toast.error("Something went wrong, Try again later!");

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setNote(data); // Update note with current editor data
    };

    const handleNext = () => {
        // Save the current note before switching questions
        setAnswers(prevAnswers => ({
            ...prevAnswers,
            [questions[activeQuestion].question_uid]: {
                ...prevAnswers[questions[activeQuestion].question_uid],
                ref_note: note,
            }
        }));

        // Move to the next question and load its note if available
        setActiveQuestion(prev => prev + 1);
    };

    const handlePrev = () => {
        // Save the current note before switching questions
        setAnswers(prevAnswers => ({
            ...prevAnswers,
            [questions[activeQuestion].question_uid]: {
                ...prevAnswers[questions[activeQuestion].question_uid],
                ref_note: note,
            }
        }));

        // Move to the previous question and load its note if available
        setActiveQuestion(prev => prev - 1);
    };

    const handleAnswerChange = (e) => {
        const answerValue = e.target.value.split('-')[1];
        const questionUid = questions[activeQuestion]?.question_uid;

        setAnswers(prevAnswers => ({
            ...prevAnswers,
            [questionUid]: {
                ...prevAnswers[questionUid],
                answer: answerValue
            }
        }));
    };

    const getQuestions = async () => {
        try {
            const { data } = await axiosInstance.get(GET_PHLEBOTOMIST_QUESTIONS, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setQuestions(data.data)
            }
        } catch (error) {
            console.log(error)
        }
    };

    const onSubmit = async () => {

        setIsLoading(true);

        const updatedAnswers = {
            ...answers,
            [questions[activeQuestion].question_uid]: {
                ...answers[questions[activeQuestion].question_uid],
                ref_note: note,
            }
        };

        const postData = {
            patient_uid: questionaireModalIsOpen.patient_uid,
            report_uid: questionaireModalIsOpen.report_uid,
            // clinical_data: Object.keys(updatedAnswers).map(question_uid => ({
            //     question_uid,
            //     answer: updatedAnswers[question_uid]?.answer || "",
            //     ref_note: updatedAnswers[question_uid]?.ref_note || ""
            // }))
            clinical_data: updatedAnswers
        }

        try {
            const { data } = await axiosInstance.post(CLINICAL_ANSWERS_SUBMITTION, postData, {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (data.status) {
                setAnswers({});
                setQuestionaireModalIsOpen({
                    patient_uid: "",
                    report_uid: "",
                    patient_name: "",
                    dob: "",
                    gender: "",
                    mobile: "",
                    clinical_data: {},
                    open: false
                });
                setActiveQuestion(0);
                notify();
            } else {
                errorNotify();
            }
        } catch (error) {
            errorNotify();
        }
    }

    const onCancel = async () => {
        setAnswers({});
        setQuestionaireModalIsOpen({
            patient_uid: "",
            report_uid: "",
            patient_name: "",
            dob: "",
            gender: "",
            mobile: "",
            clinical_data: {},
            open: false
        });
        setActiveQuestion(0);
    }

    useEffect(() => {
        // Load saved note when question changes
        const savedNote = answers[questions[activeQuestion]?.question_uid]?.ref_note || "";
        setNote(savedNote);
    }, [activeQuestion, questions, answers]);

    useEffect(() => {
        if (authToken) {
            getQuestions();
        }
    }, [authToken]);

    useEffect(() => {
        setAnswers(questionaireModalIsOpen.clinical_data)
    }, [questionaireModalIsOpen])

    return (
        <Modal
            title="Patient Details"
            centered
            open={questionaireModalIsOpen.open}
            okButtonProps={{ style: { display: 'none' } }}
            width={"80%"}
            onCancel={onCancel}
        >
            <HorizontalLine />

            <div className='flex gap-4 my-4'>
                <div className='flex-grow'>
                    <Label title={"Patient ID"} />
                    <DisabledInput>{questionaireModalIsOpen?.patient_uid}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Patient Name"} />
                    <DisabledInput>{questionaireModalIsOpen?.patient_name}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"D.O.B"} />
                    <DisabledInput>{moment(questionaireModalIsOpen?.dob).format("DD/MM/YYYY")}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Gender"} />
                    <DisabledInput>{questionaireModalIsOpen?.gender}</DisabledInput>
                </div>
                <div className='flex-grow'>
                    <Label title={"Mobile Number"} />
                    <DisabledInput>{questionaireModalIsOpen?.mobile}</DisabledInput>
                </div>
            </div>

            <div className='border-[1px] border-[#CCCCCC] rounded-lg pb-6 px-4'>
                <div className="flex justify-between items-center">
                    <Title title={"Patient Questions"} />
                    <Title title={`${activeQuestion + 1} of ${questions.length} Questions`} />
                </div>
                <HorizontalLine />

                <div className="mt-4 flex flex-col gap-4">
                    <p>{questions?.[activeQuestion]?.question}</p>
                    <div className="flex gap-8">
                        <div className="flex items-center">
                            <input
                                type="radio"
                                name={`ans-${questions?.[activeQuestion]?.question_uid}`} id=""
                                value={questions?.[activeQuestion]?.question_uid + '-' + 1} className='w-4 h-4' onChange={handleAnswerChange}
                                checked={answers[questions[activeQuestion]?.question_uid]?.answer === "1"}
                            />
                            <Label title={"Yes"} />
                        </div>
                        <div className="flex items-center">
                            <input type="radio"
                                name={`ans-${questions?.[activeQuestion]?.question_uid}`}
                                id=""
                                className='w-4 h-4' value={questions?.[activeQuestion]?.question_uid + '-' + 0} onChange={handleAnswerChange}
                                checked={answers[questions[activeQuestion]?.question_uid]?.answer === "0"}
                            />
                            <Label title={"No"} />
                        </div>
                    </div>

                    <p>Additional Details</p>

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

                    <div className="flex gap-4 justify-end">
                        {activeQuestion !== 0 && <PrevBtn onClick={handlePrev} />}
                        {
                            activeQuestion !== questions.length - 1 ?
                                <NextBtn onClick={handleNext} /> :
                                <Button title={isLoading ? "Loading..." : "Submit"} onClick={onSubmit} disable={isLoading}/>
                        }

                    </div>

                </div>

            </div>
        </Modal>
    )
}

export default QuestionaireModal