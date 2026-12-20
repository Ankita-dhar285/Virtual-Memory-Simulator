let pages = [];
let frameCount = 0;
let algorithm = "FIFO";

let frames = [];
let currentIndex = 0;
let hits = 0;
let faults = 0;

let history = [];
let lastUsed = {};


// START SIMULATION
function startSimulation() {

    let input = document.getElementById("pages").value.trim();

    if (input === "") {
        alert("Please enter Page Reference String!");
        return;
    }

    let pageList = input.split(/\s+/).map(Number);

    if (pageList.some(p => !Number.isInteger(p) || p < 0)) {
        alert("Please enter valid non-negative page numbers!");
        return;
    }

    let count = Number(document.getElementById("frames").value);

    if (!Number.isInteger(count) || count < 1) {
        alert("Please enter a valid Frame Number!");
        return;
    }

    pages = pageList;
    frameCount = count;
    algorithm = document.getElementById("algorithm").value;

    frames = [];
    currentIndex = 0;
    hits = 0;
    faults = 0;
    history = [];
    lastUsed = {};

    document.getElementById("hits").innerText = 0;
    document.getElementById("faults").innerText = 0;
    document.getElementById("total").innerText = pages.length;

    document.getElementById("stepHistory").innerHTML = "";

    document.getElementById("currentStep").innerText =
        "Simulation Started! Click Next Step.";

    document.getElementById("pageMovement").innerText =
        "Waiting for first step...";

    showFrames();
}


// NEXT STEP
function nextStep() {

    if (pages.length === 0) {
        alert("Please Start Simulation First!");
        return;
    }

    if (currentIndex >= pages.length) {
        alert("Simulation Completed!");
        return;
    }

    let page = pages[currentIndex];

    let status = "";
    let evictedPage = "-";
    let insertedPage = "-";

    // PAGE HIT
    if (frames.includes(page)) {

        hits++;
        status = "HIT";

    }

    // PAGE FAULT
    else {

        faults++;
        status = "FAULT";
        insertedPage = page;

        // EMPTY FRAME
        if (frames.length < frameCount) {

            frames.push(page);

        }

        // FRAME FULL
        else {

            let victim;

            // FIFO
            if (algorithm === "FIFO") {

                victim = frames[0];

                frames.shift();
                frames.push(page);

            }

            // LRU
            else if (algorithm === "LRU") {

                victim = frames[0];

                for (let p of frames) {

                    if (lastUsed[p] < lastUsed[victim]) {
                        victim = p;
                    }

                }

                let index = frames.indexOf(victim);
                frames[index] = page;

            }

            // OPTIMAL
            else if (algorithm === "Optimal") {

                victim = frames[0];

                let farthest = -1;

                for (let p of frames) {

                    let nextUse = pages.indexOf(p, currentIndex + 1);

                    if (nextUse === -1) {
                        victim = p;
                        break;
                    }

                    if (nextUse > farthest) {
                        farthest = nextUse;
                        victim = p;
                    }

                }

                let index = frames.indexOf(victim);
                frames[index] = page;

            }

            evictedPage = victim;

        }

    }

    lastUsed[page] = currentIndex;

    currentIndex++;

    showFrames();

    document.getElementById("currentStep").innerText =
        "Step " + currentIndex +
        " | Page: " + page +
        " | Status: " + status;

    document.getElementById("pageMovement").innerHTML =
        "<strong>Status:</strong> " + status +
        "<br><strong>Inserted Page:</strong> " + insertedPage +
        "<br><strong>Evicted Page:</strong> " + evictedPage;

    document.getElementById("hits").innerText = hits;
    document.getElementById("faults").innerText = faults;

    history.push(
        "Step " + currentIndex +
        " | Page: " + page +
        " | " + status +
        " | Inserted: " + insertedPage +
        " | Evicted: " + evictedPage +
        " | Frames: " + frames.join(", ")
    );

    document.getElementById("stepHistory").innerHTML =
        history.map(item => "<p>" + item + "</p>").join("");

    if (currentIndex === pages.length) {

        document.getElementById("currentStep").innerText +=
            " | Simulation Completed!";

    }

}


// SHOW MEMORY FRAMES
function showFrames() {

    let display = "";

    for (let i = 0; i < frameCount; i++) {

        let page = frames[i] !== undefined ? frames[i] : "-";

        display += `
            <div class="frame">
                ${page}
            </div>
        `;

    }

    document.getElementById("memoryFrames").innerHTML = display;

}


