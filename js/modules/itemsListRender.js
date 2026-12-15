import  {dataService}   from './dataService.js';
import {searchItems} from './paths.js';
import {loanForm} from './paths.js';
import { removeLoan } from './paths.js';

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

export{renderEquipmentList,renderActiveLoans};