import React from 'react'
import { BellFilled } from "@ant-design/icons";
import HorizontalLine from '../../Universal/HorizontalLine';
import OutlinedButton from "../../Universal/OutlinedButton";
import { Spin } from 'antd';

const CollabApproval = ({ data, updateNotificationStatus, isLoading }) => {

    const onGotIt = () => {
        updateNotificationStatus(data.notification_uid);
    }

    return (
        <div className={`flex flex-col gap-4 p-4 ${data.has_read ? 'border-[#D3D3D3]' : 'border-primary bg-[#ECFBFF]'} border-[1px] rounded-lg`}>
            <div>
                <div className="flex gap-4 p-1 rounded-full items-center w-fit">
                    <button className='w-10 h-10 rounded-[50%] bg-primary cursor-default'>
                        <BellFilled className='text-lg text-white' />
                    </button>
                    <p className='text-lg'>You have new Message from the {data.notification_data.center}</p>
                </div>
                <HorizontalLine />
            </div>

            <p>Dear {data.notification_data.lab},</p>

            <p>We are excited to inform you that we have reviewed and accepted your collaboration proposal. We are aligned with the terms, including the MRP and the exclusive discounted prices you have offered. This partnership will allow us to send the specified test samples, which are currently unavailable in our lab, to your facility for seamless processing.</p>

            <p>We appreciate the opportunity to collaborate with your esteemed lab and believe this partnership will enhance our ability to serve our patients more efficiently. Our team is now prepared to begin sending samples, and we look forward to working together closely.</p>

            <p>Thank you again for this opportunity, and we look forward to a successful and long-lasting partnership.</p>
            <p>Best regards, <br /> {data.notification_data.center}</p>

            <div className='flex justify-between items-center'>
                <p>{data.created_at}</p>
                {!data.has_read && <OutlinedButton title={isLoading ? <Spin/> : "Okay, got it!"} onClick={onGotIt} style={{ width: 120 }}/>}
            </div>
        </div>
    )
}

export default CollabApproval;