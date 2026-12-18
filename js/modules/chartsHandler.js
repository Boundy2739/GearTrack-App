import Chart from 'chart.js/auto';
import { doughnut } from './doughnutChart.js';

/**
 * Displays the charts, checks how many charts are present on the document and changes their display style based on the screen size of the device
 * @param {*} showBtn - Button that displays the charts when clicked
 * @param {*} hideBtn - Button that hides the charts when clicked
 */
function displayCharts(showBtn, hideBtn) {
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => {
        chart.style.display = window.matchMedia("(max-width: 600px)").matches ? "grid" : "flex";
    }
    );
    hideBtn.style.display = "flex";
    showBtn.style.display = "none";
}
/**
 * Hides charts
 */
function hideCharts(showBtn, hideBtn) {
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => { chart.style.display = "none" });
    hideBtn.style.display = "none";
    showBtn.style.display = "flex";
}
/**
 * This function creates the doughnut charts for each item category
 * @param {Object} stats - Contains stats retrieved from the local storage
 */
function doughnutCharts(stats) {
    /*These are the ids of the canvas elements for the charts */
    const chartsIds = ["accessories-chart",
        "cameras-chart",
        "laptops-chart"];
    /*Removes any chart present from the canvas */
    destroyCharts(chartsIds);

    /*Datasets for the charts */
    const
        accessories = doughnut.accessoriesConfig.data.datasets[0],
        cameras = doughnut.camerasConfig.data.datasets[0],
        laptops = doughnut.laptopsConfig.data.datasets[0];

    /*Stores the configuration of each chart in an array */
    const chartsConfigs = [doughnut.accessoriesConfig, doughnut.camerasConfig, doughnut.laptopsConfig]

    /*This gives data to each dataset */
    accessories.data = [stats.loanedAccessories, stats.availableAccessories]
    cameras.data = [stats.loanedCameras, stats.availableCameras]
    laptops.data = [stats.loanedLaptops, stats.availableLaptops]
    let i = 0;
    chartsIds.forEach(id => {
        /*Creates a new chart for each element id given */
        const canvas = document.getElementById(id).getContext('2d');
        new Chart(canvas, chartsConfigs[i]);
        i++;
    })


}
/**
 * Checks if there are active charts
 * Destroys acitve charts before creating new ones when there is a change to the inventory
 */
function destroyCharts(chartsIds) {

    chartsIds.forEach(id => {
        const chart = Chart.getChart(id);
        if (chart) {
            chart.destroy();
        }

    })

}

export {displayCharts,hideCharts,doughnutCharts,destroyCharts}