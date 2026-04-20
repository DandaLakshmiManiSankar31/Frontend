import Chart from 'chart.js/auto';
import React, { useEffect, useRef } from 'react'

const LineChart = ({ graphData }) => {
    const chartRef = useRef(null);

    useEffect(() => {
        // Chart configuration
        const config = {
            type: 'line',
            data: graphData,
            options: {
                scales: {
                    x: {
                        grid: {
                            display: false,
                        },

                    },
                    y: {
                        display: true,
                        beginAtZero: true,
                        grid: {
                            display: false,
                        },
                    },
                },
                plugins: {
                    legend: {
                        display: false, // Hide the legend
                    },
                },
            },
        };

        // Create a new bar chart using the chartRef
        const myBarChart = new Chart(chartRef.current, config);

        // Cleanup the chart on component unmount
        return () => {
            myBarChart.destroy();
        };
    }, [graphData]);

    return (
        <div>
            <canvas ref={chartRef} width="400" height="200"></canvas>
        </div>
    )
}

export default LineChart