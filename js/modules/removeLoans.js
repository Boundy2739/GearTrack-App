import { dataService } from "./dataService.js";
import { renderLists,inventoryStats  } from "./paths.js"; 
/**
 * This function calls deleteLoan from dataService and it passes the array of loan Ids as argument
 * After the operation the page sections are rendered
 * @param {string[]} loanIds - Array of loan IDs.
 * 
 */
async function returnItem(loanIds) {
    await dataService.deleteLoan(loanIds);
    await renderLists.renderActiveLoans();
    await renderLists.renderEquipmentList();
    await inventoryStats.updateMetricsPanel();
}
export{returnItem};