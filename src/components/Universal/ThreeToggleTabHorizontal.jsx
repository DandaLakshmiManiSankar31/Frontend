import React, { useState } from 'react'
import { CheckCircleOutlined, CloseCircleOutlined, UndoOutlined, CheckCircleFilled, CloseCircleFilled } from "@ant-design/icons";
import {axiosInstance} from '@config/axiosconfig';
import { ACCEPT_SAMPLE_BY_ACCESSION, AWAI_SAMPLE_BY_ACCESSION } from '../../config';
import { toast } from 'react-toastify';
import { Spin } from 'antd';
import RejectionSampleModal from '../UI/rejectionSamples/RejectionSampleModal';

const acceptNotify = () => toast.success("Sample Accepted!");
const awaitNotify = () => toast.warn("Sample Awaited!");
const errorNotify = () => toast.error("Something went wrong, Try again later!");

const ThreeToggleTabHorizontal = ({ data, status, token, getSampleDetails, rejectionModal, setRejectionModal }) => {

    const [isLoading, setIsLoading] = useState(false);

    const acceptSample = async () => {
        setIsLoading(true)
        const formData = new FormData();
        
        for (const key in data) {
            formData.append(key, data[key]);
        }

        try {
            const { data } = await axiosInstance.post(ACCEPT_SAMPLE_BY_ACCESSION, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(data.status){
                getSampleDetails();
                acceptNotify();
            } else {
                errorNotify();
            }
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    }

    const awaitSample = async () => {
        setIsLoading(true)
        const formData = new FormData();

        for (const key in data) {
            formData.append(key, data[key]);
        }

        try {
            const { data } = await axiosInstance.post(AWAI_SAMPLE_BY_ACCESSION, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(data.status){
                getSampleDetails();
                awaitNotify();
            } else {
                errorNotify();
            }
        } catch (error) {
            console.log(error)
        } finally {
            setIsLoading(false);
        }
    }

    if(isLoading) {
        return <Spin/>
    }

    return (
        <div className='bg-secondary text-xl rounded-full flex gap-3 p-2 w-fit h-fit text-tertiary'>
            {status === "ACCEPTED" ? <CheckCircleFilled className={`rounded-full text-primary`} /> : <CheckCircleOutlined className={`rounded-full cursor-pointer`} onClick={acceptSample} />}
            {status === "REJECTED" ? <CloseCircleFilled className={`rounded-full text-red-600`} /> : <CloseCircleOutlined className={`rounded-full cursor-pointer`} onClick={()=>setRejectionModal({open: true, test_uid: data.test_uid})}/>}
            <UndoOutlined className='rounded-full cursor-pointer' onClick={awaitSample} />

            <RejectionSampleModal rejectionModal={rejectionModal} setRejectionModal={setRejectionModal} otherData={data} getSampleDetails={getSampleDetails} investigation_type={data.investigation_type}/>
        </div>
    )
}

export default ThreeToggleTabHorizontal