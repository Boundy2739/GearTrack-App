
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import {searchItems,renderLists,inventoryStats,chartsHandler} from './modules/paths.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment, loans and inventory stats.
 * Adds event listeners for search bar, the drop down list and the button that dispalys the doughnut charts
 */

async function start() {
    const searchedItem = document.getElementById("search-bar");
    const selectedFilter = document.getElementById("equipment-filter");


    await searchItems.dropDownMenu();
    await renderLists.renderActiveLoans();
    await inventoryStats.renderSummary();
    const showChartsBtn = document.getElementById("show-charts");
    const hideChartsBtn = document.getElementById("hide-charts");
    const updateList = debounce(renderLists.renderEquipmentList, 500);
    updateList();
    selectedFilter.addEventListener("change", () => {
        updateList();

    })

    searchedItem.addEventListener("input", () => {
        updateList();
    })
    showChartsBtn.addEventListener("click", () => {chartsHandler.displayCharts(showChartsBtn, hideChartsBtn)});
    hideChartsBtn.addEventListener("click", () => {chartsHandler.hideCharts(showChartsBtn, hideChartsBtn)});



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

