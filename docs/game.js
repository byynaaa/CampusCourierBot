
// =============================================
// CAMPUS COURIER BOT
// AUTONOMOUS PACKAGE DELIVERY GAME
// =============================================


// =============================================
// CANVAS AND DOM
// =============================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const algorithmSelect =
    document.getElementById("algorithmSelect");

const urgencyInput =
    document.getElementById("urgencyInput");

const congestionInput =
    document.getElementById("congestionInput");

const emptyLocation =
    document.getElementById("emptyLocation");

const locationDetails =
    document.getElementById("locationDetails");

const startButton =
    document.getElementById("startButton");

const resetButton =
    document.getElementById("resetButton");


// =============================================
// GAME CONFIGURATION
// =============================================

let MAP_SIZE = 15;
const TILE_SIZE = 50;

let START = [14, 0];
let START_NAME = "Delivery Depot";

const DIRECTIONS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
];

let DESTINATIONS = [];
let OBSTACLES = [];
let MEDIUM_TERRAIN = [];
let HIGH_TERRAIN = [];

let TERRAIN_COSTS = {
    rendah: 1,
    sedang: 3,
    tinggi: 5
};


// =============================================
// GAME STATE
// =============================================

let robotPosition = [...START];

let currentPath = [];
let exploredNodes = [];

let selectedDestination = null;

let isRunning = false;

let totalSteps = 0;
let totalCost = 0;
let totalExplored = 0;
let totalTime = 0;
let deliveredCount = 0;


// =============================================
// LOAD CONFIGURATION
// =============================================

async function loadConfiguration() {

    try {

        const response = await fetch("./config.json");

        if (!response.ok) {
            throw new Error("config.json tidak ditemukan");
        }

        const config = await response.json();

        if (
            !config.map_size ||
            !config.start ||
            !Array.isArray(config.destinations) ||
            !Array.isArray(config.obstacles)
        ) {
            throw new Error("Format config.json tidak valid");
        }

        MAP_SIZE = config.map_size;

        START = [...config.start.position];

        START_NAME = config.start.name;

        // Load destination and package data
        const destinationCodes = {
            "Gedung Rektorat": "RECT",
            "Kantin Kampus": "CANT",
            "Laboratorium": "LAB",
            "Asrama Mahasiswa": "DORM",
            "Perpustakaan": "LIB"
        };

        DESTINATIONS = config.destinations.map(item => ({

            name: item.name,

            code: destinationCodes[item.name] || "PKG",

            packageId: item.package.package_id,

            position: [...item.position],

            urgency: Number(item.package.urgency),

            congestion: Number(item.package.congestion),

            delivered: false,

            priority: 0

        }));

        // Load obstacles
        OBSTACLES = config.obstacles.map(
            position => [...position]
        );

        // Load terrain
        MEDIUM_TERRAIN = config.medium_terrain.map(
            position => [...position]
        );

        HIGH_TERRAIN = config.high_terrain.map(
            position => [...position]
        );

        TERRAIN_COSTS = config.terrain_costs;

        // Initialize canvas size
        canvas.width = MAP_SIZE * TILE_SIZE;
        canvas.height = MAP_SIZE * TILE_SIZE;

        robotPosition = [...START];

        updatePriorityList();
        updateMetrics();
        drawMap();

        console.log("Campus Courier Bot initialized");
        console.log("Map size:", MAP_SIZE);
        console.log("Starting point:", START);
        console.log("Destinations:", DESTINATIONS.length);

    } catch (error) {

        console.error("Configuration error:", error);

        alert(
            "Gagal membaca konfigurasi game: " +
            error.message +
            "\nPastikan config.json berada di folder docs"
        );
    }
}


// =============================================
// HELPER FUNCTIONS
// =============================================

function samePosition(a, b) {

    return (
        a[0] === b[0] &&
        a[1] === b[1]
    );
}


function positionKey(position) {

    return `${position[0]},${position[1]}`;
}


function inList(position, list) {

    return list.some(item =>
        samePosition(position, item)
    );
}


function getCenter(row, col) {

    return {
        x: col * TILE_SIZE + TILE_SIZE / 2,
        y: row * TILE_SIZE + TILE_SIZE / 2
    };
}


