import React, { useEffect, useState } from 'react'
import SearchTable from '../../Universal/SearchTable';
import { SettingFilled, EditFilled } from "@ant-design/icons";
import { axiosInstance } from '@config/axiosconfig';
import { REJECTION_DATA_LIST, REJECTION_DATA_LISTV1 } from '../../../config';
import { useSelector } from 'react-redux';
import { AwaitedBadge, DangerBadge, SuccessBadge } from '../../Universal/AntBadges';
import { Link } from 'react-router-dom';
import { Spin } from 'antd';
import AntSpinner from '../../Universal/AntSpinner';
import { toast } from 'react-toastify';
import moment from 'moment';

const alertNotify = () => toast.warn("Reassignment will proceed only after receiving all sample statuses.");

const RejectedSamples = () => {

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [rejectedData, setRejectedData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    {
      title: "S.No.",
      render: (_, record, index) => {
        const { current, pageSize } = record.pagination;
        return <p>{(current - 1) * pageSize + index + 1}</p>;
      },
    },
    {
      title: "Patient Details",
      render: (_, record) => (
        <>
          <p>UID: {record?.patient_details?.patient_uid}</p>
          <p className='font-semibold'>{record?.patient_details?.patient_name}</p>
          <p>{record?.patient_details?.gender} / {record?.patient_details?.age} years</p>
          <p>Registered At : {record.registered_at.lab_name}</p>
        </>
      )
    },
    {
      title: "Assigned Phlebotomist",
      render: (_, record) => (
        <>
          <p>{record.phelobo_details.salutation} {record.phelobo_details.first_name}</p>
          <p>{record.phelobo_details.middle_name} {record.phelobo_details.last_name}</p>
          <span className='gray-text'>({record.phelobo_details.user_type === "MOBILE_PHLEBOTOMIST" ? "Mobile" : "Inhouse"})</span>
        </>
      )
    },
    {
      title: "Test Details",
      render: (_, record) => (
        <div className='flex flex-col gap-1'>
          {record.test_details.map((test, index) => (
            <p className='whitespace-nowrap' key={String(test.test_uid) + String(index)}>{index + 1}. {test.test_name} <span className="gray-text">({test.business_type} {test.business_type === "B2C" ? "" : `| ${test.lab_name}`})</span></p>
          ))}
        </div>
      ),
    },
    {
      title: "Sample Status",
      render: (_, record) => (
        <div className='flex flex-col gap-2'>
          {record.test_details.map((test, index) => (
            <div key={test.test_uid + 'sample_status'}>
              {record?.accession_status?.[test.test_uid] === "AWAITED" && <AwaitedBadge text={"Awaited"} />}
              {record?.accession_status?.[test.test_uid] === "ACCEPTED" && <SuccessBadge text={"Accepted"} />}
              {record?.accession_status?.[test.test_uid] === "REJECTED" && <DangerBadge text={"Rejected"} />}
              {!record?.accession_status?.[test.test_uid] && <AwaitedBadge text={"Not Found"} />}
            </div>
          ))}
        </div>
      )
    },
    {
      title: "Sample Status From Lab tech.",
      render: (_, record) => (
        <div className='flex flex-col gap-2 items-center'>
          {record.test_details.map((test, index) => (
            <div key={test.test_uid + 'lab_tech_sample_status'}>
              {record?.lab_tech_status?.[test.test_uid] === "AWAITED" && <AwaitedBadge text={"Awaited"} />}
              {record?.lab_tech_status?.[test.test_uid] === "ACCEPTED" && <SuccessBadge text={"Accepted"} />}
              {record?.lab_tech_status?.[test.test_uid] === "REJECTED" && <DangerBadge text={"Rejected"} />}
              {!record?.lab_tech_status?.[test.test_uid] && <AwaitedBadge text={"Not Found"} />}
            </div>
          ))}
        </div>
      )
    },
    {
      title: "Reassign Phlebotomist",
      render: (_, record) => {
        if (!record.re_assigned_allowed) {
          return <SettingFilled className='text-lg' onClick={alertNotify} />
        } else {
          return <Link to={"/reassignphlebo"} state={record.report_uid}><SettingFilled className='text-lg' /></Link>
        }
      }
    }
  ];

  const getRejectionData = async () => {
    setIsLoading(true);
    try {
      const { data } = await axiosInstance.get(REJECTION_DATA_LISTV1, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      console.log(data)

      if (data.status) {
        setRejectedData(data.data.map((item, index) => {
          return {
            key: index,
            ...item,
            accession_status: item.accession_status.reduce((acc, obj) => {
              return { ...acc, ...obj };
            }, {}),
            lab_tech_status: item.lab_tech_status.reduce((acc, obj) => {
              return { ...acc, ...obj };
            }, {})
          }
        }))
      }
    } catch (error) {
      console.log(error)
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (authToken) {
      getRejectionData()
    }
  }, [authToken])

  if (isLoading) {
    return <AntSpinner />
  }

  return (
    <SearchTable columns={columns} dataSource={rejectedData} />
  )
}

export default RejectedSamples;