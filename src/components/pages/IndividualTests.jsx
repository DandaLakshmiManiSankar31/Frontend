import React, {useState} from 'react'
import { Table } from "antd";
import {individualTestData} from "../../utils/individualTests";
import { EditOutlined } from "@ant-design/icons"; 

const IndividualTests = () => {

  const [selectedChildPanelEdit, setSelectedChildPanelEdit] = useState(null);

    const IndividualTestColumn = [
        {
          title: "Individual Tests",
          dataIndex: "childPanelName",
          render: (text, record) => (
            <div className="flex justify-between gap-4 items-center bg-transparent">
              <span
                style={{ cursor: "pointer" }}
              >
                {text}
              </span>
            </div>
          )
        },
        {
          title: "Ucum Units",
          dataIndex: "unit",
          render: (text, record) => (
            <div className="flex justify-between gap-4 items-center bg-transparent">
              <span
                style={{ cursor: "pointer" }}
              >
                {text}
              </span>
              {selectedChildPanelEdit === record.childPanelName && <input type="text" placeholder="Enter Amount" className="border-2 p-2 focus:outline-none" />}
            </div>
          )
        },
        {
          title: "Add Charges",
          dataIndex: "action",
          render: (_, record) => (
            <EditOutlined className="text-lg cursor-pointer" onClick={() => { selectedChildPanelEdit === record.childPanelName ? setSelectedChildPanelEdit(null) : setSelectedChildPanelEdit(record.childPanelName) }} />
          )
        }
      ];

      const IndividualTestData = individualTestData.map(test =>({
          key: test.id,
          childPanelName: test.long_common_name,
          unit: test.ucum_units
      }))
      

  return (
    <div className="px-12 pt-16 bg-white">
        <h1 className="font-bold text-lg">My Individual Tests</h1>
        <div className="break-line mt-4 mb-4"></div>
        <Table columns={IndividualTestColumn} dataSource={IndividualTestData} className='custom-table'/>
    </div>
  )
}

export default IndividualTests