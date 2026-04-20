import React, { useEffect, useState } from 'react'
import HorizontalLine from "../Universal/HorizontalLine";
import Search from '../UI/testcount/Search';
import { Spin, Table } from "antd"
import { LAB_TEST_COUNT } from '../../config';
import { useSelector } from 'react-redux';
import SearchTable from '../Universal/SearchTable';
import { axiosInstance } from '@config/axiosconfig';

const TestWiseDetails = () => {

  const [testsData, setTestsData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [filteredData, setFilteredData] = useState([]);

  const getTestsApi = async () => {
    setIsLoading(true)
    try {
      const { data } = await axiosInstance.get(LAB_TEST_COUNT, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      
      if(data.status){
        setIsLoading(false)
        setTestsData(data.data.map(item=>{
          return {
            key: item.test_uid,
            ...item
          }
        }));

        setFilteredData(data.data.map(item=>{
          return {
            key: item.test_uid,
            ...item
          }
        }));
      }
      else{
        setIsLoading(false)
        console.log(data)
      }
    } catch (error) {
      setIsLoading(false)
      console.log(error)
    }
  }

  useEffect(() => {
    if(authToken){
      getTestsApi();
    }
  }, [authToken])

  const column = [
    {
      title: "S.No.",
      render : (_,record,index)=>(
        <p>{index+1}</p>
      )
    },
    {
      title: "Test Name",
      dataIndex: "testname"
    },
    {
      title: "Base Price",
      dataIndex: "test_price",
      render : (text)=>(
        <p>₹ {text}</p>
      )
    },
    {
      title: "Total Collection",
      dataIndex: "total_test_collection",
      render : (text)=>(
        <p>₹ {text}</p>
      )
    },
    {
      title: "Total Count",
      dataIndex: "test_performed_count"
    }
  ];

  return (
    <div className="px-12 bg-white">
      <p className='font-bold text-lg'>Lab Test Done Count</p>
      <HorizontalLine />

      {/* <Search data={testsData} setFilteredData={setFilteredData}/> */}

      {isLoading && <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}

      {!isLoading && <SearchTable columns={column} dataSource={testsData}/>}
    </div>
  )
}

export default TestWiseDetails