function isValidPosition(position) {

    const [row, col] = position;

    return (
        row >= 0 &&
        row < MAP_SIZE &&
        col >= 0 &&
        col < MAP_SIZE &&
        !inList(position, OBSTACLES)
    );
}


function wait(milliseconds) {

    return new Promise(resolve => {
        setTimeout(resolve, milliseconds);
    });
}


// =============================================
// FUZZY MEMBERSHIP FUNCTIONS
// =============================================

function membershipLow(value) {

    if (value <= 0) return 1;
    if (value >= 50) return 0;

    return (50 - value) / 50;
}


function membershipMedium(value) {

    if (value <= 0 || value >= 100) return 0;
    if (value <= 50) return value / 50;

    return (100 - value) / 50;
}


function membershipHigh(value) {

    if (value <= 50) return 0;
    if (value >= 100) return 1;

    return (value - 50) / 50;
}


// =============================================
// FUZZY LOGIC
// MAMDANI INFERENCE
// =============================================

function fuzzyPriority(urgency, congestion) {

    const urgencyLevels = {

        rendah: membershipLow(urgency),
        sedang: membershipMedium(urgency),
        tinggi: membershipHigh(urgency)

    };

    const congestionLevels = {

        rendah: membershipLow(congestion),
        sedang: membershipMedium(congestion),
        tinggi: membershipHigh(congestion)

    };


    // Nine fuzzy rules

    const rules = [

        ["tinggi", "rendah", "tinggi"],
        ["tinggi", "sedang", "tinggi"],
        ["tinggi", "tinggi", "sedang"],

        ["sedang", "rendah", "tinggi"],
        ["sedang", "sedang", "sedang"],
        ["sedang", "tinggi", "rendah"],

        ["rendah", "rendah", "sedang"],
        ["rendah", "sedang", "rendah"],
        ["rendah", "tinggi", "rendah"]

    ];


    // Rule inference

    const outputLevels = {

        rendah: 0,
        sedang: 0,
        tinggi: 0

    };


    for (const [u, c, result] of rules) {

        const strength = Math.min(
            urgencyLevels[u],
            congestionLevels[c]
        );

        outputLevels[result] = Math.max(
            outputLevels[result],
            strength
        );
    }


    // Defuzzification using Centroid

    let numerator = 0;
    let denominator = 0;

    for (let value = 0; value <= 100; value++) {

        const outputMembership = Math.max(

            Math.min(
                outputLevels.rendah,
                membershipLow(value)
            ),

            Math.min(
                outputLevels.sedang,
                membershipMedium(value)
            ),

            Math.min(
                outputLevels.tinggi,
                membershipHigh(value)
            )

        );

        numerator += value * outputMembership;
        denominator += outputMembership;

    }


    if (denominator === 0) return 0;

    return numerator / denominator;
}


// =============================================
// PRIORITY CATEGORY
// =============================================

function getPriorityCategory(score) {

    if (score < 40) return "Low";

    if (score < 60) return "Medium";

    return "High";
}


// =============================================
// SORT DELIVERY PRIORITY
// =============================================

function getSortedDestinations() {

    return DESTINATIONS

        .map(destination => {

            destination.priority = fuzzyPriority(
                destination.urgency,
                destination.congestion
            );

            return destination;

        })

        .sort((a, b) =>
            b.priority - a.priority
        );
}


// =============================================
// SELECT DELIVERY LOCATION
// =============================================

function selectDestination(destination) {

    if (isRunning) return;

    selectedDestination = destination;

    emptyLocation.hidden = true;
    locationDetails.hidden = false;

    document.getElementById(
        "selectedLocationName"
    ).textContent = destination.name;

    document.getElementById(
        "selectedPackageId"
    ).textContent = destination.packageId;

    document.getElementById(
        "packageStatus"
    ).textContent = destination.delivered
        ? "Delivered"
        : "Package Selected";

    urgencyInput.value = destination.urgency;

    congestionInput.value = destination.congestion;

    updateLocationSettings();

    drawMap();
}


// =============================================
// UPDATE PACKAGE SETTINGS
// =============================================

