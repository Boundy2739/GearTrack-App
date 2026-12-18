const data = {
    labels: [
        
        'Loaned',
        'Available'
        
    ],
    datasets: [{
        label: '',
        data: [],
        backgroundColor: [
            'rgb(255, 99, 132)' ,/*red*/
            'rgb(75, 192, 120)'/*green*/
            
        ],
        hoverOffset: 4
    }]
};
const config = {
    type: 'doughnut',
    data: data,
    options: {
        responsive: true,
        plugins: {
          legend: {
            display:false,
          },
          title: {
            display: true,
            text: 'Chart.js Doughnut Chart'
          }
        }
      },
    
    
};

// Created separate configuration for each item category
const accessoriesConfig = structuredClone(config);
const laptopsConfig = structuredClone(config);
const camerasConfig = structuredClone(config);

camerasConfig.options.plugins.title.text = "Cameras";
laptopsConfig.options.plugins.title.text = "Laptops";
accessoriesConfig.options.plugins.title.text = "Accessories";

camerasConfig.data.datasets[0].label = "Cameras";
laptopsConfig.data.datasets[0].label = "Laptops";
accessoriesConfig.data.datasets[0].label = "Accessories";



export const doughnut = {
    actions: [],
    camerasConfig,
    laptopsConfig,
    accessoriesConfig
};

