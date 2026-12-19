import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const HealthDistributionChart = ({ healthy = 0, stressed = 0, unhealthy = 0, dead = 0, unknown = 0 }) => {
  const total = healthy + stressed + unhealthy + dead + unknown;

  if (total === 0) {
    return (
      <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
        No health assessment data recorded yet.
      </div>
    );
  }

  const data = {
    labels: ['Healthy', 'Stressed', 'Unhealthy', 'Dead', 'Unknown'],
    datasets: [
      {
        data: [healthy, stressed, unhealthy, dead, unknown],
        backgroundColor: ['#22c55e', '#f97316', '#ef4444', '#475569', '#94a3b8'],
        borderColor: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'],
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: "'Plus Jakarta Sans', sans-serif", weight: '600' },
          boxWidth: 14,
        },
      },
    },
    cutout: '65%',
  };

  return (
    <div style={{ height: '220px', position: 'relative' }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default HealthDistributionChart;