function updateLocationSettings() {

    if (!selectedDestination || isRunning) return;

    selectedDestination.urgency =
        Number(urgencyInput.value);

    selectedDestination.congestion =
        Number(congestionInput.value);

    document.getElementById(
        "urgencyValue"
    ).textContent = selectedDestination.urgency;

    document.getElementById(
        "congestionValue"
    ).textContent = selectedDestination.congestion;


    const priority = fuzzyPriority(
        selectedDestination.urgency,
        selectedDestination.congestion
    );


    document.getElementById(
        "priorityScore"
    ).textContent = priority.toFixed(2);


    document.getElementById(
        "priorityCategory"
    ).textContent =
        "Priority: " + getPriorityCategory(priority);


    updatePriorityList();

    drawMap();
}


// =============================================
// UPDATE PRIORITY LIST
// =============================================

function updatePriorityList() {

    const list =
        document.getElementById("priorityList");

    const sorted = getSortedDestinations();

    list.innerHTML = "";

    sorted.forEach((destination, index) => {

        const item = document.createElement("li");

        const status = destination.delivered
            ? " ✓ Delivered"
            : "";

        item.textContent =
            `${destination.name} — ` +
            `${destination.priority.toFixed(2)}` +
            status;

        list.appendChild(item);

    });
}


// =============================================
// DRAW GRASS
// =============================================

function drawGrass(row, col) {

    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;

    const shade = (row * 17 + col * 23) % 4;

    const colors = [

        "#79b85a",
        "#7fbd60",
        "#74ae54",
        "#83bd61"

    ];

    ctx.fillStyle = colors[shade];

    ctx.fillRect(
        x,
        y,
        TILE_SIZE,
        TILE_SIZE
    );

    ctx.fillStyle = "rgba(40, 90, 35, 0.15)";

    for (let i = 0; i < 4; i++) {

        const dx =
            (col * 13 + row * 7 + i * 11) % 44 + 3;

        const dy =
            (row * 19 + col * 5 + i * 9) % 44 + 3;

        ctx.fillRect(
            x + dx,
            y + dy,
            3,
            3
        );
    }
}


// =============================================
// DRAW TERRAIN
// =============================================

function drawTerrain(row, col, type) {

    const x = col * TILE_SIZE;
    const y = row * TILE_SIZE;

    if (type === "medium") {

        ctx.fillStyle = "#c5b58d";

        ctx.fillRect(
            x + 2,
            y + 2,
            46,
            46
        );

        ctx.strokeStyle = "#a18e69";
        ctx.lineWidth = 2;

        ctx.strokeRect(x + 5, y + 5, 18, 16);
        ctx.strokeRect(x + 25, y + 5, 18, 16);
        ctx.strokeRect(x + 5, y + 24, 18, 18);
        ctx.strokeRect(x + 25, y + 24, 18, 18);

    }

    if (type === "high") {

        ctx.fillStyle = "#a77a55";

        ctx.fillRect(
            x + 2,
            y + 2,
            46,
            46
        );

        ctx.strokeStyle = "#79553e";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.moveTo(x + 5, y + 16);
        ctx.lineTo(x + 45, y + 16);

        ctx.moveTo(x + 5, y + 32);
        ctx.lineTo(x + 45, y + 32);

        ctx.stroke();
    }
}


// =============================================
// DRAW OBSTACLE
// =============================================

