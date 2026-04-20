import React, {useState} from 'react'
import { Table } from 'antd';

const columns = [
    {
      title: 'Test Name',
      dataIndex: 'testName',
    }
  ];
  
  const data = [];
  for (let i = 0; i < 45; i++) {
    data.push({
      key: i,
      testName: `svsdvgudsbvhb sagfy yf yagsuyy aysgyydg yagsfy g`,
      dept: `pathology`,
    });
  }

const ParameterPreview = () => {

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const onSelectChange = (newSelectedRowKeys) => {
    console.log("selectedRowKeys changed: ", newSelectedRowKeys);
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
    selections: [
      Table.SELECTION_ALL,
      Table.SELECTION_INVERT,
      Table.SELECTION_NONE,
      {
        key: "odd",
        text: "Select Odd Row",
        onSelect: (changeableRowKeys) => {
          let newSelectedRowKeys = [];
          newSelectedRowKeys = changeableRowKeys.filter((_, index) => {
            if (index % 2 !== 0) {
              return false;
            }
            return true;
          });
          setSelectedRowKeys(newSelectedRowKeys);
        },
      },
      {
        key: "even",
        text: "Select Even Row",
        onSelect: (changeableRowKeys) => {
          let newSelectedRowKeys = [];
          newSelectedRowKeys = changeableRowKeys.filter((_, index) => {
            if (index % 2 !== 0) {
              return true;
            }
            return false;
          });
          setSelectedRowKeys(newSelectedRowKeys);
        },
      },
    ],
  };

  return (
    <div className='mt-16 mb-8'>
  <h1 className='font-bold text-lg'>Test Preview</h1>
    <div className='break-line mt-4 mb-4'></div>
    <Table rowSelection={rowSelection} columns={columns} dataSource={data} className='custom-table'/>
    </div>
  );
}

export default ParameterPreview
