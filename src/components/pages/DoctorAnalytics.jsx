import React, { useState } from 'react'
import BarChart from '../Universal/BarChart';
import LineChart from '../Universal/LineChart';

const DoctorAnalytics = () => {
  const [graphData, setGraphData] = useState({
    labels: ["Doctor 1", "Doctor 2", "Doctor 3", "Doctor 4", "Doctor 5"],
    datasets: [{
      label: 'Doctor Analytics',
      data: ["5", "15", "7", "10", "9"],
      backgroundColor: (context) => {
        const gradient = context.chart.ctx.createLinearGradient(0, 0, 0, 200);
        gradient.addColorStop(0, '#D7F6FF');
        gradient.addColorStop(1, '#D7F6FF');
        return gradient;
      },
      borderRadius: 14
    }]
  });

  const [lineChartData, setLineChartData] = useState({
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [{
      label: 'Doctor Analytics',
      label: 'My First Dataset',
      data: [65, 59, 80, 81, 56, 55, 40],
      fill: false,
      borderColor: '#15C2D5',
      tension: 0.1
    }]
  })

  return (
    <div className='pt-8 px-8 pb-4 bg-white'>
      <p className="title mb-8">Doctor Analytics</p>
      <div className="flex gap-4">
        <div className='w-1/2'>
          <BarChart graphData={graphData} />
        </div>
        <div className='w-1/2'>
        <LineChart graphData={lineChartData} />
        </div>
      </div>
    </div>
  )
}

export default DoctorAnalytics