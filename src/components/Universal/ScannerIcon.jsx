import React from 'react'
import { BarcodeOutlined } from "@ant-design/icons";

const ScannerIcon = () => {
  return (
    <button className='border-black border-[1px] w-16 rounded-md'>
        <BarcodeOutlined className='text-xl'/>
    </button>
  )
}

export default ScannerIcon