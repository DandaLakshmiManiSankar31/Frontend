import { Table } from 'antd'
import React, { useState } from 'react'
import SearchTable from '../Universal/SearchTable';

const FrontDeskWise = () => {
  const [data, setData] = useState([]);

  const columns = [
    {
      title: "S. No."
    },
    {
      title: "Patient Details"
    },
    {
      title: "Referrer Details"
    },
    {
      title: "Test Details"
    },
    {
      title: "Transaction Details"
    }
  ];

  return (
    <div className='bg-white px-8'>
      <div className='flex'>
        <h1 className="font-bold text-lg my-4">Front Desk Name</h1>

      </div>
      <SearchTable columns={columns} dataSource={data}/>
    </div>
  )
}

export default FrontDeskWise