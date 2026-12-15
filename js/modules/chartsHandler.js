import Chart from 'chart.js/auto';
import { doughnut } from './doughnutChart.js';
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
function doughnutCharts(stats) {

    const chartsIds = ["accessories-chart",
        "cameras-chart",
        "laptops-chart"];

    destroyCharts(chartsIds);

    const
        accessories = doughnut.accessoriesConfig.data.datasets[0],
        cameras = doughnut.camerasConfig.data.datasets[0],
        laptops = doughnut.laptopsConfig.data.datasets[0];

    const chartsConfigs = [doughnut.accessoriesConfig, doughnut.camerasConfig, doughnut.laptopsConfig]

    accessories.data = [stats.loanedAccessories, stats.availableAccessories]
    cameras.data = [stats.loanedCameras, stats.availableCameras]
    laptops.data = [stats.loanedLaptops, stats.availableLaptops]
    let i = 0;
    chartsIds.forEach(id => {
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