//variable to check local storage for a saved dark theme, otherwise it defaults to light
const currentTheme = localStorage.getItem('theme') || 'light';
//button stored in variable
const darkToggle = document.querySelector('#darkModeToggle');
const body = document.body;//stores body to manipulate it via the script

//adds css classes for dark mode
if (currentTheme === 'dark') {
    body.classList.add('bg-dark', 'text-white');
    darkToggle.innerHTML = '<i class="bi bi-sun"></i> Light Mode';
}

//if the toggle doesn't find bg-dark in the body it turns it on, and the opposite. 
darkToggle.addEventListener('click', function() {
    body.classList.toggle('bg-dark');
    body.classList.toggle('text-white');
    let theme = 'light';
    if (body.classList.contains('bg-dark')) {
        theme = 'dark';
        darkToggle.innerHTML = '<i class="bi bi-sun"></i> Light Mode';
    } else {
        darkToggle.innerHTML = '<i class="bi bi-moon"></i> Dark Mode';
    }

    // Save choice to localStorage
    localStorage.setItem('theme', theme);
});