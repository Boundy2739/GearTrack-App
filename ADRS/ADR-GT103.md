# ADR GT-103
- Status: Accepted
- Date: 09/12/2026


## Context
The page currently renders the content using raw templates inserted in the innerHTML. This makes the page vulnerable to **XSS attacks**, a malicious user could insert a harmful html code or a script in the input fields provided by the loan request form and submit it. Once the form has been submitted, the malicious code would execute. This potentially allows a user to manipulate the equipment inventory, insert or remove images, redirect to other webpages and other exploits.

## Decision
To ensure that the data submitted by user is safe to render on the page, I decided to dynamically create the elements using **document.createElement()** and add content to the element using **textContent** instead of changing the **innerHTML**.
The structure each loan rendered starts by creating a **div** element which acts as the container, then a **h4** element is created and populated with the submitter’s name, surname and email, afterwards a **paragraph** element for the return date and the end the return item button. After creating and setting the content for these elements, each one of them is appended to the div container. 
**TextContent** was used because content rendered on the DOM using this method will be treated as literal text, unlike **innerHTML** where a user could insert a new DOM element or a script in a text input field, and this would be executed when the page tries to render the data sent by the user. This approach gives greater control to user submitted data and reduces the risk of XSS attacks.

## Consequence
After refractoring the code, the user can still insert a malicious code in the form and submit it. As a result, when the page renders the data submitted, any malicious code is treated as literal text instead of HTML or Javascript code to execute.
