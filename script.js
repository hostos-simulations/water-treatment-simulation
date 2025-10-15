// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Element References ---
    // Stages
    const stages = document.querySelectorAll('.stage');
    const stageContainer = document.getElementById('stages-container');

    // Stage Specific Elements
    const waterCollection = document.getElementById('water-collection');
    const waterCoagulation = document.getElementById('water-coagulation');
    const waterSedimentation = document.getElementById('water-sedimentation');
    const waterAboveFilter = document.getElementById('water-above-filter');
    const waterFiltration = document.getElementById('water-filtration');
    const waterTest = document.getElementById('water-test');
    const waterDisinfection = document.getElementById('water-disinfection');
    const sludgeLayer = document.getElementById('sludge-layer');
    const nitrateTestStrip = document.getElementById('nitrate-test-strip');
    const nitrateIndicator = document.getElementById('nitrate-indicator');

    // Buttons
    const nextStageBtn = document.getElementById('next-stage-btn');
    const prevStageBtn = document.getElementById('prev-stage-btn');
    const resetBtn = document.getElementById('reset-btn');
    const addAlumBtn = document.getElementById('add-alum-btn');
    const startFiltrationBtn = document.getElementById('start-filtration-btn');
    const runTestBtn = document.getElementById('run-test-btn');

    // Info Displays
    const currentStageNameDisplay = document.getElementById('current-stage-name');
    const qualityTurbidity = document.getElementById('quality-turbidity');
    const qualityColor = document.getElementById('quality-color');
    const qualitySmell = document.getElementById('quality-smell');
    const qualityNitrate = document.getElementById('quality-nitrate');
    const coagulationStatus = document.getElementById('coagulation-status');
    const sedimentationStatus = document.getElementById('sedimentation-status');
    const filtrationStatus = document.getElementById('filtration-status');
    const nitrateResultDisplay = document.getElementById('nitrate-result');

    // Data Table Cells
    const dataTurbidityBefore = document.getElementById('data-turbidity-before');
    const dataTurbidityAfter = document.getElementById('data-turbidity-after');
    const dataColorBefore = document.getElementById('data-color-before');
    const dataColorAfter = document.getElementById('data-color-after');
    const dataSmellBefore = document.getElementById('data-smell-before');
    const dataSmellAfter = document.getElementById('data-smell-after');
    const dataNitrateBefore = document.getElementById('data-nitrate-before');
    const dataNitrateResult = document.getElementById('data-nitrate-result');

    // --- Simulation State ---
    let currentStageIndex = 0;
    const stageNames = [
        "Polluted Water Collection",
        "Coagulation",
        "Sedimentation",
        "Filtration",
        "Nitrate Testing",
        "Disinfection Info"
    ];

    // Water quality state object - reflects the water at the *end* of the current stage
    let waterQuality = {
        turbidity: "High",
        color: "Brownish",
        smell: "Present",
        hasFloc: false,
        particles: 5, // Represents initial pollution level
        nitratePPM: 25, // Example initial high nitrate level (mg/L)
        isFiltered: false,
        isTested: false,
    };

    // Store initial state for reset
    const initialWaterQuality = { ...waterQuality };
    let initialPollutantsHTML = waterCollection.innerHTML; // Store initial pollutant divs


    // --- Core Functions ---

    /**
     * Updates the visibility of stages based on the current index.
     */
    function showStage(index) {
        stages.forEach((stage, i) => {
            if (i === index) {
                stage.classList.add('active-stage');
            } else {
                stage.classList.remove('active-stage');
            }
        });

        currentStageNameDisplay.textContent = stageNames[index];
        updateNavigationButtons();
        updateQualityDisplay(); // Update display whenever stage changes
    }

    /**
     * Updates the enabled/disabled state of navigation buttons.
     */
    function updateNavigationButtons() {
        prevStageBtn.disabled = currentStageIndex === 0;
        // Disable next if not all actions in the current stage are complete
        // or if it's the last stage.
        nextStageBtn.disabled = !isStageComplete(currentStageIndex) || currentStageIndex === stages.length - 1;

    }

    /**
     * Checks if the required actions for a given stage are complete.
     * @param {number} index - The index of the stage to check.
     * @returns {boolean} - True if the stage is complete, false otherwise.
     */
    function isStageComplete(index) {
        switch (index) {
            case 0: return true; // Collection stage is always complete initially
            case 1: return waterQuality.hasFloc; // Coagulation complete when floc is formed
            case 2: return sludgeLayer.style.height !== '0px'; // Sedimentation complete when sludge appears
            case 3: return waterQuality.isFiltered; // Filtration complete when done
            case 4: return waterQuality.isTested; // Nitrate test complete when done
            case 5: return true; // Info stage is always complete
            default: return false;
        }
    }

    /**
     * Updates the general water quality display panel.
     */
    function updateQualityDisplay() {
        qualityTurbidity.textContent = waterQuality.turbidity;
        qualityColor.textContent = waterQuality.color;
        qualitySmell.textContent = waterQuality.smell;
        qualityNitrate.textContent = waterQuality.isTested ? `${waterQuality.nitratePPM} ppm` : (waterQuality.isFiltered ? "Untested" : "Unknown");
    }

    /**
     * Updates the data table with current values.
     */
    function updateDataTable() {
        // Before values are set initially and don't change
        dataTurbidityBefore.textContent = initialWaterQuality.turbidity;
        dataColorBefore.textContent = initialWaterQuality.color;
        dataSmellBefore.textContent = initialWaterQuality.smell;
        dataNitrateBefore.textContent = "Unknown (Assume " + initialWaterQuality.nitratePPM + " ppm)"; // Or keep Unknown

        // After filtration values
        if (waterQuality.isFiltered) {
            dataTurbidityAfter.textContent = "Low";
            dataColorAfter.textContent = "Clear";
            dataSmellAfter.textContent = "None";
        } else {
             dataTurbidityAfter.textContent = "---";
             dataColorAfter.textContent = "---";
             dataSmellAfter.textContent = "---";
        }

        // Nitrate test result
        if (waterQuality.isTested) {
            dataNitrateResult.textContent = `${waterQuality.nitratePPM} ppm`;
        } else {
             dataNitrateResult.textContent = "---";
        }
    }

    /**
     * Resets the simulation to its initial state.
     */
    function resetSimulation() {
        currentStageIndex = 0;
        waterQuality = { ...initialWaterQuality }; // Reset water quality

        // Reset visuals and states for each stage
        waterCollection.innerHTML = initialPollutantsHTML; // Restore initial particles
        waterCoagulation.innerHTML = ''; // Clear floc
        waterSedimentation.innerHTML = ''; // Clear floc
        sludgeLayer.style.height = '0px'; // Reset sludge
        waterAboveFilter.style.height = '0%';
        waterAboveFilter.style.opacity = '0';
        waterFiltration.style.height = '0%'; // Empty filtered beaker
        nitrateTestStrip.style.opacity = '0'; // Hide test strip
        nitrateIndicator.style.backgroundColor = '#eee'; // Reset indicator color

        // Reset status messages
        coagulationStatus.textContent = "Waiting to add coagulant...";
        sedimentationStatus.textContent = "Floc is settling...";
        filtrationStatus.textContent = "Ready to filter.";
        nitrateResultDisplay.textContent = "Result: --- ppm";

        // Reset button states specific to stages
        addAlumBtn.disabled = false;
        startFiltrationBtn.disabled = false;
        runTestBtn.disabled = false;

        showStage(currentStageIndex);
        updateDataTable();
        updateQualityDisplay(); // Ensure display matches reset state

        console.log("Simulation Reset");
    }

    // --- Stage Simulation Functions ---

    /**
     * Simulates the Coagulation process.
     */
    function simulateCoagulation() {
        if (waterQuality.hasFloc) return; // Prevent re-running

        console.log("Simulating Coagulation...");
        coagulationStatus.textContent = "Alum added. Stirring...";

        // 1. Visually represent adding coagulant (e.g., brief color change - optional)
        waterCoagulation.style.backgroundColor = '#c88d4a'; // Slightly darker mix color
        setTimeout(() => {
             waterCoagulation.style.backgroundColor = '#b87333'; // Back to stage color
        }, 300);

        // 2. Copy water state from previous stage visually (if needed - here assumed)
        // We need to add particles representing the initial state before they turn to floc
        waterCoagulation.innerHTML = waterCollection.innerHTML; // Copy initial pollutants

        // 3. Simulate floc formation after a short delay
        setTimeout(() => {
            coagulationStatus.textContent = "Floc particles are forming!";
            waterCoagulation.innerHTML = ''; // Clear old particles

            // Add floc particles dynamically
            for (let i = 0; i < 8; i++) { // Add fewer, larger floc particles
                const floc = document.createElement('div');
                floc.className = 'floc';
                // Random positioning within the water area
                floc.style.top = `${Math.random() * 60 + 10}%`; // % of water height
                floc.style.left = `${Math.random() * 80 + 10}%`;// % of water width
                waterCoagulation.appendChild(floc);
            }
            waterQuality.hasFloc = true;
            addAlumBtn.disabled = true; // Disable button after use
            updateNavigationButtons(); // Enable Next Stage button
        }, 1500); // Delay for "stirring"
    }

    /**
     * Simulates the Sedimentation process.
     */
    function simulateSedimentation() {
        console.log("Simulating Sedimentation...");
        sedimentationStatus.textContent = "Allowing floc to settle...";

        // 1. Copy the floc from the coagulation stage to the sedimentation beaker
        waterSedimentation.innerHTML = waterCoagulation.innerHTML; // Copy floc visuals

        // 2. Animate floc settling down
        const flocParticles = waterSedimentation.querySelectorAll('.floc');
        setTimeout(() => {
            sedimentationStatus.textContent = "Floc has settled. Sludge formed.";
            flocParticles.forEach(floc => {
                floc.style.top = `90%`; // Move to the bottom
            });

            // 3. Show the sludge layer after settling animation
            sludgeLayer.style.height = '20px'; // Make sludge visible

             // 4. Update water quality (less turbid visually, though color might persist)
             waterQuality.turbidity = "Medium"; // Update state
             waterQuality.color = "Yellowish";
             // Smell might be reduced but often persists until carbon filtration
             updateQualityDisplay();

             // 5. Update navigation after settling is complete
             updateNavigationButtons();

        }, 500); // Short delay before settling starts
         // Total time includes the 2s transition defined in CSS for 'top'
    }


    /**
     * Simulates the Filtration process.
     */
    function simulateFiltration() {
        if (waterQuality.isFiltered) return;

        console.log("Simulating Filtration...");
        filtrationStatus.textContent = "Filtering water...";
        startFiltrationBtn.disabled = true;

        // 1. Show water appearing above the filter
        waterAboveFilter.style.height = '100%'; // Fill the space above filter
        waterAboveFilter.style.opacity = '0.8'; // Make it visible
        waterAboveFilter.style.backgroundColor = waterQuality.color === "Yellowish" ? '#b87333' : '#a0522d'; // Color from previous stage

        // 2. Simulate percolation (water level decrease above, increase below)
        setTimeout(() => {
             filtrationStatus.textContent = "Water passing through filters...";
             waterAboveFilter.style.height = '0%'; // Drain the top water
             waterAboveFilter.style.opacity = '0';
             waterFiltration.style.height = '80%'; // Fill the bottom beaker
             waterFiltration.style.backgroundColor = '#add8e6'; // Set to clearer color
             waterFiltration.style.opacity = '0.95';
        }, 1000); // Time for water to appear above

        // 3. Update water quality state after filtration completes
        setTimeout(() => {
            filtrationStatus.textContent = "Filtration Complete.";
            waterQuality.turbidity = "Low";
            waterQuality.color = "Clear";
            waterQuality.smell = "None";
            waterQuality.isFiltered = true;
            updateQualityDisplay();
            updateDataTable(); // Update table with 'After' values
            updateNavigationButtons(); // Enable Next Stage button
        }, 3000); // Total time for filtration effect
    }

    /**
     * Simulates running the Nitrate test.
     * Returns the nitrate level and triggers color response.
     */
    function runNitrateTest() {
        if (waterQuality.isTested) return;

        console.log("Running Nitrate Test...");
        runTestBtn.disabled = true;
        nitrateTestStrip.style.opacity = '1'; // Show the test strip

        // Use the preset nitrate level
        const nitrateLevel = waterQuality.nitratePPM;

        // Determine color based on level (Example ranges)
        let indicatorColor = '#eee'; // Default/Error
        if (nitrateLevel < 5) {
            indicatorColor = '#ADD8E6'; // Very Light Blue (Safe)
        } else if (nitrateLevel < 10) {
            indicatorColor = '#87CEEB'; // Sky Blue (Acceptable)
        } else if (nitrateLevel < 20) {
            indicatorColor = '#FFC0CB'; // Light Pink (Moderate/Warning)
        } else if (nitrateLevel < 40) {
            indicatorColor = '#FF69B4'; // Pink (High)
        } else {
            indicatorColor = '#DC143C'; // Crimson (Very High/Dangerous)
        }

        // Simulate dipping and color change
        setTimeout(() => {
            nitrateIndicator.style.backgroundColor = indicatorColor;
            nitrateResultDisplay.textContent = `Result: ${nitrateLevel} ppm`;
            waterQuality.isTested = true;

            updateDataTable(); // Update table with test result
            updateQualityDisplay(); // Update quality panel
            updateNavigationButtons(); // Enable Next Stage
        }, 1500); // Delay for test reaction

        return nitrateLevel; // Return the value (though it's mainly used internally here)
    }


    // --- Event Listeners ---
    nextStageBtn.addEventListener('click', () => {
        if (currentStageIndex < stages.length - 1) {
            currentStageIndex++;
             // Trigger simulation for the *new* stage if it's automatic (like Sedimentation)
             if (currentStageIndex === 2) { // Entering Sedimentation
                 simulateSedimentation();
             }
             // Update visuals for the next stage based on the *previous* stage's results
             // e.g., copy water appearance if needed (handled implicitly by stage CSS/JS for now)
            showStage(currentStageIndex);
        }
    });

    prevStageBtn.addEventListener('click', () => {
        if (currentStageIndex > 0) {
            currentStageIndex--;
            showStage(currentStageIndex);
        }
    });

    resetBtn.addEventListener('click', resetSimulation);

    // Stage-specific action listeners
    addAlumBtn.addEventListener('click', simulateCoagulation);
    startFiltrationBtn.addEventListener('click', simulateFiltration);
    runTestBtn.addEventListener('click', runNitrateTest);


    // --- Initialization ---
    console.log("Water Treatment Simulation Initializing...");
    showStage(currentStageIndex); // Show the initial stage
    updateDataTable(); // Populate initial 'Before' data
    updateQualityDisplay(); // Show initial quality
    // Initial state setup for specific elements
    waterFiltration.style.height = '0%';
    sludgeLayer.style.height = '0px';
    waterAboveFilter.style.opacity = '0';
    nitrateTestStrip.style.opacity = '0';

}); // End DOMContentLoaded