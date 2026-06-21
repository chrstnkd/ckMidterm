// Database of cleanup instructions per platform
const privacyDatabase = {
    google: {
        title: "Google & YouTube Data Purge",
        risk: "High - Tracks continuous location history, search terms, and voice logs.",
        steps: [
            "Go to your <strong>Google My Activity</strong> dashboard.",
            "Turn off <strong>Web & App Activity</strong> and <strong>Location History (Timeline)</strong>.",
            "Set the 'Auto-delete' option to 3 months to continuously wipe background footprints."
        ],
        link: "https://myactivity.google.com/"
    },
    meta: {
        title: "Meta (Facebook & Instagram) Footprint Reduction",
        risk: "High - Aggregates cross-app tracking and pixel history from other websites.",
        steps: [
            "Navigate to the Meta Accounts Center -> <strong>Your Information and Permissions</strong>.",
            "Click on <strong>Your Activity Off-Meta Technologies</strong>.",
            "Select <strong>Clear Recent Activity</strong> and turn off 'Disconnect Future Activity' to block third-party tracking pixels."
        ],
        link: "https://accountscenter.facebook.com/"
    },
    databrokers: {
        title: "Public Data Broker Opt-Outs",
        risk: "Critical - Aggregates and sells your legal name, addresses, and phone numbers publicly.",
        steps: [
            "Submit a removal request directly to major brokers: Whitepages, Spokeo, and LexisNexis.",
            "For automated protection, review alternative standard tools like DeleteMe or Incogni.",
            "Opt-out of data broker marketing lists via the DMAchoice tool."
        ],
        link: "https://www.spokeo.com/optout"
    },
    linkedin: {
        title: "LinkedIn Off-Network Visibility",
        risk: "Medium - Exposes your corporate employment history to automated scraping engines.",
        steps: [
            "Go to <strong>Settings & Privacy</strong> -> <strong>Visibility</strong>.",
            "Change 'Edit your public profile' to turn off search engine visibility.",
            "Under 'Data Privacy', turn off <strong>Social Economic Graph sharing</strong>."
        ],
        link: "https://www.linkedin.com/psettings/privacy"
    }
};

const checkboxes = document.querySelectorAll('.platform-check');
const container = document.querySelector('#instructionsContainer');

//Main logic
function updateCleanupGuide() {
    let activeElements = [];
    let htmlContent = '';

    checkboxes.forEach(box => {
        if (box.checked) {
            activeElements.push(box.value);
        }
    });

    if (activeElements.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-arrow-left-circle display-4 mb-3 d-block text-secondary"></i>
                Select one or more platforms on the left to generate actionable privacy steps.
            </div>`;
        return;
    }

    //Card block generation for checked items
    activeElements.forEach(choice => {
        const data = privacyDatabase[choice];

        let stepsList = '';
        data.steps.forEach(step => {
            stepsList += `<li class="mb-2">${step}</li>`;
        });

        htmlContent += `
            <div class="card mb-4 border-start border-primary border-4 shadow-sm bg-body text-body">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <h5 class="card-title fw-bold mb-1">${data.title}</h5>
                        <a href="${data.link}" target="_blank" class="btn btn-sm btn-outline-danger">
                            <i class="bi bi-box-arrow-up-right"></i> Open Privacy Settings
                        </a>
                    </div>
                    <p class="text-muted small mb-3"><strong>Risk Vector:</strong> ${data.risk}</p>
                    <h6 class="fw-bold text-secondary mb-2">Remediation Action Items:</h6>
                    <ol class="ps-3">
                        ${stepsList}
                    </ol>
                </div>
            </div>
        `;
    });
    //All changes are saved in a string, one calculation, to update the DOM at the end and prevent precaclulation of the innerHTML during iteration, which can cause performance issues.
    container.innerHTML = htmlContent;
}

//Listeners and state preservation
checkboxes.forEach(box => {
    box.addEventListener('change', () => {
        updateCleanupGuide();
    });
});

updateCleanupGuide();