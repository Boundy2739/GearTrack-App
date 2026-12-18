import { dataService } from "./dataService.js";
import { chartsHandler } from "./paths.js";

/**
 * @async
 * Creates the section with the cards that display the inventory stats
 * 
 */
async function renderSummary() {

    const stats = await dataService.getStats();
    const overdueCount = document.querySelectorAll(".loan-card.overdue").length;
    createStatsContent(stats.totalItems, "total-items-count");
    createStatsContent(stats.loaned, "loan-items-count",);
    loanProgressBar(stats);
    createStatsContent(overdueCount, "overdue-items-count");
    chartsHandler.doughnutCharts(stats);

}
/**
 * @async
 * Updates the stats section a loan is submitted or checked in
 */
async function updateMetricsPanel() {
    const stats = await dataService.getStats();
    updateStats("total-items-count", "loan-items-count", 
    stats.totalItems, 
    stats.loaned,"overdue-items-count",
    document.querySelectorAll(".loan-card.overdue").length);
    chartsHandler.doughnutCharts(stats);
    loanProgressBar(stats);

}
/**
 *  Creates the 3 cards for the stats when the page is opened the first time
 * @param {number} stat - This stat will be set as text content of the element
 * @param {string} elementId - It is the id of the element that is rendered in the stats section
 */
function createStatsContent(stat, elementId) {
    const element = document.getElementById(elementId);
    element.textContent = stat;


}
/**
 * Updates the stats counter when loan is submitted or an item is returned
 * Also updates the progress bar that indicates items available and loaned
 */
function updateStats(...args) {
    const progressBar = document.getElementById("loan-progress-bar");
    document.getElementById(args[0]).innerHTML = args[2];
    document.getElementById(args[1]).innerHTML = args[3];
    document.getElementById(args[4]).innerHTML = args[5];
    progressBar.max = args[2];
    progressBar.value = args[3]


}
/**
 * Creates a progress bar that acts as indicator that shows how much of the inventory is loaned and how much is available
 * @param {*} stats - Stats retrieved from local storage, they are used for setting the current value and max of progress bar 
 * The percentage of the invetory usage is also displayed
 */
function loanProgressBar(stats) {
    const progressBar = document.getElementById('loan-progress-bar');
    progressBar.max = stats.totalItems;
    progressBar.value = stats.loaned;
    displayLoanPercentage(progressBar.max, progressBar.value)

}
function displayLoanPercentage(total, part) {
    const percentage = Math.round((part / total) * 100)
    const textNode = document.createTextNode(`${percentage}%`)
    document.getElementById("percentage").textContent = textNode.textContent;

}
export {renderSummary,updateMetricsPanel}