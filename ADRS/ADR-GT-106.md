# ADR GT-106
- Status: Accepted
- Date: 10/12/2026

## Context
The task for this ticket was to implement a search bar that allows the user to quickly find an item by writing the name or the ID. The equipment list must refresh without reloading the page, additionally a short delay must be implemented to stop the list from updating as soon as the user types something. Lastly a message should appear to tell the user the no items with the matching name were found
## Decision
At the start of the program an event listener was added to the search bar, so the event listener triggers at any time when the user inserts something in the search bar. When triggered it calls the **renderEquipmentList()**, but before it applies a few seconds delay to give time between each keystroke before updating. When **renderEquipmentList()** is called, it will store the value of the search bar in a variable and convert all the characters to lower case, meanwhile it also retrieves the equipment list from the local storage and store the content in an array of objects. The search query is then used to filter the equipment list, returning only the items that match the user's input. The value of the input in the search field is compared with the name or the ID of item to see if the user’s input is a substring of an item’s name or if it matches any it ID, if there is a match every item found will be pushed in the **filteredItmes** array.  After that the **innerHTML** of the equipment list is mapped using the values inside the **filteredItems** array, if this array happens to be empty the list will display a no items found message by setting the **innerHTML** with a paragraph with the message.
## Conclusion
- Users can now find equipment quickly by name or ID
- The debouncing introduces a delay that prevents unnecessary search operations whenever a single key is pressed
- The list updates without the need of manually reloading the page
