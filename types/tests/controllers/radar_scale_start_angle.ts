import { Chart } from '../../index.esm';

// The radial scale accepts a `startAngle` option so radar charts can be rotated.
const chart = new Chart('id', {
  type: 'radar',
  data: {
    labels: ['A', 'B', 'C', 'D', 'E'],
    datasets: [{
      data: [1, 2, 3, 4, 5],
    }]
  },
  options: {
    scales: {
      r: {
        startAngle: 220,
      }
    }
  }
});
