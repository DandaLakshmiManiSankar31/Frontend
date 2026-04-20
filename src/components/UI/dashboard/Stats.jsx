import React from 'react';
import {UsergroupAddOutlined, SnippetsOutlined} from '@ant-design/icons';

const Stats = ({image, title, total, diff, change, desc}) => {
  let color;
  if(change === "increment"){
    color = "#0BB43B";
  }else if(change === "decrement"){
    color = "#B4150B";
  }
  else{
    color = "#15C2D5";
  }
  return (
    <div className='flex-grow flex justify-center items-center gap-4 border-[1px] py-4 rounded-lg'>
      <img src={image} alt={title} />
      <div className='flex flex-col'>
        <p className='gray-text'>{title}</p>
        <div className='flex gap-4 items-center'>
          <p className='font-bold'>{total}</p>
          {desc === "Patients" && <UsergroupAddOutlined />}
          {desc === "Reports" && <SnippetsOutlined />}
          {/* <p style={{color: color}}><CaretUpOutlined /> {diff}</p> */}
        </div>
      </div>
    </div>
  )
}

export default Stats
