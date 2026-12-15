# ADR GT-103
- Status: Accepted
- Date: 09/12/2026

# Context 
The loan equipment system is missing a feature that lets the user mark items as returned. Furthermore, the program needs to update the equipment list and change the status of loaned items back to available. 
# Decision
For this ticket I considered 2 options, for the first option I considered simply adding a return button to each loan in the list, meanwhile for the second one I considered adding a check box for every loan entry displayed and one return button, when the return button was pressed each checked loan would be marked as returned and removed from the loan list. Initially I choose the first option because I thought that returning one item at a time made the process straightforward, but then I realised that this method would be time consuming if the user wants to return many items at once, so I chose the second ultimately. Each checkbox was assigned the ID of the equipment associated with its corresponding loan. This allows the application to identify which equipment needs to be returned. Subsequently all the checkboxes were selected using a query selector, the checked boxes were filtered out and stored in an array to be passed to the function **deleteLoan()** . The function called retrieves both the equipments stored and the active loans, a new array is declared to store all the currents loans except the one that matches id with the id of the return button clicked.  The filtered loans array will be set as the current loan list and then saved in the local storage, the equipment list also gets updated by changing the status of the returned item to available and subsequently saved in the local storage. 


# Conclusion
-  After implementing the feature, the users are now able to mark items as returned. Marked items now will have their status updated to be available again.
- The local storage allows the data to persist even after the page is refreshed.
Negative:
- The mechanism relies on local storage for data persistence, so this makes the data limited only to the user’s browser and not synchronised with other devices, furthermore the storage will be more limited unlike a dedicated database

