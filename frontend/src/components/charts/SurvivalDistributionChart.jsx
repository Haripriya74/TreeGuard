import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const SurvivalDistributionChart = ({ survived = 0, atRisk = 0, dead = 0 }) => {
  const total = survived + atRisk + dead;

  if (total === 0) {
    return (
      <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
        No survival tracking data recorded yet.
      </div>
    );
  }

  const data = {
    labels: ['Survived', 'At Risk', 'Dead'],
    datasets: [
      {
        data: [survived, atRisk, dead],
        backgroundColor: ['#15803d', '#f59e0b', '#64748b'],
        borderColor: ['#ffffff', '#ffffff', '#ffffff'],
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
  };

  return (
    <div style={{ height: '220px', position: 'relative' }}>
      <Pie data={data} options={options} />
    </div>
  );
};

export default SurvivalDistributionChart;