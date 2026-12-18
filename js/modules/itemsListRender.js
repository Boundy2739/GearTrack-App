import  {dataService}   from './dataService.js';
import {searchItems,loanForm, removeLoan } from './paths.js';


/**
 * The function renders the equipment list based on the current searched term and selected category
 * Fetches equipment data from the data service and updates the equipment list container.
 * @async
 * @returns {Promise<void>} Resolves when the equipment list has been rendered. 
 */
async function renderEquipmentList() {
    const itemName = document.getElementById("search-bar").value.toLocaleLowerCase()
    const selectedFilter = document.getElementById("equipment-filter").value.toLocaleLowerCase()
    const container = document.getElementById('equipment-list');
    container.innerHTML = ``;
    const items = await dataService.getEquipment();

    let filteredItems = searchItems.findItem(selectedFilter, itemName, items);
    if (filteredItems.length == 0) {
        container.innerHTML = `<p class="no-items">Couldn't find any results for <strong>"${itemName}"</strong></p>`;

    }
    else {
        
        filteredItems.map(item => container.append(sanitisedEquipmentCard(item)));
        const borrowBtns = document.querySelectorAll('.borrow-btn');

        borrowBtns.forEach(button => {
            button.addEventListener("click", () => {
                loanForm.openBorrowForm(button.id,)

            });
        });
    }
}

/**
 * Render the list of active loans into the page.
 * Highlights all the overdue loans in red
 * 
 * @async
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
    const selectedLoans = [];
    returnBtn.addEventListener("click", ()=>{
        const loanCheckboxes = document.querySelectorAll(".loan-checkbox");
        loanCheckboxes.forEach(checkBox => {
            if(checkBox.checked){
                
                selectedLoans.push(checkBox.id);
            }
            
            
        })
        if (selectedLoans.length > 0){
            removeLoan.returnItem(selectedLoans);
        }

    })
}
/**
 * This creates a sanitised equipment card 
 * 
 * @param {Object} item - Equipment object containing the item's details.
 * @param {string} item.id - Unique equipment ID.
 * @param {string} item.name - Equipment name.
 * @param {string} item.category - Equipment category.
 * @param {string} item.status - Current equipment availability status.
 * @returns {HTMLLIElement} The generated equipment card.
 */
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

    listItem.appendChild(equipmentHeading);
    listItem.appendChild(category);
    listItem.appendChild(statusP)
    if (item.status === "available") {
        listItem.appendChild(checkoutBtn);
    }
    return listItem;
}
/**
 * Creates a card for each loan with sanitised content, by using textContent and document.createElement
 * Starts with a list ielement that acts container, then gradually creates the other elements and then append them to the list
 * @param {Object} item - Equipment object containing the item's details.
 * @param {string} item.name - Equipment name.
 * @param {Object} loan - Loan object containeg details about the loan
 * @param {string} loan.id - Unique id of the loan
 * @param {string} loan.borrowerEmail - The borrower's email
 * @param {string} loan.borrowerName - The borrower's name
 * @param {string} loan.dueDate- The return date for the loan
 * @returns {HTMLElement} The generated loan card
 */
function sanitisedBorrowerCard(item, loan) {

    const card = document.createElement("li");
    card.className = "loan-card";
    const loanHeading = document.createElement("h3");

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
 * This highlights the overdue loans
 * Takes the current date of the device and compares it with the date of the loan
 * Adds new class name to overdue loans
 */
function overdueWarning() {
    const loanCards = document.querySelectorAll(".loan-card");
    const currentDate = new Date();

    let loanDate = '';
    loanCards.forEach(loan => {
        /*This takes the text content of the 3rd element in the loan card which is the due date*/
        loanDate = new Date(loan.children[2].textContent.split(':')[1].trim());
        if (loanDate < currentDate) {
            loan.classList.add("overdue")
        }
    })
}

export{renderEquipmentList,renderActiveLoans};