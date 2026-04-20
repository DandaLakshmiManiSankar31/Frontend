import React, { useEffect, useRef, useState } from "react";
import Chart from "chart.js/auto";

const BarChart = ({ graphData }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    const ctx = chartRef.current.getContext("2d", { willReadFrequently: true });

    const maxValue = Math.max(...graphData.datasets[0].data);

    const createGradients = (ctx, data) => {
      return data.map((value) => {
        const intensityFactor = value / maxValue || 0;

        const gradient = ctx.createLinearGradient(0, 0, 0, 400);

        const topOpacity = 0.4 + intensityFactor * 0.8;

        gradient.addColorStop(0.3, `rgba(108, 224, 255, ${topOpacity})`);
        gradient.addColorStop(0.8, "rgba(255, 255, 255, 0.3)");

        return gradient;
      });
    };

    const backgroundColors = createGradients(ctx, graphData.datasets[0].data);

    const gradientData = {
      ...graphData,
      datasets: graphData?.datasets?.map((dataset) => ({
        ...dataset,
        backgroundColor: backgroundColors,

        borderColor: "#6ce0ff",
        borderWidth: 0,
      })),
    };

    const config = {
      type: "bar",
      data: gradientData,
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
            ticks: {
              callback: function (value) {
                return Number.isInteger(value) ? value : null;
              },
            },
          },
        },
        plugins: {
          legend: {
            display: false,
          },
        },
      },
    };

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(chartRef.current, config);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [graphData]);

  return (
    <div>
      <canvas ref={chartRef} width="400" height="200"></canvas>
    </div>
  );
};

export default BarChart;
