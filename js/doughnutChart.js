
import Chart from 'chart.js/auto';
const data = {
    labels: [
      'Loaned',
      'Available',
    ],
    datasets: [{
      label: 'Something',
      data: [300,100],
      backgroundColor: [
        'rgb(255, 99, 132)',
        'rgb(54, 162, 235)'
      ],
      hoverOffset: 4
    }]
  };

const config = {
    type: 'doughnut',
    data: data,
  };
  

const doughnut = {
    actions: [],
    config: config,
  };

const ctx =document.getElementById("myChart").getContext('2d');
const chart = new Chart(ctx,config)
  
export default chart;