// RESET SIMULATION
function resetSimulation() {

    pages = [];
    frames = [];
    currentIndex = 0;
    hits = 0;
    faults = 0;
    history = [];
    lastUsed = {};

    document.getElementById("hits").innerText = 0;
    document.getElementById("faults").innerText = 0;
    document.getElementById("total").innerText = 0;

    document.getElementById("memoryFrames").innerHTML =
        "Frames will appear here.";

    document.getElementById("currentStep").innerText =
        "Simulation Not Started";

    document.getElementById("pageMovement").innerText =
        "Page movement will appear here.";

    document.getElementById("stepHistory").innerHTML = "";

}


// COMPARE ALGORITHMS
function compareAlgorithms() {

    let input = document.getElementById("pages").value.trim();

    if (input === "") {
        alert("Please enter pages first!");
        return;
    }

    let pageList = input.split(/\s+/).map(Number);

    let count = Number(document.getElementById("frames").value);

    if (
        pageList.some(p => !Number.isInteger(p) || p < 0) ||
        !Number.isInteger(count) ||
        count < 1
    ) {
        alert("Please enter valid pages and frame count!");
        return;
    }

    let algorithms = ["FIFO", "LRU", "Optimal"];

    let results = [];

    algorithms.forEach(algo => {

        let result = calculatePerformance(pageList, count, algo);

        results.push({
            name: algo,
            hits: result.hits,
            faults: result.faults
        });

    });

    let table = `
        <table>
            <tr>
                <th>Algorithm</th>
                <th>Hits</th>
                <th>Faults</th>
            </tr>
    `;

    results.forEach(r => {

        table += `
            <tr>
                <td>${r.name}</td>
                <td>${r.hits}</td>
                <td>${r.faults}</td>
            </tr>
        `;

    });

    table += "</table>";

    let best = results.reduce((a, b) =>
        a.faults <= b.faults ? a : b
    );

    table += `
        <h3 style="color:#38bdf8; margin-top:20px;">
            Best Result: ${best.name}
        </h3>
        <p>Lowest Page Faults: ${best.faults}</p>
    `;

    document.getElementById("comparisonResults").innerHTML = table;

    let maxFaults = Math.max(
        ...results.map(r => r.faults),
        1
    );

    let graph = "";

    results.forEach(r => {

        let width = (r.faults / maxFaults) * 100;

        graph += `
            <div style="margin:20px 0;">

                <p>${r.name}: ${r.faults} Page Faults</p>

                <div style="
                    background:#334155;
                    height:25px;
                    border-radius:8px;
                    overflow:hidden;
                ">

                    <div style="
                        width:${width}%;
                        height:100%;
                        background:#06b6d4;
                    "></div>

                </div>

            </div>
        `;

    });

    document.getElementById("comparisonGraph").innerHTML = graph;

}


// CALCULATE PERFORMANCE
function calculatePerformance(pages, capacity, algo) {

    let memory = [];
    let hits = 0;
    let faults = 0;
    let lastUsed = {};

    for (let i = 0; i < pages.length; i++) {

        let page = pages[i];

        if (memory.includes(page)) {

            hits++;

        } else {

            faults++;

            if (memory.length < capacity) {

                memory.push(page);

            }

            else {

                let victim;

                // FIFO
                if (algo === "FIFO") {

                    victim = memory.shift();

                }

                // LRU
                else if (algo === "LRU") {

                    victim = memory.reduce((a, b) =>
                        lastUsed[a] < lastUsed[b] ? a : b
                    );

                    memory.splice(memory.indexOf(victim), 1);

                }

                // OPTIMAL
                else if (algo === "Optimal") {

                    let farthest = -1;

                    victim = memory[0];

                    for (let p of memory) {

                        let next = pages.indexOf(p, i + 1);

                        if (next === -1) {
                            victim = p;
                            break;
                        }

                        if (next > farthest) {
                            farthest = next;
                            victim = p;
                        }

                    }

                    memory.splice(memory.indexOf(victim), 1);

                }

                memory.push(page);

            }

        }

        lastUsed[page] = i;

    }

    return {
        hits: hits,
        faults: faults
    };

}