import React from 'react'
import {
    LeftOutlined
} from "@ant-design/icons";

const PrevBtn = ({ onClick }) => {

    return (
        <button className='hover:border-black border-[#8E8E8E] text-[#8E8E8E] border-[1px] rounded-lg flex gap-4 justify-center items-center hover:text-black px-6 py-2 mb-4' type='button' onClick={onClick}>
            <LeftOutlined/>
            <p>Previous</p>
        </button>
    )
}

export default PrevBtn;