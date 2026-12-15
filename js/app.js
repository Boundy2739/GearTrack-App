
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';
import Chart from 'chart.js/auto';
import { doughnut } from './doughnutChart.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment, loans and inventory stats.
 * Adds event listeners for search bar, the drop down list and the button that dispalys the doughnut charts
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
    showChartsBtn.addEventListener("click", () => { displayCharts(showChartsBtn, hideChartsBtn) });
    hideChartsBtn.addEventListener("click", () => { hideCharts(showChartsBtn, hideChartsBtn) });



}

/**
 * This renders a panel with 3 cards which show, total items, number of loaned items and overdue loans
 * The stats are retrieved from the local storage
 * Then it renders a doughnut chart for each category of item, and displays the number of loaned and available items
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
    loanProgressBar(stats);

}
/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const itemName = document.getElementById("search-bar").value.toLocaleLowerCase()
    const selectedFilter = document.getElementById("equipment-filter").value.toLocaleLowerCase()
    const container = document.getElementById('equipment-list');
    container.innerHTML = ``;
    const items = await dataService.getEquipment();

    let filteredItems = findItem(selectedFilter, itemName, items);
    if (filteredItems.length == 0) {
        container.innerHTML = `<p class="no-items">Couldn't find any results for <strong>"${itemName}"</strong></p>`;

    }
    else {
        
        filteredItems.map(item => container.append(sanitisedEquipmentCard(item)));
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

    loans.map(loan => {
        const item = equipment.find(e => e.id === loan.equipmentId);
        container.append(sanitisedBorrowerCard(item, loan));

    }).join('');

    overdueWarning(document.querySelectorAll(".loan-card"));
    const returnBtn = document.getElementById("return-btn");
    let i = 0;
    let j = 0;
    const selectedLoans = [];
    returnBtn.addEventListener("click", ()=>{
        const loanCheckboxes = document.querySelectorAll(".loan-checkbox");
        loanCheckboxes.forEach(checkBox => {
            if(checkBox.checked){
                
                selectedLoans.push(checkBox.id);
            }
            console.log(selectedLoans);
            
        })
        if (selectedLoans.length > 0){
            returnItem(selectedLoans);
        }

    })
    
    
    
    const loanCheckboxes = document.querySelectorAll(".loan-checkbox");
    /*loanCheckboxes.forEach(button => {
        button.addEventListener("click", () => {
            returnItem(button.id);
        })
    })*/
}

/**
 * This opens a form when a checkout button is clicked
 * When the form is submitted, the data is then sent to the dataService
 * While the form is open, a modal background will be also active
 */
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
async function submitLoanForm(itemId) {
    await dataService.saveLoan(getLoanFormData(itemId));
    closeBorrowForm(document.getElementById('modal-form-active'));
}
/**
 * This closes the form, resets all the input field and remove the modal background
 */
function closeBorrowForm(form) {
    document.getElementById("loan-popup-form").reset()
    form.id = 'modal-form';
    removeFormErrorMsg();
}
/**
 * This retrieves the user data from the form, save it in a object and then return it
 */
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
/**
 * This create a drop down list with the items categories as options
 * The options are created dynamically by storing the name of the categories in a Set
 * The Set is converted into an array
 * For each value in the array an option element is created and added to the drop down list
 */
async function dropDownMenu() {
    const items = await dataService.getEquipment();
    let categories = new Set();
    items.forEach(item => categories.add(item.category))
    categories = Array.from(categories);

    const dropDownList = document.getElementById("equipment-filter");
    dropDownList.innerHTML += categories.map(category => `<option value="${category}">${category}</option>`).join('');
}
/**
 * This removes a loan from the system by calling dataService.deleteLoan()
 * After the operation the content of the page is updated
 */
