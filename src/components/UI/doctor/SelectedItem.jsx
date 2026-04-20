import React from 'react'
import { CloseOutlined } from "@ant-design/icons";

const SelectedItem = ({title, onClick}) => {
    return (
        <div className='bg-[#F3FCFF] border-[#A0A0A0] flex gap-4 py-2 px-4'>
            <p>{title}</p>
            <CloseOutlined onClick={onClick} />
        </div>
    )
}

export default SelectedItem