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

//Placeholdler defauts for userNetworkState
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

        //Shows predefined result, same for all emails and for all other formats. 
        const isEmail = inputVal.includes('@') && inputVal.includes('.');
        
        let simulatedRisk = 'High Risk';
        lblRiskLevel.className = 'badge bg-danger p-2 fs-6';
        
        let htmlVulnerabilities = '';

        if (isEmail) {
            htmlVulnerabilities = `
                <div class="alert alert-danger d-flex align-items-center mb-3">
                    <i class="bi bi-shield-slash-fill fs-4 me-3"></i>
                    <div>
                        <strong>Credential Threat Leaks Detected:</strong> This email was identified in 3 critical data breaches, exposing old historical crypt hashes, hashed security answers, and plaintext tracking logs.
                    </div>
                </div>
                <div class="alert alert-warning d-flex align-items-center mb-3">
                    <i class="bi bi-eye-fill fs-4 me-3"></i>
                    <div>
                        <strong>Data Broker Profiling Tracker:</strong> Aggregation algorithms link this email entity profile directly to physical records, marketing groups, and associated relative tracking profiles.
                    </div>
                </div>
            `;
        } else {
            simulatedRisk = 'Moderate Risk';
            lblRiskLevel.className = 'badge bg-warning text-dark p-2 fs-6';
            htmlVulnerabilities = `
                <div class="alert alert-warning d-flex align-items-center mb-3">
                    <i class="bi bi-globe2 fs-4 me-3"></i>
                    <div>
                        <strong>Profile Footprint Traceable:</strong> The handle <strong>${inputVal}</strong> is indexed across 5 separate platforms. At least two registries (e.g., public forums, historical developer code repos) maintain active public discovery settings.
                    </div>
                </div>
                <div class="alert alert-info d-flex align-items-center mb-3">
                    <i class="bi bi-info-circle-fill fs-4 me-3"></i>
                    <div>
                        <strong>Metadata Recommendation:</strong> No explicit direct critical account breach passwords tied to this handle pattern were discovered in global cleartext indexes this loop.
                    </div>
                </div>
            `;
        }
        //set risk label and resulting vulnerabilities to dashboard
        lblRiskLevel.textContent = simulatedRisk;
        //inner html dynamic DOM manipulation
        vulnerabilityContainer.innerHTML = htmlVulnerabilities;

        // Unhide results pane, reactivate scan button
        resultsDashboard.hidden = false;
        startScanBtn.disabled = false;
        document.querySelector('#scanStatusIndicator').textContent = "Scan Report Finalized";
        document.querySelector('#scanStatusIndicator').className = "badge bg-success";
    }, 5100);//set timeout executes after 5,100 milliseconds to make sure that all the previous have finished executing before this shows up
});