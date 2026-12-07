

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
    },
    {
        label: 'Cameras',
        data: [],
        backgroundColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)'
        ],
        hoverOffset: 4
    },
    {
        label: 'Laptops',
        data: [],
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


export const doughnut = {
    actions: [],
    config: config,
};

