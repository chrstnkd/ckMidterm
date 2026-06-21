const contactForm = document.querySelector('#contact-form');

contactForm.addEventListener('submit', function(e) {
    e.preventDefault();//stops the browser from instantly refreshing otherwise the form is not validated and nothing shows up. 
    //Grab input values and trim whitespace.

    const emailVal = document.querySelector('#user-email').value.trim();
    const subjectVal = document.querySelector('#user-subject').value.trim();
    const messageVal = document.querySelector('#user-msg').value.trim();
    let isValid = true;

    //Clears previous errors so new ones can be calculated fresh. 
    document.querySelector('#email-error').textContent = "";
    document.querySelector('#msg-error').textContent = "";

    //Length validation
    if (messageVal.length < 10) {
        document.querySelector('#msg-error').textContent = "Message context must be at least 10 characters long.";
        isValid = false;
    }

    if (isValid) {
        alert('Submission received.');
        this.reset(); // Clear out the form fields back to blank
    }
});