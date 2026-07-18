//matching IDs and hooking them to constant variables for easy access in the script
const scannerForm = document.querySelector('#scannerForm');
const liveConsoleSection = document.querySelector('#liveConsoleSection');
const resultsDashboard = document.querySelector('#resultsDashboard');
const terminalLog = document.querySelector('#terminalLog');
const scanProgressBar = document.querySelector('#scanProgressBar');
const startScanBtn = document.querySelector('#startScanBtn');

//The network labels
const lblCapturedIP = document.querySelector('#lblCapturedIP');
const lblCapturedGeo = document.querySelector('#lblCapturedGeo');
const lblCapturedISP = document.querySelector('#lblCapturedISP');
const lblRiskLevel = document.querySelector('#lblRiskLevel');
const vulnerabilityContainer = document.querySelector('#vulnerabilityContainer');

//Placeholder defaults for userNetworkState
let userNetworkState = { ip: "192.168.1.45", city: "Athens", country: "Greece", org: "Local Gateway ISP" };
//fetch pings the live database to request location parameters. 
fetch('https://ipapi.co/json/')
    .then(function(response){ return response.json(); }) //from json to js object
    .then(function(data) {
        if(data.ip) {
            userNetworkState.ip = data.ip;
            userNetworkState.city = data.city;
            userNetworkState.country = data.country_name;
            userNetworkState.org = data.org;
        }
    })
    .catch(() => console.log("Network metrics fallback active."));

scannerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const inputVal = document.querySelector('#scanInput').value.trim();
    
    // Setup initial UI states
    startScanBtn.disabled = true; //only one scan at a time allowed
    resultsDashboard.hidden = true; //hides old results while new scan is running
    liveConsoleSection.hidden = false; //console shows up
    terminalLog.innerHTML = '';
    scanProgressBar.style.width = '0%';
    //both empty to begin

    // Logs with time to wait, what size the loading bar should be and text.
    const logSequence = [
        { ms: 300,  pct: 15,  txt: "[INFO] Initializing Core OSINT Engine..." },
        { ms: 1200, pct: 40,  txt: "[CONN] Requesting metrics from Tracker Gateways..." },
        { ms: 2400, pct: 70,  txt: "[SCAN] Checking historical database leak records..." },
        { ms: 4000, pct: 100, txt: "[SUCCESS] Scanning thread complete. Formatting logs." }
    ];
    //a clock waits until it reaches a certain number of milliseconds to run the instructions inside the loop
    logSequence.forEach(function(item) {
        setTimeout(function() {
            // Create a new paragraph
            const p = document.createElement('p');
            //type the text into it
            p.textContent = item.txt;
            //paste the paragraph inside the terminal
            terminalLog.appendChild(p);
            // Update the progress bar width with item percentage
            scanProgressBar.style.width = item.pct + "%";
        }, item.ms);
    });

    // After the loop on top results can be taken
    setTimeout(() => {
        //The network labels are updated with the fetched data from the api
        lblCapturedIP.textContent = userNetworkState.ip;
        lblCapturedGeo.textContent = `${userNetworkState.city}, ${userNetworkState.country}`;
        lblCapturedISP.textContent = userNetworkState.org;

        const resultsCard = document.querySelector('#resultsCard');
        if (resultsCard) {
            resultsCard.removeAttribute('hidden');
        }

        resultsDashboard.hidden = false;

        //Shows predefined result, same for all emails and for all other formats. 
        const isEmail = inputVal.includes('@') && inputVal.includes('.');
        let simulatedRisk = 'High Risk';

       function displayThreat(threatName,   threatDescription, alertType = "warning") {
            const card = document.createElement('div');

            card.className =
            `alert alert-${alertType} d-flex justify-content-between align-items-center mb-3`;

            const content = document.createElement('div');
            content.innerHTML = `
                <strong>${threatName}</strong><br>
            ${threatDescription}
            `;
            const actionArea = document.createElement('div');
            actionArea.className = "d-flex gap-2 mt-2";

            const dateInput = document.createElement('input');
            dateInput.type = "date";
            dateInput.className = "form-control form-control-sm w-auto";
            dateInput.value = new Date().toISOString().split('T')[0]; // Default to today

            const btn = document.createElement('button');
            btn.className = "btn btn-sm btn-dark";
            btn.textContent = "+ Add to Tasks";

            btn.addEventListener('click', () => {
                window.addSecurityTask(threatName, threatDescription, dateInput.value);
            });

            actionArea.appendChild(dateInput);
            card.appendChild(actionArea);
            card.appendChild(content);
            actionArea.appendChild(btn);

            vulnerabilityContainer.appendChild(card);
            }

        // Clear old results
        vulnerabilityContainer.innerHTML = '';

        if (isEmail) {
            lblRiskLevel.className = 'badge bg-danger p-2 fs-6';

            displayThreat(
                'Credential Leak',
                'This email was identified in 3 critical data breaches exposing historical credentials.',
                'danger'
            );

            displayThreat(
                'Data Broker Profiling',
                'This email is associated with multiple data broker profiles and marketing datasets.',
                'warning'
            );

        } else {
            simulatedRisk = 'Moderate Risk';

            lblRiskLevel.className = 'badge bg-warning text-dark p-2 fs-6';

            displayThreat(
                'Profile Footprint Traceable',
                `The handle ${inputVal} is indexed across multiple public platforms.`,
                'warning'
            );

            displayThreat(
                'Metadata Recommendation',
                'No direct credential leaks were discovered, but public exposure remains significant.',
                'info'
            );
        }

        // Set risk label after determining risk
        lblRiskLevel.textContent = simulatedRisk;
        //set risk label and resulting vulnerabilities to dashboard
        lblRiskLevel.textContent = simulatedRisk;
        // Unhide results pane, reactivate scan button
        startScanBtn.disabled = false;
        const statusIndicator = document.querySelector('#scanStatusIndicator')
        statusIndicator.textContent = "Scan Report Finalized";
        statusIndicator.className = "badge bg-success";
    }, 5100);//set timeout executes after 5,100 milliseconds to make sure that all the previous have finished executing before this shows up
});