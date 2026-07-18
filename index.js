//"Check My Digital Footprint" button redirection
const ctaButton = document.querySelector('#btnCheckFootprint');
ctaButton.addEventListener('click', () => {
        // Takes you to the deepdive page
        window.location.href = 'deepdive.html';
    });

//Random security tip display
const apiPlaceholder = document.querySelector('#api-advice-container');

const securityTips = [
    "Enable two-factor authentication on all important accounts.",
    "Use unique, strong passwords for each online account.",
    "Regularly review your social media privacy settings.",
    "Be cautious about what personal information you share online.",
    "Use a VPN when connecting to public Wi-Fi networks.",
    "Keep your software and browser extensions up to date.",
    "Clear your browser cookies and cache periodically.",
    "Never click on suspicious links in emails or messages.",
    "Review your digital footprint across search engines regularly.",
    "Use privacy-focused search engines like DuckDuckGo."
];

//Count number of tips
const totalTips = securityTips.length;

//multiply a random number by the number of tips to get a number over 1
const randomDecimal = Math.random() * totalTips;

//cut the decimal to get an integer between 0 and 9
const randomIndex = Math.floor(randomDecimal);

//Choose the tip in that number index
const randomTip = securityTips[randomIndex];
apiPlaceholder.innerHTML = `
    <div class="alert alert-info">
        <strong>Privacy Tip:</strong> ${randomTip}
    </div>
`; 

document.addEventListener('DOMContentLoaded', () => {
    if (typeof updateActivityFeed === 'function') {
        updateActivityFeed();
    }
});