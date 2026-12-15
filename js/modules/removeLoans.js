import { dataService } from "./dataService.js";
import { renderLists } from "./paths.js"; 
import {inventoryStats } from "./paths.js";
async function returnItem(loanIds) {
    await dataService.deleteLoan(loanIds);
    renderLists.renderActiveLoans();
    renderLists.renderEquipmentList();
    inventoryStats.updateMetricsPanel();
}
export{returnItem};