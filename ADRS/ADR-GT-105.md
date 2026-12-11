# ADR GT-105
- Status: Accepted
- Date: 10/12/2026

# Context
The webpage was lacking a feature that flags overdue loans, and a counter that shows the number of overdue loans. This missing feature could make it harder for a user to identify quickly loans that are past the expiration date. Adding a visual indicator would will help the user keep track of outstanding loans when managing the inventory

# Decision
To solve the issue a function that marks overdue loans was created. The function is called every time the loan list is rendered.  A query selector targeting the class name of the loan cards is passed into the function, and all matching elements are stored in a variable. A for loop is then used to iterate through each element. To compare the dates at each iteration first a variable that stores the current date on the device is created, then it’s compared with the date of the loan that is currently iterated, if the loan’s date is earlier than the current date, then a new class name is added to the loan. This new class will apply a new css style to differentiate the overdue loans from the ones still on time. 
The overdue counter is created alongside other metrics at the top of the page. The function used creates a panel at top of the page with all the stats about the inventory, the overdue metrics in specific is rendered by first selecting all the elements with the overdue class using a query selector, the length of it is stored In a variable, which is then passed alongside the id of the overdue metric card into another function, which then select the correct element by the id given in the function and sets the textContent to the number of queries that was passed in the function.
# Conclusion
Positive:
-  The webpage now has a feature that marks overdue loans, which helps to distinguish them.
- An overdue counter is now displayed alongside other inventory stats, to allow the user to better analyse the status of the inventory. 
Negative:
-  The overdue feature relies on the device’s clock, so the accuracy is entirely dependent on the system’s configuration.
- The webpage is client-side only currently, the user can bypass the overdue restriction by just inspecting and manipulating the elements and the script.
