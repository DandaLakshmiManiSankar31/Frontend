import React from 'react'
import CommentIcon from "../../../assets/icons/comment-notification.svg";
import Button from '../../Universal/Button';
import HorizontalLine from '../../Universal/HorizontalLine';

const AccessionDeptNote = ({ rejectionData }) => {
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

            {rejectionData.map(item => (
                <div>
                    <p>{item.test_name}</p>
                    {Object.keys(item.reasonData).map(title => (
                        <>
                            <p>{title}</p>
                            <div>
                                {Object.keys(item.reasonData[title]).map(reason => (
                                    <p>{item.reasonData[title][reason]}</p>
                                ))}
                            </div>
                        </>
                    ))}
                </div>
            ))}

            {/* <p>Dear Sir/Mam,</p>

            <p>We are excited to inform you that we have reviewed and accepted your collaboration proposal. We are aligned with the terms, including the MRP and the exclusive discounted prices you have offered. This partnership will allow us to send the specified test samples, which are currently unavailable in our lab, to your facility for seamless processing.</p>

            <p>We appreciate the opportunity to collaborate with your esteemed lab and believe this partnership will enhance our ability to serve our patients more efficiently. Our team is now prepared to begin sending samples, and we look forward to working together closely.</p>

            <p>Thank you again for this opportunity, and we look forward to a successful and long-lasting partnership.</p>
            <p>Best regards, <br /> </p> */}

        </div>
    )
}

export default AccessionDeptNote