import { dataService } from "./dataService.js";
import { chartsHandler } from "./paths.js";
async function renderSummary() {

    const stats = await dataService.getStats();
    const overdueCount = document.querySelectorAll(".loan-card.overdue").length;
    console.log(overdueCount);
    createStatsContent(stats.totalItems, "total-items-count");
    createStatsContent(stats.loaned, "loan-items-count",);
    loanProgressBar(stats);
    createStatsContent(overdueCount, "overdue-items-count");
    chartsHandler.doughnutCharts(stats);

}
async function updateMetricsPanel() {
    const stats = await dataService.getStats();
    updateStats("total-items-count", "loan-items-count", stats.totalItems, stats.loaned,);
    chartsHandler.doughnutCharts(stats);
    loanProgressBar(stats);

}
function createStatsContent(stat, elementId) {
    const element = document.getElementById(elementId);
    element.textContent = stat;


}
/**
 * Updates the invetory statistics when a change happens
 * Also updates the progress bar that displays the number of items available and loaned
 */
function updateStats(...args) {
    const progressBar = document.getElementById("loan-progress-bar");
    document.getElementById(args[0]).innerHTML = args[2];
    document.getElementById(args[1]).innerHTML = args[3];
    progressBar.max = args[2];
    progressBar.value = args[3]


}
/**
 * Sets values for the progress bar displayed in the currently loaned items card
 * The current value represents the number of loans active, the max represents the total count of items in the inventory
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