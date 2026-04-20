import React from 'react'
import HorizontalLine from './HorizontalLine'
import { BellFilled } from "@ant-design/icons";
import OutlinedButton from './OutlinedButton';
import Button from "../Universal/Button";
import { Link } from 'react-router-dom';

const WhatsNew = ({setOpen}) => {
    return (
        <>

            <h3 className="text-base font-semibold mb-2">Edit Booking Section:</h3>

            <p className="text-gray-700 mb-4">

                We are excited to introduce a new feature that allows users to have more control over their bookings! With the new
                <span className="font-bold"> Edit Booking</span> section, you can now:
            </p>

            <ul className="list-disc list-inside text-gray-700 mb-2 flex flex-col gap-2">
                <li><span className="font-bold underline-offset-2 underline">Edit Patient Details:</span> Easily update the patient's personal information if any changes are needed.</li>
                <li><span className="font-bold underline-offset-2 underline">Manage Tests:</span> Add new tests or remove existing ones based on your requirements, giving you more flexibility in managing your bookings.</li>

            </ul>

            <HorizontalLine />

            <div className='flex flex-col gap-4 mt-4'>
                <div className="flex gap-4 bg-[#D7F6FF] p-1 rounded-full items-center w-fit pe-14">
                    <button className='w-10 h-10 rounded-[50%] bg-primary cursor-default'>
                        <BellFilled className='text-lg text-white'/>
                    </button>
                    <p className='text-lg'>You have new Message from the <span className='font-bold'>Big lab</span></p>
                </div>

                <p>Dear Small Lab,</p>
                <p>Mehta Lab would like to propose an association where you can send specific test samples to us for processing, as these tests are currently unavailable at your lab. We invite you to review the full details of this partnership, including the list of tests, their current MRP, the discounts we are offering, and the final prices.</p>
                <p>Please take a moment to preview this information and let us know your decision by either approving or disapproving the association request.</p>
                <p>We look forward to your response and a potential collaboration.</p>
                <div>
                    <p>Best regards,</p>
                    <p>Star Labs</p>
                </div>

                <div className="flex gap-8 justify-end">
                    <OutlinedButton title={"Remind me later"}/>
                    <Link to={"/previewdiscountedmenu"}><Button title={"Preview"} onClick={()=> setOpen(false)}/></Link>
                </div>      
            </div>
        </>
    )
}

export default WhatsNew