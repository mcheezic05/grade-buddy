document.addEventListener('DOMContentLoaded', () => {
    const rowsContainer = document.getElementById('calculator-rows');
    if (!rowsContainer) return; 

    const addBtn = document.getElementById('add-category-btn');

    // --- NEW: Function to load rows from storage ---
    function loadSavedRows() {
        const savedData = localStorage.getItem('gb_calculator_rows');
        if (savedData) {
            const rows = JSON.parse(savedData);
            // Clear out the hardcoded HTML rows
            const existingRows = rowsContainer.querySelectorAll('.bg-surface-container-lowest');
            existingRows.forEach(r => r.remove());
            
            // Build the rows from memory
            rows.forEach(r => addRowToDOM(r.cat, r.weight, r.grade));
        }
    }

    // --- NEW: Centralized function to add a row ---
    function addRowToDOM(catVal = '', weightVal = '', gradeVal = '') {
        const newRow = document.createElement('div');
        newRow.className = 'bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-surface-container/50 flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-4 group hover:shadow-md transition-shadow';
        newRow.innerHTML = `
            <div class="md:col-span-5 flex flex-col gap-1">
                <label class="md:hidden font-label-sm text-label-sm text-on-surface-variant">Category</label>
                <input class="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary-container px-3 py-2 font-body-md text-on-surface placeholder:text-outline-variant" type="text" placeholder="Category" value="${catVal}"/>
            </div>
            <div class="md:col-span-3 flex flex-col gap-1">
                <label class="md:hidden font-label-sm text-label-sm text-on-surface-variant">Weight (%)</label>
                <input class="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary-container px-3 py-2 font-body-md text-on-surface placeholder:text-outline-variant" type="number" placeholder="0" value="${weightVal}"/>
            </div>
            <div class="md:col-span-3 flex flex-col gap-1">
                <label class="md:hidden font-label-sm text-label-sm text-on-surface-variant">Grade (0-100)</label>
                <input class="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary-container px-3 py-2 font-body-md text-on-surface placeholder:text-outline-variant" type="number" placeholder="--" value="${gradeVal}"/>
            </div>
            <div class="md:col-span-1 flex justify-end md:justify-center mt-2 md:mt-0">
                <button aria-label="Remove row" class="text-outline hover:text-error transition-colors p-1 rounded-full hover:bg-error-container/20">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
        `;
        rowsContainer.insertBefore(newRow, addBtn);
    }

    // Initialize the page
    loadSavedRows();
    calculateGrades();

    rowsContainer.addEventListener('input', (e) => {
        if (e.target.tagName === 'INPUT') calculateGrades();
    });

    rowsContainer.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('button[aria-label="Remove row"]');
        if (deleteBtn) {
            deleteBtn.closest('.bg-surface-container-lowest').remove();
            calculateGrades(); 
        }
    });

    addBtn.addEventListener('click', () => {
        addRowToDOM(); // Add empty row
        calculateGrades();
    });

    function calculateGrades() {
        const rows = rowsContainer.querySelectorAll('.bg-surface-container-lowest');
        let totalWeight = 0;
        let earnedPoints = 0;
        let rowDataToSave = []; // Array to hold current inputs

        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            if (inputs.length >= 3) {
                // Save what they typed
                rowDataToSave.push({
                    cat: inputs[0].value,
                    weight: inputs[1].value,
                    grade: inputs[2].value
                });

                const weight = parseFloat(inputs[1].value) || 0;
                const grade = parseFloat(inputs[2].value);

                if (!isNaN(grade)) {
                    totalWeight += weight;
                    earnedPoints += (grade * weight);
                }
            }
        });

        // --- NEW: Save the whole list of categories to memory ---
        localStorage.setItem('gb_calculator_rows', JSON.stringify(rowDataToSave));

        const finalOutput = document.getElementById('final-grade-output');
        const gpaOutput = document.getElementById('gpa-output');
        const letterOutput = document.getElementById('letter-grade-output');
        const weightOutput = document.getElementById('total-weight-output');
        const weightBar = document.getElementById('weight-progress-bar');
        const weightStatus = document.getElementById('weight-status-text');

        if (totalWeight > 0) {
            const currentGrade = (earnedPoints / totalWeight).toFixed(1);
            finalOutput.innerText = currentGrade;
            
            let letter = "F"; let gpa = "0.0";
            if(currentGrade >= 93) { letter = "A"; gpa = "4.0"; }
            else if(currentGrade >= 90) { letter = "A-"; gpa = "3.7"; }
            else if(currentGrade >= 87) { letter = "B+"; gpa = "3.3"; }
            else if(currentGrade >= 83) { letter = "B"; gpa = "3.0"; }
            else if(currentGrade >= 80) { letter = "B-"; gpa = "2.7"; }
            else if(currentGrade >= 77) { letter = "C+"; gpa = "2.3"; }
            else if(currentGrade >= 73) { letter = "C"; gpa = "2.0"; }
            else if(currentGrade >= 70) { letter = "C-"; gpa = "1.7"; }
            else if(currentGrade >= 60) { letter = "D"; gpa = "1.0"; }

            letterOutput.innerText = letter;
            gpaOutput.innerText = gpa;

            // Send data to Dashboard
            localStorage.setItem('gb_dashboard_gpa', gpa);
            localStorage.setItem('gb_dashboard_letter', letter);

        } else {
            finalOutput.innerText = "--";
            letterOutput.innerText = "--";
            gpaOutput.innerText = "--";

            // Clear Dashboard data
            localStorage.setItem('gb_dashboard_gpa', '--');
            localStorage.setItem('gb_dashboard_letter', '--');
        }

        const cappedWeight = Math.min(totalWeight, 100); 
        weightOutput.innerText = totalWeight + "%";
        weightBar.style.width = cappedWeight + "%";
        
        if (totalWeight === 0) {
            weightStatus.innerText = "Waiting for inputs...";
        } else if (totalWeight < 100) {
            weightStatus.innerText = (100 - totalWeight) + "% of your grade is still unentered.";
        } else if (totalWeight === 100) {
            weightStatus.innerText = "100% of grade accounted for.";
        } else {
            weightStatus.innerText = "Warning: Total weight exceeds 100%!";
            weightStatus.classList.add('text-error'); 
        }
    }
});