function drawTree(row, col) {

    const { x, y } = getCenter(row, col);

    // Shadow

    ctx.fillStyle = "rgba(30, 65, 30, 0.3)";

    ctx.beginPath();

    ctx.ellipse(
        x + 4,
        y + 15,
        20,
        8,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Trunk

    ctx.fillStyle = "#80502e";

    ctx.fillRect(
        x - 5,
        y + 2,
        10,
        15
    );


    // Leaves

    ctx.fillStyle = "#367b3c";

    ctx.beginPath();
    ctx.arc(x, y - 5, 19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5b9e4e";

    ctx.beginPath();
    ctx.arc(x - 7, y - 10, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#79bd60";

    ctx.beginPath();
    ctx.arc(x + 5, y - 12, 8, 0, Math.PI * 2);
    ctx.fill();


    // Outline

    ctx.strokeStyle = "#286333";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(x, y - 5, 19, 0, Math.PI * 2);
    ctx.stroke();
}


// =============================================
// DRAW DELIVERY BUILDING
// =============================================

function drawBuilding(destination) {

    const [row, col] = destination.position;

    const { x, y } = getCenter(row, col);

    const isSelected =
        selectedDestination === destination;


    // Selection highlight

    if (isSelected) {

        ctx.fillStyle = "rgba(255, 220, 80, 0.25)";

        ctx.beginPath();
        ctx.arc(x, y - 2, 27, 0, Math.PI * 2);
        ctx.fill();

    }


    // Building shadow

    ctx.fillStyle = "rgba(30, 50, 30, 0.3)";

    ctx.fillRect(
        x - 19,
        y - 12,
        42,
        35
    );


    // Building body

    ctx.fillStyle = "#e6d8ae";

    ctx.fillRect(
        x - 18,
        y - 18,
        36,
        35
    );


    // Roof

    ctx.fillStyle = "#bd7550";

    ctx.beginPath();

    ctx.moveTo(x - 23, y - 17);
    ctx.lineTo(x, y - 33);
    ctx.lineTo(x + 23, y - 17);

    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#62452e";
    ctx.lineWidth = 2;
    ctx.stroke();


    // Windows

    ctx.fillStyle = "#83c6d9";

    ctx.fillRect(x - 13, y - 12, 8, 8);
    ctx.fillRect(x + 5, y - 12, 8, 8);


    // Door

    ctx.fillStyle = "#785039";

    ctx.fillRect(
        x - 5,
        y + 1,
        10,
        16
    );


    // Location label

    ctx.fillStyle = "#263b2b";

    ctx.fillRect(
        x - 22,
        y + 19,
        44,
        12
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        destination.code,
        x,
        y + 28
    );


    // Delivery completed icon

    if (destination.delivered) {

        ctx.fillStyle = "#2a8d48";

        ctx.beginPath();
        ctx.arc(x + 17, y - 22, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 12px Arial";

        ctx.fillText(
            "✓",
            x + 17,
            y - 18
        );
    }


    // Selected outline

    if (isSelected) {

        ctx.strokeStyle = "#ffe47a";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(x, y - 2, 25, 0, Math.PI * 2);
        ctx.stroke();
    }
}


// =============================================
// DRAW DELIVERY DEPOT
// =============================================

function drawDepot() {

    const { x, y } = getCenter(
        START[0],
        START[1]
    );


    // Shadow

    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";

    ctx.fillRect(
        x - 22,
        y - 12,
        46,
        35
    );


    // Depot body

    ctx.fillStyle = "#d8c49b";

    ctx.fillRect(
        x - 20,
        y - 19,
        40,
        35
    );


    // Roof

    ctx.fillStyle = "#9a6745";

    ctx.beginPath();

    ctx.moveTo(x - 24, y - 18);
    ctx.lineTo(x, y - 34);
    ctx.lineTo(x + 24, y - 18);

    ctx.closePath();
    ctx.fill();


    // Door

    ctx.fillStyle = "#69452e";

    ctx.fillRect(
        x - 6,
        y - 2,
        12,
        19
    );


    // Depot label

    ctx.fillStyle = "#263b2b";

    ctx.fillRect(
        x - 24,
        y + 19,
        48,
        13
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "DEPOT",
        x,
        y + 28
    );
}


// =============================================
// DRAW EXPLORED NODES
// =============================================

function drawExploredNodes() {

    exploredNodes.forEach(position => {

        const { x, y } = getCenter(
            position[0],
            position[1]
        );

        ctx.fillStyle = "rgba(55, 120, 220, 0.35)";

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();

    });
}


// =============================================
// DRAW ROUTE
// =============================================

function drawRoute() {

    if (currentPath.length < 2) return;


    // Main route line

    ctx.beginPath();

    currentPath.forEach((position, index) => {

        const point = getCenter(
            position[0],
            position[1]
        );

        if (index === 0) {

            ctx.moveTo(point.x, point.y);

        } else {

            ctx.lineTo(point.x, point.y);

        }

    });


    ctx.strokeStyle = "#f4cb45";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.stroke();


    // Route dots

    currentPath.forEach(position => {

        const { x, y } = getCenter(
            position[0],
            position[1]
        );

        ctx.fillStyle = "#fff0a1";

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();

    });
}


// =============================================
// DRAW DELIVERY ROBOT
// =============================================

function drawRobot() {

    const { x, y } = getCenter(
        robotPosition[0],
        robotPosition[1]
    );


    // Robot shadow

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";

    ctx.beginPath();

    ctx.ellipse(
        x,
        y + 12,
        16,
        7,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Wheels

    ctx.fillStyle = "#303840";

    ctx.fillRect(x - 17, y - 7, 5, 17);
    ctx.fillRect(x + 12, y - 7, 5, 17);


    // Robot body

    ctx.fillStyle = "#e1e8ed";

    ctx.fillRect(
        x - 13,
        y - 13,
        26,
        27
    );


    // Blue display

    ctx.fillStyle = "#3996c7";

    ctx.fillRect(
        x - 10,
        y - 10,
        20,
        16
    );


    // Eyes

    ctx.fillStyle = "#e5f8ff";

    ctx.fillRect(x - 6, y - 5, 4, 4);
    ctx.fillRect(x + 3, y - 5, 4, 4);


    // Antenna

    ctx.strokeStyle = "#d9e6ec";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(x, y - 13);
    ctx.lineTo(x, y - 20);

    ctx.stroke();


    ctx.fillStyle = "#efca57";

    ctx.beginPath();
    ctx.arc(x, y - 22, 3, 0, Math.PI * 2);
    ctx.fill();


    // Package carried by robot

    ctx.fillStyle = "#c78b4b";

    ctx.fillRect(
        x + 7,
        y - 17,
        12,
        11
    );

    ctx.strokeStyle = "#7c522f";

    ctx.strokeRect(
        x + 7,
        y - 17,
        12,
        11
    );
}


// =============================================
// DRAW COMPLETE MAP
// =============================================

function drawMap() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Grass and terrain

    for (let row = 0; row < MAP_SIZE; row++) {

        for (let col = 0; col < MAP_SIZE; col++) {

            const position = [row, col];

            drawGrass(row, col);

            if (inList(position, MEDIUM_TERRAIN)) {

                drawTerrain(
                    row,
                    col,
                    "medium"
                );

            }

            if (inList(position, HIGH_TERRAIN)) {

                drawTerrain(
                    row,
                    col,
                    "high"
                );

            }

        }
    }


    // Grid lines

    ctx.strokeStyle = "rgba(35, 75, 36, 0.18)";
    ctx.lineWidth = 1;

    for (let i = 0; i <= MAP_SIZE; i++) {

        const point = i * TILE_SIZE;

        ctx.beginPath();

        ctx.moveTo(point, 0);
        ctx.lineTo(point, canvas.height);

        ctx.stroke();


        ctx.beginPath();

        ctx.moveTo(0, point);
        ctx.lineTo(canvas.width, point);

        ctx.stroke();

    }


    // Search exploration and path

    drawExploredNodes();
    drawRoute();


    // Obstacles

    OBSTACLES.forEach(([row, col]) => {

        drawTree(row, col);

    });


    // Depot

    drawDepot();


    // Delivery destinations

    DESTINATIONS.forEach(destination => {

        drawBuilding(destination);

    });


    // Robot

    drawRobot();
}


// =============================================
// SELECT BUILDING BY CLICK
// =============================================

function getCanvasPosition(event) {

    const rect = canvas.getBoundingClientRect();

    return {

        x: (event.clientX - rect.left) *
            (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
            (canvas.height / rect.height)

    };
}


function findClickedDestination(x, y) {

    return DESTINATIONS.find(destination => {

        const center = getCenter(
            destination.position[0],
            destination.position[1]
        );

        return (
            x >= center.x - 27 &&
            x <= center.x + 27 &&
            y >= center.y - 38 &&
            y <= center.y + 33
        );

    });
}


canvas.addEventListener("click", event => {

    if (isRunning) return;

    const point = getCanvasPosition(event);

    const destination = findClickedDestination(
        point.x,
        point.y
    );

    if (destination) {

        selectDestination(destination);

    }

});


// =============================================
// MAP HOVER
// =============================================

canvas.addEventListener("mousemove", event => {

    if (isRunning) {

        canvas.style.cursor = "default";
        return;

    }

    const point = getCanvasPosition(event);

    const destination = findClickedDestination(
        point.x,
        point.y
    );

    canvas.style.cursor = destination
        ? "pointer"
        : "default";

});


// =============================================
// BREADTH FIRST SEARCH
// =============================================

function bfsSearch(start, goal) {

    const queue = [[start]];

    const visited = new Set([
        positionKey(start)
    ]);

    const explored = [];


    while (queue.length > 0) {

        const path = queue.shift();

        const current = path[path.length - 1];

        explored.push(current);


        if (samePosition(current, goal)) {

            return {
                path,
                explored
            };

        }


        for (const [dr, dc] of DIRECTIONS) {

            const neighbor = [

                current[0] + dr,
                current[1] + dc

            ];

            const key = positionKey(neighbor);


            if (
                !isValidPosition(neighbor) ||
                visited.has(key)
            ) {

                continue;

            }


            visited.add(key);

            queue.push([
                ...path,
                neighbor
            ]);

        }

    }


    return {
        path: null,
        explored
    };
}


// =============================================
// DEPTH FIRST SEARCH
// =============================================

function dfsSearch(start, goal) {

    const stack = [[start]];

    const visited = new Set([
        positionKey(start)
    ]);

    const explored = [];


    // Same direction ordering as Python DFS

    const directions = [

        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0]

    ];


    while (stack.length > 0) {

        const path = stack.pop();

        const current = path[path.length - 1];

        explored.push(current);


        if (samePosition(current, goal)) {

            return {
                path,
                explored
            };

        }


        for (const [dr, dc] of directions) {

            const neighbor = [

                current[0] + dr,
                current[1] + dc

            ];

            const key = positionKey(neighbor);


            if (
                !isValidPosition(neighbor) ||
                visited.has(key)
            ) {

                continue;

            }


            visited.add(key);

            stack.push([
                ...path,
                neighbor
            ]);

        }

    }


    return {
        path: null,
        explored
    };
}


// =============================================
// PATH COST
// =============================================

function getCellCost(position) {

    if (inList(position, HIGH_TERRAIN)) {

        return TERRAIN_COSTS.tinggi;

    }

    if (inList(position, MEDIUM_TERRAIN)) {

        return TERRAIN_COSTS.sedang;

    }

    return TERRAIN_COSTS.rendah;
}


function calculatePathCost(path) {

    if (!path) return 0;

    return path.slice(1).reduce(

        (total, position) => {

            return total + getCellCost(position);

        },

        0

    );
}


// =============================================
// UPDATE JOURNEY METRICS
// =============================================

function updateMetrics() {

    document.getElementById(
        "deliveredPackages"
    ).textContent =
        `${deliveredCount} / ${DESTINATIONS.length}`;


    document.getElementById(
        "totalSteps"
    ).textContent = totalSteps;


    document.getElementById(
        "totalCost"
    ).textContent = totalCost;


    document.getElementById(
        "exploredNodes"
    ).textContent = totalExplored;


    document.getElementById(
        "executionTime"
    ).textContent =
        totalTime.toFixed(3) + " ms";
}


// =============================================
// ANIMATION
// =============================================

async function moveRobot(path, explored) {

    currentPath = path;

    exploredNodes = explored;

    drawMap();

    // Display explored nodes and route

    await wait(500);


    // Move robot one grid cell at a time

    for (let i = 1; i < path.length; i++) {

        robotPosition = [...path[i]];

        drawMap();

        await wait(110);

    }

}


// =============================================
// RESET METRICS
// =============================================

function clearMetrics() {

    totalSteps = 0;

    totalCost = 0;

    totalExplored = 0;

    totalTime = 0;

    deliveredCount = 0;

    updateMetrics();

}


// =============================================
// LOCK USER CONTROLS
// =============================================

function setControlsDisabled(disabled) {

    startButton.disabled = disabled;

    resetButton.disabled = disabled;

    algorithmSelect.disabled = disabled;

    urgencyInput.disabled = disabled;

    congestionInput.disabled = disabled;

}


// =============================================
// START DELIVERY
// =============================================

async function startDelivery() {

    if (isRunning) return;

    if (DESTINATIONS.length === 0) {

        alert("Tidak ada lokasi pengiriman");

        return;

    }


    isRunning = true;

    setControlsDisabled(true);

    startButton.textContent =
        "DELIVERY IN PROGRESS...";


    try {

        // Reset delivery status

        DESTINATIONS.forEach(destination => {

            destination.delivered = false;

        });


        // Reset robot position and metrics

        robotPosition = [...START];

        currentPath = [];

        exploredNodes = [];

        clearMetrics();


        // Calculate fuzzy priority

        const sortedDestinations =
            getSortedDestinations();

        updatePriorityList();

        drawMap();


        // Select search algorithm

        const algorithm =
            algorithmSelect.value === "bfs"
                ? bfsSearch
                : dfsSearch;


        let currentPosition = [...START];


        // =================================
        // DELIVER ALL PACKAGES
        // =================================

        for (const destination of sortedDestinations) {

            document.getElementById(
                "currentDestination"
            ).textContent =
                "Searching: " + destination.name;


            // Search start time

            const searchStart = performance.now();


            // Execute search

            const result = algorithm(

                currentPosition,

                destination.position

            );


            // Search duration

            const searchTime =
                performance.now() - searchStart;


            totalTime += searchTime;


            // Validate search result

            if (!result.path) {

                throw new Error(
                    "Jalur menuju " +
                    destination.name +
                    " tidak ditemukan"
                );

            }


            const steps =
                result.path.length - 1;

            const cost =
                calculatePathCost(result.path);


            // Update statistics

            totalSteps += steps;

            totalCost += cost;

            totalExplored += result.explored.length;

            updateMetrics();


            // Animate robot

            await moveRobot(
                result.path,
                result.explored
            );


            // Update delivery status

            destination.delivered = true;

            deliveredCount++;


            if (
                selectedDestination &&
                selectedDestination.name === destination.name
            ) {

                document.getElementById(
                    "packageStatus"
                ).textContent = "Delivered";

            }


            // Update current position

            currentPosition = [
                ...destination.position
            ];


            updatePriorityList();

            updateMetrics();

            drawMap();


            document.getElementById(
                "currentDestination"
            ).textContent =
                destination.name + " — Delivered";


            await wait(350);

        }


        // =================================
        // RETURN TO DELIVERY DEPOT
        // =================================

        document.getElementById(
            "currentDestination"
        ).textContent =
            "Returning to Delivery Depot";


        const returnStart = performance.now();


        const returnResult = algorithm(

            currentPosition,

            START

        );


        totalTime +=
            performance.now() - returnStart;


        if (!returnResult.path) {

            throw new Error(
                "Robot gagal menemukan jalur kembali ke depot"
            );

        }


        totalSteps +=
            returnResult.path.length - 1;


        totalCost +=
            calculatePathCost(returnResult.path);


        totalExplored +=
            returnResult.explored.length;


        updateMetrics();


        await moveRobot(
            returnResult.path,
            returnResult.explored
        );


        // Final status

        document.getElementById(
            "currentDestination"
        ).textContent =
            "Delivery Completed — Returned to Depot";


        updatePriorityList();

        updateMetrics();

        startButton.textContent =
            "↻ RUN DELIVERY AGAIN";

    } catch (error) {

        console.error("Delivery error:", error);

        document.getElementById(
            "currentDestination"
        ).textContent =
            "Delivery Failed";


        startButton.textContent =
            "RETRY DELIVERY";

        alert(error.message);

    }


    isRunning = false;

    setControlsDisabled(false);

}


// =============================================
// RESET DELIVERY
// =============================================

function resetDelivery() {

    if (isRunning) return;


    // Return robot to depot

    robotPosition = [...START];

    currentPath = [];

    exploredNodes = [];


    // Reset delivery status

    DESTINATIONS.forEach(destination => {

        destination.delivered = false;

    });


    clearMetrics();


    // Reset information

    document.getElementById(
        "currentDestination"
    ).textContent = "-";


    if (selectedDestination) {

        document.getElementById(
            "packageStatus"
        ).textContent = "Package Selected";

    }


    updatePriorityList();

    updateMetrics();

    startButton.disabled = false;

    startButton.textContent =
        "▶ START DELIVERY";

    drawMap();

}


// =============================================
// INPUT EVENTS
// =============================================

urgencyInput.addEventListener(
    "input",
    updateLocationSettings
);


congestionInput.addEventListener(
    "input",
    updateLocationSettings
);


// =============================================
// BUTTON EVENTS
// =============================================

startButton.addEventListener(
    "click",
    startDelivery
);


resetButton.addEventListener(
    "click",
    resetDelivery
);


// =============================================
// INITIALIZE GAME
// =============================================

loadConfiguration();