async function returnItem(loanIds) {
    await dataService.deleteLoan(loanIds);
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
/**
 * 
 */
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
/**
 * Creates doughnut charts for each category, the data rendered will be based on the stats retrived from dataService
 * The charts will be destoyed and recreated every time a change happens to the inventory
 */
function doughnutCharts(stats) {

    const chartsIds = ["accessories-chart",
        "cameras-chart",
        "laptops-chart"];

    destroyCharts(chartsIds);

    const
        accessories = doughnut.accessoriesConfig.data.datasets[0],
        cameras = doughnut.camerasConfig.data.datasets[0],
        laptops = doughnut.laptopsConfig.data.datasets[0];

    const chartsConfigs = [doughnut.accessoriesConfig, doughnut.camerasConfig, doughnut.laptopsConfig]

    accessories.data = [stats.loanedAccessories, stats.availableAccessories]
    cameras.data = [stats.loanedCameras, stats.availableCameras]
    laptops.data = [stats.loanedLaptops, stats.availableLaptops]
    let i = 0;
    chartsIds.forEach(id => {
        const canvas = document.getElementById(id).getContext('2d');
        new Chart(canvas, chartsConfigs[i]);
        i++;
    })


}
/**
 * Checks if there are active charts
 * Destroys acitve charts before creating new ones when there is a change to the inventory
 */
function destroyCharts(chartsIds) {

    chartsIds.forEach(id => {
        const chart = Chart.getChart(id);
        if (chart) {
            chart.destroy();
        }

    })

}


function displayLoanPercentage(total, part) {
    const percentage = Math.round((part / total) * 100)
    const textNode = document.createTextNode(`${percentage}%`)
    document.getElementById("percentage").textContent = textNode.textContent;

}

/**
 * This highlights overdue loans
 * Selects all the elements with the class loan-card
 * For each loan, it compares the date of device with the of the current loan
 * Adds an overdue class to loans that are past the date
 */
function overdueWarning() {
    const loanCards = document.querySelectorAll(".loan-card");
    const currentDate = new Date();

    let loanDate = '';
    loanCards.forEach(loan => {
        loanDate = new Date(loan.children[2].textContent.split(':')[1].trim());
        if (loanDate < currentDate) {
            loan.classList.add("overdue")
        }
    })
}


/**
 * Displays the erro message
 */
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
/**
 * Removes the error message
 */
function removeFormErrorMsg() {
    if (document.getElementById("form-error-div")) {
        document.getElementById("form-error-div").remove()
    }
}
function sanitisedEquipmentCard(item) {
    const listItem = document.createElement("li");
    listItem.className = `equipment-card status-${item.status}`;

    const equipmentHeading = document.createElement("h3");
    equipmentHeading.textContent = item.name;

    const checkoutBtn = document.createElement("button");
    checkoutBtn.className = "borrow-btn" + " " + "status" + item.status;
    checkoutBtn.id = item.id;
    checkoutBtn.textContent = "Checkout";

    const category = document.createElement("span");
    category.textContent = item.category;

    const itemStatus = document.createElement("strong")
    const statusP = document.createElement("p");
    itemStatus.textContent = item.status;
    statusP.append("Status: ");
    statusP.append(itemStatus);


    /*container.innerHTML = filteredItems.map(item => `
    <li class="equipment-card status-${item.status}">
        <h3>${item.name}</h3>
        <span class="badge">${item.category}</span>
        <p>Status: <strong>${item.status}</strong></p>
        ${item.status === 'available' ? `<button class="borrow-btn" id="${item.id}">Checkout</button>` : ''}
        
        
    </li>`*/
    listItem.appendChild(equipmentHeading);
    listItem.appendChild(category);
    listItem.appendChild(statusP)
    if (item.status === "available") {
        listItem.appendChild(checkoutBtn);
    }
    return listItem;
}
/**
 * Creates a card for each loan with sanitised content, by using textConten
 * A container is creaetd with the class name loan-card
 * A h4 element is created which will be used to display the name and the email of the borrower
 * A paragrph element is created to display the return date
 * The button is for marking the item as returned
 */
function sanitisedBorrowerCard(item, loan) {

    const card = document.createElement("li");
    card.className = "loan-card";
    const loanHeading = document.createElement("h3");

    /*const returnBtn = document.createElement("button");
    returnBtn.className = "return-btn";
    returnBtn.id = loan.id;
    returnBtn.textContent = "Return";*/

    const checkBox = document.createElement("input");
    const checkBoxLabel = document.createElement("label");
    checkBox.type = "checkbox";
    checkBox.id = loan.id;
    checkBox.className = "loan-checkbox";
    checkBoxLabel.textContent = "Select for return ";
    checkBoxLabel.htmlFor = checkBox.id;

    const loanDetails = {
        "Borrower: ": loan.borrowerName + " (" + loan.borrowerEmail + ")",
        "Due date: ": loan.dueDate

    }
    
    loanHeading.textContent = item ? item.name : 'Unknown Equipment';


    card.appendChild(loanHeading);
    loanBorrowerDetails(card, loanDetails);
    card.appendChild(checkBoxLabel);
    card.appendChild(checkBox);
    return card;

}
function loanBorrowerDetails(container, details) {

    Object.entries(details).forEach(([key, value]) => {
        const paragraph = document.createElement("p");
        const boldLabel = document.createElement("strong");
        const textNode = document.createTextNode(value);
        boldLabel.textContent = key;
        paragraph.append(boldLabel);
        paragraph.append(textNode);
        container.append(paragraph)

    })






}
/**
 * This searchs the items case-insensitive
 * If a category was selected the function will filter out items that match the category selected
 * If no category was chosen the function will only search based on the inserted in the search field
 */
function findItem(selectedCategory, itemName, items) {
    let results;
    if (selectedCategory) {
        results = items.filter(item => item.category.toLocaleLowerCase() == selectedCategory && item.name.toLocaleLowerCase().includes(itemName));


    }
    else {
        results = items.filter(item => item.name.toLocaleLowerCase().includes(itemName) || item.id.toLocaleLowerCase().includes(itemName));

    }
    return results;
}
/**
 * Displays charts
 */
function displayCharts(showBtn, hideBtn) {
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => {
        chart.style.display = window.matchMedia("(max-width: 600px)").matches ? "grid" : "flex";
    }
    );
    hideBtn.style.display = "flex";
    showBtn.style.display = "none";
}
/**
 * Hides charts
 */
function hideCharts(showBtn, hideBtn) {
    const charts = document.querySelectorAll(".equipment-charts");
    charts.forEach(chart => { chart.style.display = "none" });
    hideBtn.style.display = "none";
    showBtn.style.display = "flex";
}

/**
 * This check empty inputs
 * If an input is empty it returns an error message to display on the form
 */
function validateFormInputs(){
    let error;
    const fname = document.getElementById("fname")
    fname.value = fname.value.replace(/[0-9]/g, '');
    const lname = document.getElementById("lname")
    lname.value = lname.value.replace(/[0-9]/g, '');
    const email = document.getElementById("email-input");
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const date = document.getElementById("date-input");
    if(!emailRegex.test(email.value)){
        
        error = "invalid email"
    }
    
    if (!dateRegex.test(date.value)) {
        error =  "invalid date";
    }

    if (!fname || !fname.value.trim()) {
        error = "Insert your name";
    }
    else if (!lname || !lname.value.trim()) {
        error = "Insert your surname";
    }
    else if (!date || !date.value.trim()) {
        error = "Insert a date";
    }
    else if (!email || !email.value.trim()) {

        error = "Insert your email";
    }

    return error;
}