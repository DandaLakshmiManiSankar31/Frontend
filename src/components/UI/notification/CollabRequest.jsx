import React from 'react'
import { BellFilled } from "@ant-design/icons";
import HorizontalLine from '../../Universal/HorizontalLine';
import Button from '../../Universal/Button';
import { Link, useNavigate } from 'react-router-dom';
import { Spin } from 'antd';

const CollabRequest = ({ data, to, updateNotificationStatus, isLoading }) => {

    const navigate = useNavigate();

    const onSeeMore = () => {
        if (!data.has_read) {
            updateNotificationStatus(data.notification_uid, data, to);
        } else {
            navigate(to, {
                state: {
                    sender_uid: data.sender_uid,
                    receiver_uid: data.receiver_uid,
                    big_lab_name: data.notification_data.lab,
                    small_lab_name: data.notification_data.center,
                },
            });
        }
    }

    return (
        <div className={`flex flex-col gap-4 p-4 ${data.has_read ? 'border-[#D3D3D3]' : 'border-primary bg-[#ECFBFF]'} border-[1px] rounded-lg`}>
            <div>
                <div className="flex gap-4 p-1 rounded-full items-center w-fit">
                    <button className='w-10 h-10 rounded-[50%] bg-primary cursor-default'>
                        <BellFilled className='text-lg text-white' />
                    </button>
                    <p className='text-lg'>You have new Message from the {data.notification_data.lab}</p>
                </div>
                <HorizontalLine />
            </div>

            <p>Dear {data.notification_data.center},</p>

            <p>{data.notification_data.lab} would like to propose an association where you can send specific test samples to us for processing, as these tests are currently unavailable at your lab. We invite you to review the full details of this partnership, including the list of tests, their current MRP, the discounts we are offering, and the final prices.</p>

            <p>Please take a moment to preview this information and let us know your decision by either approving or disapproving the association request.</p>

            <p>We look forward to your response and a potential collaboration.</p>
            <p>Best regards, <br />
                {data.notification_data.lab}</p>

            <div className='flex justify-between items-center'>
                <p>{data.created_at}</p>
                {/* <Link to={to} state={{ sender_uid: data.sender_uid, receiver_uid: data.receiver_uid, big_lab_name: data.notification_data.lab, small_lab_name: data.notification_data.center }}><Button title={"See more details"} /></Link> */}
                <Button title={isLoading ? "Loading..." : "See more details"} onClick={onSeeMore}/>
            </div>
        </div>
    )
}

export default CollabRequest