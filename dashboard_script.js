document.addEventListener('DOMContentLoaded', () => {
    // 1. Grab our dashboard elements
    const nameInput = document.getElementById('dashboard-name');
    const gpaDisplay = document.getElementById('dashboard-gpa');
    const letterDisplay = document.getElementById('dashboard-letter');
    const progressDisplay = document.getElementById('dashboard-progress');
    const progressBar = document.getElementById('dashboard-progress-bar');

    // 2. Wrap the reading logic in a function so we can call it multiple times
    function loadDashboardData() {
        // Load Name
        if (localStorage.getItem('gb_name') && nameInput) {
            nameInput.value = localStorage.getItem('gb_name');
        }

        // Load Calculator Data
        const savedGpa = localStorage.getItem('gb_dashboard_gpa');
        const savedLetter = localStorage.getItem('gb_dashboard_letter');
        
        if (savedGpa && gpaDisplay) gpaDisplay.innerText = savedGpa;
        if (savedLetter && letterDisplay) letterDisplay.innerText = savedLetter;

        // Load Progress Data
        const savedProgress = localStorage.getItem('gb_dashboard_progress');
        if (savedProgress && progressDisplay) {
            progressDisplay.innerText = savedProgress;
            if (progressBar) {
                progressBar.style.width = savedProgress + '%';
            }
        }
    }

    // 3. Save the name when the user types it
    if (nameInput) {
        nameInput.addEventListener('input', (e) => {
            localStorage.setItem('gb_name', e.target.value);
        });
    }

    // 4. Run the loader immediately when the page opens
    loadDashboardData();

    // 5. THE MAGIC: Listen for background changes!
    // This updates the dashboard instantly if you have multiple tabs open
    window.addEventListener('storage', loadDashboardData);
    
    // This forces an update the exact moment you click back to the Dashboard tab
    window.addEventListener('focus', loadDashboardData);
    window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            loadDashboardData();
        }
    });
});