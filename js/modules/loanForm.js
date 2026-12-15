function openBorrowForm(itemId) {
    /*This clears any error message caused by the user trying to submit the form with input field or incorrect data*/
    removeFormErrorMsg();
    const modalForm = document.getElementById('modal-form');
    modalForm.id = 'modal-form-active';
    const closeFormBtn = document.getElementById('close-popup');
    const submitLoanBtn = document.getElementById('submit-loan-request');

    const submitForm = async () => {
        const errorMessage = validateFormInputs();
        if (!errorMessage) {
            await dataService.saveLoan(getLoanFormData(itemId));
            closeBorrowForm(document.getElementById('modal-form-active'));
            renderActiveLoans()
            renderEquipmentList();
            updateMetrics();
            submitLoanBtn.removeEventListener("click", submitForm);

        }
        else {
            displayFormError(errorMessage);
        }

    }
    closeFormBtn.addEventListener("click", () => {
        closeBorrowForm(modalForm);
    })
    submitLoanBtn.addEventListener("click", submitForm)


}
function closeBorrowForm(form) {
    document.getElementById("loan-popup-form").reset()
    form.id = 'modal-form';
    removeFormErrorMsg();
}
function getLoanFormData(itemId) {
    const formData =
    {
        equipmentId: itemId,
        borrowerName: document.getElementById('fname').value + document.getElementById('lname').value,
        borrowerEmail: document.getElementById('email-input').value,
        dueDate: document.getElementById('date-input').value,

    }
    return formData
}