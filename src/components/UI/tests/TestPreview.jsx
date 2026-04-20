import React, { useState } from "react";
import { Table } from "antd";

const columns = [
  {
    title: "Test Name",
    dataIndex: "testName",
  },
  {
    title: "Department",
    dataIndex: "dept",
    render: (_, { dept }) => (
      <>
        <div className="department">{dept}</div>
      </>
    ),
  },
];

const data = [];
for (let i = 0; i < 41; i++) {
  data.push({
    key: i,
    testName: `svsdvgudsbvhb sagfy yf yagsuyy aysgyydg yagsfy g ${i + 1}`,
    dept: `pathology`,
  });
}

const TestPreview = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const onSelectChange = (selectedRowKeys) => {

    if (selectedRowKeys.length === 0) {
      setSelectedRowKeys(null);
    } else {
      setSelectedRowKeys(selectedRowKeys[0]);
      console.log(selectedRowKeys)
    }
  };


  const rowSelection = {
    type: 'radio',
    selectedRowKeys: [selectedRowKeys],
    onChange: onSelectChange,
  };

  return (
    <div className="mt-16 mb-8">
      <h1 className="font-bold text-lg">Test Preview</h1>
      <div className="break-line mt-4 mb-4"></div>
      <Table rowSelection={rowSelection} columns={columns} dataSource={data} className="custom-table"/>
    </div>
  );
};

export default TestPreview;
