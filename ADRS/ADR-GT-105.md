# ADR GT-105
- Status: Accepted
- Date: 10/12/2026

## Context
The webpage was lacking a feature that flags overdue loans, and a counter that shows the number of overdue loans. This missing feature could make it harder for a user to identify quickly loans that are past the expiration date. Adding a visual indicator would will help the user keep track of outstanding loans when managing the inventory

## Considered options
1. Dom based due-date evaluation while the page renders: after a loan card is created with the info retrieved from the local storage, use the text content inside the element corresponding the due-date and compare it with device's date, and decide wether or not the loan card needs to be assigned the overdue class
2.State/data-first calculation before rendering: calculate the date when retrievieng the loans from the local storage, filter out the overdue loans for further processing, render the list after the process is completed.
3.Background interval that periodically checks the due date of the loans, while the page stays open.
## Decision
I chose the first option. It was chosen because it could be integrated in the loan rendering process without any additional refactoring in the **dataService** file. The third option would require implementing a mechanism that runs for the entire time while the page stays open, which would add unnecessary overhead for a small application. The approach chosen works by checking the textContent inside the DOM element that represents the due date of the loan, this date is then compared with the current date of device. If the current date is past the due-date, the loan will be assigned an .overdue class name, which applies the red background to identify it from the other loans. The overdue counter gets the value from the length of a query that selects all the elements with the overdue class. The overdue counter is updated by counting the number of DOM elements assigned the overdue class.
# Conclusion
Positive:
-  The webpage now has a feature that marks overdue loans, which helps to distinguish them.
- An overdue counter is now displayed alongside other inventory stats, to allow the user to better analyse the status of the inventory. 
Negative:
-  The overdue feature relies on the device’s clock, so the accuracy is entirely dependent on the system’s configuration.
- The webpage is client-side only currently, the user can bypass the overdue restriction by just inspecting and manipulating the elements and the script.
- The overdue features relies on DOM genereted elements, so if the structure of the loan cards are changed the logic that handles the overdue feature will also have to be refactored.
