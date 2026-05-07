document.addEventListener('DOMContentLoaded', () => {
    const timelineStart = document.getElementById('timeline-start');
    if (timelineStart) {
        const timelineEnd = document.getElementById('timeline-end');
        const progressText = document.getElementById('timeline-progress-text');
        const progressCircle = document.getElementById('timeline-progress-circle');
        const elapsedText = document.getElementById('timeline-elapsed');
        const remainingText = document.getElementById('timeline-remaining');

        // --- NEW: Load saved dates if they exist ---
        if (localStorage.getItem('gb_progress_start')) {
            timelineStart.value = localStorage.getItem('gb_progress_start');
        }
        if (localStorage.getItem('gb_progress_end')) {
            timelineEnd.value = localStorage.getItem('gb_progress_end');
        }

        function calculateTimeline() {
            // --- NEW: Save dates so they persist across tabs ---
            localStorage.setItem('gb_progress_start', timelineStart.value);
            localStorage.setItem('gb_progress_end', timelineEnd.value);

            const start = new Date(timelineStart.value);
            const end = new Date(timelineEnd.value);
            const today = new Date();

            start.setHours(0,0,0,0);
            end.setHours(0,0,0,0);
            today.setHours(0,0,0,0);

            let totalDays = (end - start) / (1000 * 60 * 60 * 24);
            if (totalDays <= 0) totalDays = 1; 

            let elapsedDays = (today - start) / (1000 * 60 * 60 * 24);
            
            if (elapsedDays < 0) elapsedDays = 0;
            if (elapsedDays > totalDays) elapsedDays = totalDays;

            const remainingDays = totalDays - elapsedDays;
            const progressPct = Math.round((elapsedDays / totalDays) * 100);
            
            progressText.innerText = progressPct + '%';
            elapsedText.innerText = Math.floor(elapsedDays / 7) + ' Weeks';
            remainingText.innerText = Math.ceil(remainingDays / 7) + ' Weeks';

            // Send data to the Dashboard
            localStorage.setItem('gb_dashboard_progress', progressPct);

            const offset = 283 - (283 * (progressPct / 100));
            progressCircle.style.strokeDashoffset = offset;
        }

        timelineStart.addEventListener('input', calculateTimeline);
        timelineEnd.addEventListener('input', calculateTimeline);

        calculateTimeline();
    }
});