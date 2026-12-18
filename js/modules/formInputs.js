
/**
 * Creates an element that shows the display error
 * @param {string} error - Error message that will be displayed on the form
 */
export function displayFormError(error) {
    removeFormErrorMsg();
    const errorDiv = document.createElement("div");
    errorDiv.id = "form-error-div";
    const errorParagraph = document.createElement("p");
    errorParagraph.classList.add("error-message");
    errorParagraph.textContent = error;
    errorDiv.appendChild(errorParagraph);
    document.querySelector(".form-inputs").parentNode.insertBefore(errorDiv, document.querySelector(".form-inputs"));


}
/**
 * Removes the error message
 */
export function removeFormErrorMsg() {
    if (document.getElementById("form-error-div")) {
        document.getElementById("form-error-div").remove()
    }
}
/**
 * This ensures that input fields are all complete, and the correct type of data is submitted
 */
export function validateFormInputs(){
    let error;
    const fname = document.getElementById("fname")
    fname.value = fname.value.replace(/[0-9]/g, '');
    const lname = document.getElementById("lname")
    lname.value = lname.value.replace(/[0-9]/g, '');
    const email = document.getElementById("email-input");
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const date = document.getElementById("date-input");
    if(!emailRegex.test(email.value)){
        
        error = "invalid email"
    }
    
    else if (!dateRegex.test(date.value)) {
        error =  "invalid date";
    }
    
    if (!fname || !fname.value.trim()) {
        error = "Insert your name";
    }
    else if (!lname || !lname.value.trim()) {
        error = "Insert your surname";
    }
    else if (!date || !date.value.trim()) {
        error = "Insert a date";
    }
    /*else if (new Date(date.value) < new Date()) {
        error =  "Can't insert past dates";
    }*/
    else if (!email || !email.value.trim()) {

        error = "Insert your email";
    }

    return error;
}