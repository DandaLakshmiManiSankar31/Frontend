import React from 'react'
import SearchTable from '../Universal/SearchTable'
import { axiosInstance } from '@config/axiosconfig';
import { GET_PHLEBOTOMIST_FEEDBACK } from '../../config';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { Spin } from 'antd';
import AntSpinner from '../Universal/AntSpinner';

const Feedback = () => {
  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");

  const columns = [
    {
      title: "S. No.",
      render: (_, record, index) => (
        <p>{index + 1}</p>
      )
    },
    {
      title: "Patient Details",
      dataIndex: "patient_uid",
      render: (text, record) => (
        <div>
          <p className='gray-text'>({text})</p>
          <p>{record.patient_details.patient_name}</p>
          <p>{record.patient_details.age} Years / {record.patient_details.gender}</p>
        </div>
      )
    },
    {
      title: "Test Details",
      render: (_, record) => (
        record.patient_report.map((item, index) => (
          <p key={item.test_uid}>{index+1}. {item.testname}</p>
        ))
      )
    },
    {
      title: "Feedback",
      dataIndex: "phlebotomist_feedback",
      render: (text)=> (
        <div dangerouslySetInnerHTML={{__html: text}}/>
      )
    }
  ];

  const getFeedback = async () => {

    try {
      const { data } = await axiosInstance.get(GET_PHLEBOTOMIST_FEEDBACK, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      return data.data;

    } catch (error) {
      console.log(error);
      return [];
    }
  }

  const { data, isLoading } = useQuery({
    queryFn: getFeedback,
    queryKey: ["phlebotomistFeedbacks"],
    enabled: !!authToken
  });

  if (isLoading) {
    return <AntSpinner/>
  }

  return (
    <div className='px-12 bg-white'>
      <SearchTable columns={columns} dataSource={data} />
    </div>
  )
}

export default Feedback