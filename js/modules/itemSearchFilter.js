import { dataService } from "./dataService.js";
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
async function dropDownMenu() {
    const items = await dataService.getEquipment();
    let categories = new Set();
    items.forEach(item => categories.add(item.category))
    categories = Array.from(categories);

    const dropDownList = document.getElementById("equipment-filter");
    dropDownList.innerHTML += categories.map(category => `<option value="${category}">${category}</option>`).join('');
}
export{findItem,dropDownMenu};