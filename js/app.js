
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import * as modules from './modules/paths.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment, loans and inventory stats.
 * Adds event listeners for search bar, the drop down list and the button that dispalys the doughnut charts
 */

async function start() {
    const searchedItem = document.getElementById("search-bar");
    const selectedFilter = document.getElementById("equipment-filter");


    await modules.searchItems.dropDownMenu();
    await modules.renderLists.renderActiveLoans();
    await modules.inventoryStats.renderSummary();
    const showChartsBtn = document.getElementById("show-charts");
    const hideChartsBtn = document.getElementById("hide-charts");
    const updateList = debounce(modules.renderLists.renderEquipmentList, 500);
    await updateList();
    selectedFilter.addEventListener("change", () => {
        updateList();

    })

    searchedItem.addEventListener("input", () => {
        updateList();
    })
    showChartsBtn.addEventListener("click", () => {modules.chartsHandler.displayCharts(showChartsBtn, hideChartsBtn) });
    hideChartsBtn.addEventListener("click", () => {modules.chartsHandler.hideCharts(showChartsBtn, hideChartsBtn) });



}
function debounce(func, delay) {

    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
             func.apply(this, args);
        }, delay);
    };
}

