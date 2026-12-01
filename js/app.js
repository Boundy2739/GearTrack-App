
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
    renderSummary();
    const updateList = debounce(renderEquipmentList, 500);
    updateList()
    selectedFilter.addEventListener("change", () => {
        updateList();

    })

    searchedItem.addEventListener("input", () => {
        updateList();
    })




}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */

async function renderSummary() {
    const stats = await dataService.getStats();
    const overdueCount = document.querySelectorAll(".loan-card.overdue").length;
    createStatsContent(stats.totalItems, "total-items-count");
    createStatsContent(stats.loaned, "loan-items-count",);
    loanProgressBar(stats.totalItems, stats.loaned)
    createStatsContent(overdueCount, "overdue-items-count");

}
async function updateMetrics() {
    const stats = await dataService.getStats();
    updateStats("total-items-count", "loan-items-count", stats.totalItems, stats.loaned,);

}

async function renderEquipmentList() {
    const itemName = document.getElementById("search-bar").value.toLocaleLowerCase()
    const selectedFilter = document.getElementById("equipment-filter").value.toLocaleLowerCase()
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
            button.addEventListener("click", () => {
                openBorrowForm(button.id,)

            });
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
        <div class="loan-card"> 
            <h4>${item ? item.name : 'Unknown Equipment'}</h4>
            <p><strong>Borrower:</strong> ${loan.borrowerName} (${loan.borrowerEmail})</p>
            <p><strong>Due Date:</strong> ${loan.dueDate}</p>
            <button class="return-btn" id="${loan.id}">Return</button>
        </div>
        `;

    }).join('');
    loanSanitizer(container, content);
    overdueWarning(document.querySelectorAll(".loan-card"));

    const returnBtns = document.querySelectorAll(".return-btn");
    returnBtns.forEach(button => {
        button.addEventListener("click", () => {
            returnItem(button.id);
        })
    })
}

function openBorrowForm(itemId) {
    removeFormErrorMsg();
    const modalForm = document.getElementById('modal-form');
    modalForm.id = 'modal-form-active';
    const closeFormBtn = document.getElementById('close-popup');
    const submitLoanBtn = document.getElementById('submit-loan-request');
    
    const submitForm = async () => {
        const errorMessage = checkEmptyInputs();
        console.log("click");
        if (!errorMessage) {
            await submitLoanForm(itemId);
            renderActiveLoans()
            renderEquipmentList();
            updateMetrics();
            submitLoanBtn.removeEventListener("click", submitForm);

        }
        else{
            displayFormError(errorMessage);
        }
        
    }
    closeFormBtn.addEventListener("click", () => {
        closeBorrowForm(modalForm);
    })
    submitLoanBtn.addEventListener("click", submitForm)


}
async function submitLoanForm(itemId) {
    await dataService.saveLoan(getLoanFormData(itemId));
    closeBorrowForm(document.getElementById('modal-form-active'));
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
    updateMetrics();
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

function createStatsContent(stat, elementId) {
    const element = document.getElementById(elementId);
    element.textContent = stat;


}
function updateStats(...args) {
    const progressBar = document.getElementById("loan-progress-bar");
    document.getElementById(args[0]).innerHTML = args[2];
    document.getElementById(args[1]).innerHTML = args[3];
    progressBar.max = args[2];
    progressBar.value = args[3]


}
function loanProgressBar(totalItems, loanedItems) {
    const progressBar = document.getElementById('loan-progress-bar');
    progressBar.max = totalItems;
    progressBar.value = loanedItems;
    displayLoanPercentage(totalItems, loanedItems)
}
function displayLoanPercentage(total, part) {
    const percentage = Math.round((part / total) * 100)
    console.log(part)
    const textNode = document.createTextNode(`${percentage}%`)
    document.getElementById("percentage").textContent = textNode.textContent;

}

function overdueWarning() {
    const loanCards = document.querySelectorAll(".loan-card");
    console.log(loanCards)
    const currentDate = new Date();
    console.log(currentDate)
    let loanDate = '';
    loanCards.forEach(loan => {
        loanDate = new Date(loan.children[2].textContent.split(':')[1].trim());
        if (loanDate < currentDate) {
            loan.classList.add("overdue")
        }
    })
}
function checkEmptyInputs() {
    console.log("checking input")
    let error;
    const fname = document.getElementById("fname");
    const lname = document.getElementById("lname");
    const date = document.getElementById("date-input");
    const email = document.getElementById("email-input");
    if (!fname || !fname.value.trim()) {
        error = "Insert your name";
    }
    else if (!lname || !lname.value.trim()) {
        error = "Insert your surname";
    }
    else if (!date || !date.value.trim()) {
        error = "Insert the return date";
    }
    else if (!email || !email.value.trim()) {
        
        error = "Insert your email";
    }
    
    return error;

}
function displayFormError(error){
    removeFormErrorMsg();
    const errorDiv = document.createElement("div");
    errorDiv.id = "form-error-div";
    const errorParagraph = document.createElement("p");
    errorParagraph.classList.add("error-message");
    errorParagraph.textContent = error;
    errorDiv.appendChild(errorParagraph);
    document.querySelector(".form-inputs").parentNode.insertBefore(errorDiv, document.querySelector(".form-inputs"));


}
function removeFormErrorMsg(){
    if(document.getElementById("form-error-div")){
        document.getElementById("form-error-div").remove()
    }
}