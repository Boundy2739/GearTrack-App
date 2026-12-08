

const data = {
    labels: [
        
        'Loaned',
        'Available'
        
    ],
    datasets: [{
        label: 'Accessories',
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
    
};


const accessoriesConfig = structuredClone(config);
const laptopsConfig = structuredClone(config);
const camerasConfig = structuredClone(config);



export const doughnut = {
    actions: [],
    camerasConfig,
    laptopsConfig,
    accessoriesConfig
};

