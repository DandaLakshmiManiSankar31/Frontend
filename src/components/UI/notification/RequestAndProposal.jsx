import React from 'react'
import { BellFilled } from "@ant-design/icons";
import HorizontalLine from '../../Universal/HorizontalLine';
import Button from '../../Universal/Button';

const RequestAndProposal = ({ data }) => {
    return (
        <div className='flex flex-col gap-4 p-4 border-[#D3D3D3] border-[1px] rounded-lg'>
            <div>
                <div className="flex gap-4 p-1 rounded-full items-center w-fit">
                    <button className='w-10 h-10 rounded-[50%] bg-primary cursor-default'>
                        <BellFilled className='text-lg text-white' />
                    </button>
                    <p className='text-lg'>{data.title}</p>
                </div>
                <HorizontalLine />
            </div>

            <p>{data.desc}</p>

            <div className='flex justify-between items-center'>
                <p>{data.time}</p>
                <Button title={"See more details"} />
            </div>
        </div>
    )
}

export default RequestAndProposal