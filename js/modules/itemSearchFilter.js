import { dataService } from "./dataService.js";

/**
 * The function uses the search term and the category given by the user to find the items in the list
 * @param {*} selectedCategory - It is the category the user chose from the drop down list
 * @param {*} itemName - It is the input the user gave to search bar
 * @param {*} items - Array that contains all the equipments retrieved from the local storage
 * @returns {Array} Contains all the items found that match the search term and category chosen by the user
 */
function findItem(selectedCategory, itemName, items) {
    let results;
    /*If the category was selected the function will filter items by both name and category */
    if (selectedCategory) {
        results = items.filter(item => item.category.toLocaleLowerCase() == selectedCategory && item.name.toLocaleLowerCase().includes(itemName));


    }
    /*If the preferred category is not included, the function search only by item name */
    else {
        results = items.filter(item => item.name.toLocaleLowerCase().includes(itemName) || item.id.toLocaleLowerCase().includes(itemName));

    }
    return results;
}
/**
 * The function will more option elements to the drop down list
 * It retrieves the equipments from the storage to check their category name
 * The Set will store unique categories names, the duplicate names will be ignored
 * For each category found a new option element is added to the drop down list
 * @async
 */
async function dropDownMenu() {
    const items = await dataService.getEquipment();
    let categories = new Set();
    items.forEach(item => categories.add(item.category))
    categories = Array.from(categories);

    const dropDownList = document.getElementById("equipment-filter");
    dropDownList.innerHTML += categories.map(category => `<option value="${category}">${category}</option>`).join('');
}
export{findItem,dropDownMenu};