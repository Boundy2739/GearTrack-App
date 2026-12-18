import {inputValidation,inventoryStats,dataService,renderLists} from './paths.js';


/**
 * 
 * @param {string} itemId -  The ID of the equipment associated with the clicked checkout button.
 * @param {HTMLElement} modalForm - It is the popup form that appears when a checkout button is clicked
 * 
 */
function openBorrowForm(itemId) {
    /*This clears any error message caused by the user trying to submit the form with input field or incorrect data*/
    inputValidation.removeFormErrorMsg();
    const modalForm = document.getElementById('modal-form');
    modalForm.id = 'modal-form-active';
    const closeFormBtn = document.getElementById('close-popup');
    const submitLoanBtn = document.getElementById('submit-loan-request');

    const submitForm = async () => {
        const errorMessage = inputValidation.validateFormInputs();
        if (!errorMessage) {
            await dataService.saveLoan(getLoanFormData(itemId));
            closeBorrowForm(document.getElementById('modal-form-active'));
            renderLists.renderActiveLoans()
            renderLists.renderEquipmentList();
            inventoryStats.updateMetricsPanel();
            submitLoanBtn.removeEventListener("click", submitForm);

        }
        else {
            inputValidation.displayFormError(errorMessage);
        }

    }
    closeFormBtn.addEventListener("click", () => {
        closeBorrowForm(modalForm);
    })
    submitLoanBtn.addEventListener("click", submitForm)


}
/**
 * Closes the popup form when button is clicked
 */
function closeBorrowForm(form) {
    document.getElementById("loan-popup-form").reset()
    form.id = 'modal-form';
    inputValidation.removeFormErrorMsg();
}
/**
 * @typedef {Object} formData
 * @property {string} equipmentId - Equipment ID.
 * @property {string} borrowerName - Borrower's full name.
 * @property {string} borrowerEmail - Borrower's email address.
 * @property {string} dueDate - Requested return date.
 */
function getLoanFormData(itemId) {
    const formData =
    {
        equipmentId: itemId,
        borrowerName: document.getElementById('fname').value + " " + document.getElementById('lname').value,
        borrowerEmail: document.getElementById('email-input').value,
        dueDate: document.getElementById('date-input').value,

    }
    return formData
}
export {openBorrowForm};