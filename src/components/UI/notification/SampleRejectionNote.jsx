import React from 'react'
import CommentIcon from "../../../assets/icons/comment-notification.svg";
import HorizontalLine from '../../Universal/HorizontalLine';
import Title from '../patiententry/Title';

const SampleRejectionNote = ({ rejectionData }) => {
    return (
        <div className={`flex flex-col gap-4 p-4 rounded-lg`}>
            <div>
                <div className="flex gap-4 p-1 rounded-full items-center bg-secondary">
                    <button className='w-10 h-10 rounded-[50%] cursor-default'>
                        <img src={CommentIcon} alt="" />
                    </button>
                    <p className='text-lg'>Reason for sample collection (i.e. Repeat sample required with sufficient Quality)</p>
                </div>
                <HorizontalLine />
            </div>

            {Object.keys(rejectionData).map(title => (
                <div key={title}>
                    <Title title={title} />
                    <div>
                        {Object.keys(rejectionData[title]).map((reason, index) => (
                            <p key={index}>{index + 1}. {rejectionData[title][reason]}</p>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default SampleRejectionNote