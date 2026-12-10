
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';
import Chart from 'chart.js/auto';
import { doughnut } from './doughnutChart.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    const searchedItem = document.getElementById("search-bar");
    const selectedFilter = document.getElementById("equipment-filter");
    
    
    dropDownMenu();
    renderActiveLoans();
    renderSummary();
    const showChartsBtn = document.getElementById("show-charts");
    const hideChartsBtn = document.getElementById("hide-charts");
    const updateList = debounce(renderEquipmentList, 500);
    updateList()
    selectedFilter.addEventListener("change", () => {
        updateList();

    })

    searchedItem.addEventListener("input", () => {
        updateList();
    })
    showChartsBtn.addEventListener("click",() => {displayCharts(showChartsBtn,hideChartsBtn)});
    hideChartsBtn.addEventListener("click",() => {hideCharts(showChartsBtn,hideChartsBtn)});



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
    loanProgressBar(stats);
    createStatsContent(overdueCount, "overdue-items-count");
    doughnutCharts(stats);

}
async function updateMetrics() {
    const stats = await dataService.getStats();
    updateStats("total-items-count", "loan-items-count", stats.totalItems, stats.loaned,);
    doughnutCharts(stats);

}

async function renderEquipmentList() {
    const itemName = document.getElementById("search-bar").value.toLocaleLowerCase()
    const selectedFilter = document.getElementById("equipment-filter").value.toLocaleLowerCase()
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();
    
    let filteredItems = findItem(selectedFilter,itemName,items);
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
    container.innerHTML = ``;
    const loans = await dataService.getLoans();
    const equipment = await dataService.getEquipment();

    if (loans.length === 0) {
        container.innerHTML = '<p>No active loans.</p>';
        return;
    }

    const content = loans.map(loan => {
        const item = equipment.find(e => e.id === loan.equipmentId);
        container.append(sanitisedBorrowerCard(item, loan));

    }).join('');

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
        if (!errorMessage) {
            await submitLoanForm(itemId);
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
function loanProgressBar(stats) {
    const progressBar = document.getElementById('loan-progress-bar');
    progressBar.max = stats.totalItems;
    progressBar.value = stats.loaned;
    displayLoanPercentage(progressBar.max,progressBar.value)
    
}
function doughnutCharts(stats) {
    
    const chartsIds = ["accessories-chart",
    "cameras-chart",
    "laptops-chart"];
    
    destroyCharts(chartsIds);

    const 
    accessories = doughnut.accessoriesConfig.data.datasets[0],
    cameras = doughnut.camerasConfig.data.datasets[0],
    laptops = doughnut.laptopsConfig.data.datasets[0];
    
    const chartsConfigs = [doughnut.accessoriesConfig,doughnut.camerasConfig,doughnut.laptopsConfig]

    accessories.data = [stats.loanedAccessories,stats.availableAccessories]
    cameras.data = [stats.loanedCameras,stats.availableCameras]
    laptops.data = [stats.loanedLaptops,stats.availableLaptops]
    let i = 0;
    chartsIds.forEach(id => {
        const canvas = document.getElementById(id).getContext('2d');
        new Chart(canvas,chartsConfigs[i]);
        i++;
    })

    
}
function destroyCharts(chartsIds){
    
    chartsIds.forEach(id => {
        const chart = Chart.getChart(id);
        console.log(id)
        console.log(chart)
        if(chart){
            chart.destroy();
        }
        
    })
    
}


function displayLoanPercentage(total, part) {
    const percentage = Math.round((part / total) * 100)
    console.log(part)
    const textNode = document.createTextNode(`${percentage}%`)
    document.getElementById("percentage").textContent = textNode.textContent;

}

function overdueWarning() {
    const loanCards = document.querySelectorAll(".loan-card");
    const currentDate = new Date();

    let loanDate = '';
    loanCards.forEach(loan => {
        console.log(loan.children[2].textContent);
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
function displayFormError(error) {
    removeFormErrorMsg();
    const errorDiv = document.createElement("div");
    errorDiv.id = "form-error-div";
    const errorParagraph = document.createElement("p");
    errorParagraph.classList.add("error-message");
    errorParagraph.textContent = error;
    errorDiv.appendChild(errorParagraph);
    document.querySelector(".form-inputs").parentNode.insertBefore(errorDiv, document.querySelector(".form-inputs"));


}
function removeFormErrorMsg() {
    if (document.getElementById("form-error-div")) {
        document.getElementById("form-error-div").remove()
    }
}
function sanitisedBorrowerCard(item, loan) {

    const card = document.createElement("div");
    card.className = "loan-card";
    const loanHeading = document.createElement("h4");

    const returnBtn = document.createElement("button");
    returnBtn.className = "return-btn";
    returnBtn.id = loan.id;
    returnBtn.textContent = "Return";

    const p1 = document.createElement("p");
    const strong1 = document.createElement("strong");
    strong1.textContent = "Borrower :"
    p1.append(strong1);
    p1.textContent += `${loan.borrowerName} (${loan.borrowerEmail})`;

    const p2 = document.createElement("p");
    const strong2 = document.createElement("strong");
    strong2.textContent = "Due date :"
    p2.append(strong2);
    p2.textContent += loan.dueDate;


    loanHeading.textContent = item ? item.name : 'Unknown Equipment';


    card.appendChild(loanHeading);
    card.appendChild(p1);
    card.appendChild(p2);
    card.appendChild(returnBtn);
    return card;

}
function findItem(selectedCategory,itemName,items){
    let results;
    if (selectedCategory) {
        results = items.filter(item => item.category.toLocaleLowerCase() == selectedCategory && item.name.toLocaleLowerCase().includes(itemName));
        

    }
    else {
        results = items.filter(item => item.name.toLocaleLowerCase().includes(itemName) || item.id.toLocaleLowerCase().includes(itemName));

    }
    return results;
}
function displayCharts(showBtn,hideBtn){
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => {chart.style.display = "flex"});
    hideBtn.style.display = "flex";
    showBtn.style.display = "none";
}
function hideCharts(showBtn,hideBtn){
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => {chart.style.display = "none"});
    hideBtn.style.display = "none";
    showBtn.style.display = "flex";
}