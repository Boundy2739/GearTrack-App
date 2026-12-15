async function returnItem(loanIds) {
    await dataService.deleteLoan(loanIds);
    renderActiveLoans();
    renderEquipmentList();
    updateMetrics();
}