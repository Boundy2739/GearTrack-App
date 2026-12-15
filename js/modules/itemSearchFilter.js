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