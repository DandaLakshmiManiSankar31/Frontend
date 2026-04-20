import React, { useEffect, useState } from "react";
import styled from "styled-components";
import BarChart from "../Universal/BarChart";
import PatientList from "../UI/dashboard/PatientList";
import ReportOverview from "../UI/dashboard/ReportOverview";
import { Link } from "react-router-dom";
import { axiosInstance } from '@config/axiosconfig';
import { GET_LAB_PATIENTS, GET_LAB_REPORTS, PATIENT_COUNT_GRAPH } from '../../config';
import { useSelector } from 'react-redux';
import { useQuery } from "@tanstack/react-query";
import { Spin } from "antd";
import { StatsData } from "../../data/stats";
import Stats from "../UI/dashboard/Stats";

const Select = styled.select`
  border-radius: 8.384px;
  border: 0.524px solid #adadad;
`;

const Button = styled.button`
  padding: 10.48px;
  border-radius: 8.384px;
  border: 0.524px solid #adadad;
`;

const Home = () => {

  const authToken = localStorage?.getItem("token")?.replace(/^"|"$/g, "");
  const [graphData, setGraphData] = useState({
    labels: [],
    datasets: [{
      label: 'Patients',
      data: [],
      backgroundColor: (context) => {
        const gradient = context.chart.ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, '#D7F6FF');
        gradient.addColorStop(1, '#D7F6FF');
        return gradient;
      },
      borderRadius: 14
    }]
  });

  const getPatients = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_PATIENTS, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })
      if (data.status) {
        return data.data
      } else {
        console.log(data)
        return null;
      }
    } catch (error) {
      console.log(error)
    }
  }

  const getLabReports = async () => {
    try {
      const { data } = await axiosInstance.get(GET_LAB_REPORTS, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });
      if (data.status) {
        return data.data;
      } else {
        console.log(data);
        return null;
      }
    } catch (error) {
      console.log(error);
    }
  };

  const patientCount = async () => {
    try {
      const { data } = await axiosInstance.get(PATIENT_COUNT_GRAPH, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })

      if (data.status) {

        const labels = Object.keys(data.data);
        const values = Object.values(data.data);

        setGraphData({

          labels: labels.map(date => {
            const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
            return dayOfWeek;
          }),
          datasets: [{
            label: 'Patients',
            data: values,
            backgroundColor: (context) => {
              const gradient = context.chart.ctx.createLinearGradient(0, 0, 0, 200);
              gradient.addColorStop(0, '#D7F6FF');
              gradient.addColorStop(1, '#D7F6FF');
              return gradient;
            },
            borderRadius: 14,
          }]
        });

        return data.data;
      }
      else {
        console.log(data)
        return data.data;
      }
    } catch (error) {
      console.log(error)
    }
  };

  const { data, isLoading } = useQuery({
    queryFn: patientCount,
    queryKey: ['patientGraph'],
    enabled: !!authToken
  });

  const { data: patients, isLoading: patientsLoading } = useQuery({
    queryFn: getPatients,
    queryKey: ["patientslist"],
    enabled: !!authToken,
  });

  const { data: reports, isLoading: reportsLoading } = useQuery({
    queryFn: getLabReports,
    queryKey: ["labReports"],
    enabled: !!authToken,
  });

  return (
    <div className="px-8 bg-white">
      <div className="grid md:grid-cols-5 md:grid-rows-1 grid-rows-6 gap-6 py-8">
        {!reportsLoading && reports && Object?.keys(reports)?.map((key, index) => {
          return (
            <Stats
              key={index}
              image={StatsData[index]?.image}
              title={StatsData[index]?.title}
              total={reports[key]}
              desc={StatsData[index]?.desc}
            // diff={StatsData[index].diff}
            // change={StatsData[index].change}
            />
          )
        })}
      </div>
      {/* <Select name="filter" id="filter" className="focus:outline-none">
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="week">This Week</option>
        </Select> */}

      <div className="grid md:grid-cols-2 gap-4 pt-4">
        <div className="p-8 border border-gray-custom">
          <p className="title mb-8">Patient Overview</p>
          {isLoading ? <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin> : <BarChart data={data} graphData={graphData} />}
        </div>

        <div className="px-8 pt-2 border border-gray-custom lg:max-h-[375px] overflow-auto">
          <div className="flex justify-between items-center mb-4">
            <p className="title">Latest Patient</p>
            <Link to="/registeredpatient"><Button>View All</Button></Link>
          </div>

          <div className="flex flex-col gap-3">
            {patientsLoading && <Spin className='bg-white pt-32' tip="Loading" size="large">Loading...</Spin>}
            {!patients && <p className="text-center mt-20 gray-text">No patients found!</p>}

            {patients?.length !== 0 && patients?.map((data, index) => {
              if (index < 5) {
                return <PatientList key={data?.id} patientData={data} />
              }
            })}
          </div>
        </div>
      </div>

      <ReportOverview />
    </div>
  );
};

export default Home;
