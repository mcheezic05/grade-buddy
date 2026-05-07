document.addEventListener('DOMContentLoaded', () => {
    const plannerCurrent = document.getElementById('planner-current');
    if (plannerCurrent) {
        const plannerTarget = document.getElementById('planner-target');
        const plannerRemainingSlider = document.getElementById('planner-remaining');
        const plannerRemainingText = document.getElementById('planner-remaining-text');
        
        const requiredAvgNumber = document.getElementById('required-average-number');
        const requiredAvgText = document.getElementById('required-average-text');

        // --- NEW: Load saved inputs if they exist ---
        if (localStorage.getItem('gb_planner_current')) plannerCurrent.value = localStorage.getItem('gb_planner_current');
        if (localStorage.getItem('gb_planner_target')) plannerTarget.value = localStorage.getItem('gb_planner_target');
        if (localStorage.getItem('gb_planner_remaining')) {
            plannerRemainingText.value = localStorage.getItem('gb_planner_remaining');
            plannerRemainingSlider.value = localStorage.getItem('gb_planner_remaining');
        }

        plannerRemainingText.addEventListener('input', (e) => {
            let val = parseFloat(e.target.value);
            if (val > 100) val = 100;
            if (val < 0) val = 0;
            plannerRemainingSlider.value = val || 0; 
            calculateTarget();
        });

        plannerRemainingSlider.addEventListener('input', (e) => {
            plannerRemainingText.value = e.target.value;
            calculateTarget();
        });

        function calculateTarget() {
            // --- NEW: Save inputs so they persist ---
            localStorage.setItem('gb_planner_current', plannerCurrent.value);
            localStorage.setItem('gb_planner_target', plannerTarget.value);
            localStorage.setItem('gb_planner_remaining', plannerRemainingSlider.value);

            const current = parseFloat(plannerCurrent.value) || 0;
            const target = parseFloat(plannerTarget.value) || 0;
            const remainingPercentage = parseFloat(plannerRemainingSlider.value) || 0; 

            if (remainingPercentage === 0) {
                requiredAvgNumber.innerText = "--";
                requiredAvgText.innerText = "--%";
                return;
            }

            const completedWeight = (100 - remainingPercentage) / 100;
            const remainingWeight = remainingPercentage / 100;
            
            const currentPointsEarned = current * completedWeight;
            const pointsNeededFromRemaining = target - currentPointsEarned;
            let requiredAverage = pointsNeededFromRemaining / remainingWeight;

            requiredAvgNumber.innerText = requiredAverage.toFixed(1);
            requiredAvgText.innerText = requiredAverage.toFixed(1) + '%';
        }

        plannerCurrent.addEventListener('input', calculateTarget);
        plannerTarget.addEventListener('input', calculateTarget);

        calculateTarget();
    }
});