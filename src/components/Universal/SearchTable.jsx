import { Table } from 'antd';
import React, { useCallback, useEffect, useState } from 'react';

const SearchTable = ({ columns, dataSource, rowClassName }) => {

  const [filteredData, setFilteredData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  function debounce(func, delay) {
    let debounceTimer;
    return function (...args) {
      const context = this;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => func.apply(context, args), delay);
    };
  }

  // Recursive function to search through nested keys
  const searchNested = (obj, searchValue) => {
    return Object.values(obj).some(value => {
      if (typeof value === 'object' && value !== null) {
        return searchNested(value, searchValue);
      }
      return String(value).toLowerCase().includes(searchValue.toLowerCase());
    });
  };

  const handleSearch = useCallback((value) => {
    const filtered = dataSource.filter((item) => searchNested(item, value));
    setFilteredData(filtered);
  }, [dataSource]);

  const debouncedSearch = useCallback(debounce(handleSearch, 300), [handleSearch]);

  useEffect(() => {
    setFilteredData(dataSource)
  }, [dataSource]);

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const updatedColumns = columns.map(col => {
    if (col.title === "S.No.") {
      return {
        ...col,
        render: (_, record, index) => {
          return (
            <p>{(currentPage - 1) * pageSize + index + 1}</p>
          );
        }
      };
    }
    return col;
  });

  return (
    <div className='mt-4'>
      <p className='text-slate-400'>Search</p>
      <input onChange={(e) => debouncedSearch(e.target.value)} className='border-2 rounded-lg p-2 w-full mb-4 focus:outline-none' placeholder='Search table' />
      <Table
        columns={updatedColumns}
        dataSource={filteredData}
        className="custom-table overflow-x-auto"
        // pagination={{ pageSize: 10 }}
        onChange={handleTableChange}
        pagination={{
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50", "100"],
        }}
      />
    </div>
  )
}

export default SearchTable