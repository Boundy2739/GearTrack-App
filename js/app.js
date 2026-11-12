
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    console.log(document.getElementById("total-items").id)
    const searchedItem = document.getElementById("search-bar");
    const selectedFilter = document.getElementById("equipment-filter");
    dropDownMenu();
    /*renderEquipmentList(searchedItem.value,selectedFilter.value);*/
    renderActiveLoans();
    renderMetrics();
    const updateList = debounce(renderEquipmentList, 500);
    updateList(searchedItem.value.toLocaleLowerCase(), selectedFilter.value)
    selectedFilter.addEventListener("change", () => {
        updateList(searchedItem.value.toLocaleLowerCase(), selectedFilter.value);

    })

    searchedItem.addEventListener("input", () => {
        updateList(searchedItem.value.toLocaleLowerCase(), selectedFilter.value);
    })




}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */

async function renderMetrics() {
    const stats = await dataService.getStats();
    createStatsContent(stats.totalItems,"total-items");
    createStatsContent(stats.loaned,"loaned-items",loanProgressBar);

}
async function renderEquipmentList(itemName, selectedFilter) {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();
    let filteredItems = [];

    if (selectedFilter) {
        filteredItems = items.filter(item => item.category == selectedFilter && item.name.toLocaleLowerCase().includes(itemName));

    }
    else {
        filteredItems = items.filter(item => item.name.toLocaleLowerCase().includes(itemName));

    }

    if (filteredItems.length == 0) {
        container.innerHTML = `<p class="no-items">Couldn't find any results for <strong>"${itemName}"</strong></p>`;
    }
    else {
        container.innerHTML = filteredItems.map(item => `
    <li class="equipment-card status-${item.status}">
        <h3>${item.name}</h3>
        <span class="badge">${item.category}</span>
        <p>Status: <strong>${item.status}</strong></p>
        ${item.status === 'available' ? `<button class="borrow-btn" id="${item.id}">Checkout</button>` : ''}
        
        
    </li>`,).join('');
        const borrowBtns = document.querySelectorAll('.borrow-btn');

        borrowBtns.forEach(button => {
            button.addEventListener("click", () => { openBorrowForm(button.id) });
        });
    }
}

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();

    if (loans.length === 0) {
        container.innerHTML = '<p>No active loans.</p>';
        return;
    }

    const content = loans.map(loan => {
        const item = equipment.find(e => e.id === loan.equipmentId);
        return `
        <div class="loan-card" >
            <h4>${item ? item.name : 'Unknown Equipment'}</h4>
            <p><strong>Borrower:</strong> ${loan.borrowerName} (${loan.borrowerEmail})</p>
            <p><strong>Due Date:</strong> ${loan.dueDate}</p>
            <button class="return-btn" id="${loan.id}">Return</button>
        </div>
        `;

    }).join('');
    loanSanitizer(container, content);
    const returnBtns = document.querySelectorAll(".return-btn");
    returnBtns.forEach(button => {
        button.addEventListener("click", () => {
            returnItem(button.id);
        })
    })
}

function openBorrowForm(itemId) {

    const modalForm = document.getElementById('modal-form');
    modalForm.id = 'modal-form-active';
    const closeFormBtn = document.getElementById('close-popup');
    const submitLoanBtn = document.getElementById('submit-loan-request');
    const submitForm = async () => {
        submitLoanForm(itemId);
        submitLoanBtn.removeEventListener("click", submitForm);
    }
    closeFormBtn.addEventListener("click", () => {
        closeBorrowForm(modalForm);
    })
    submitLoanBtn.addEventListener("click", submitForm)


}
async function submitLoanForm(itemId) {
    await dataService.saveLoan(getLoanFormData(itemId));
    closeBorrowForm(document.getElementById('modal-form-active'));
    renderActiveLoans();
    renderEquipmentList();
}
function closeBorrowForm(form) {
    document.getElementById("borrow-popup-form").reset()
    form.id = 'modal-form';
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

async function dropDownMenu() {
    const items = await dataService.getEquipment();
    let categories = new Set();
    items.forEach(item => categories.add(item.category))
    categories = Array.from(categories);

    const dropDownList = document.getElementById("equipment-filter");
    dropDownList.innerHTML += categories.map(category => `<option value="${category}">${category}</option>`).join('');
}
function loanSanitizer(container, content) {
    const sanitizer = new Sanitizer({
        removeElements: ["script", "img"]
    });

    container.setHTML(content, { sanitizer });

}
async function returnItem(loanId) {
    await dataService.deleteLoan(loanId);
    renderActiveLoans();
    renderEquipmentList();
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

function createStatsContent(stat,elementId,progressFunc) {
    const container = document.getElementById(elementId);
    const newP = document.createElement("p");
    const newText = document.createTextNode(stat);
    newP.appendChild(newText);
    container.appendChild(newP);
    if(progressFunc){
        container.appendChild(progressFunc())
    }
}
function loanProgressBar(){
    const progressBar = document.createElement("progress");
    progressBar.max = 5;
    progressBar.value = 1;
    return progressBar
}