// Game Variables
let score = 0;
let timeLeft = 15;
let timerInterval;
let currentRecipe = [];
let playerMix = [];

// Coffee Recipes map
const recipes = {
    "Black Coffee": ["Beans"],
    "Latte": ["Beans", "Milk"],
    "Caramel Macchiato": ["Beans", "Milk", "Syrup"]
};

// DOM Elements
const orderDisplay = document.getElementById("order-display");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");
const dropZone = document.getElementById("drop-zone");
const startBtn = document.getElementById("start-btn");
const mixDisplay = document.getElementById("mix-display");
const draggables = document.querySelectorAll(".draggable");

// Start Game
function startGame() {
    score = 0;
    timeLeft = 15;
    scoreDisplay.innerText = score;
    timerDisplay.innerText = timeLeft;
    startBtn.disabled = true;
    startBtn.classList.add("opacity-50", "cursor-not-allowed");
    
    playerMix = [];
    updateMixDisplay();
    nextOrder();

    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

// Generate Next Order
function nextOrder() {
    const recipeNames = Object.keys(recipes);
    const randomDrink = recipeNames[Math.floor(Math.random() * recipeNames.length)];
    currentRecipe = recipes[randomDrink];
    
    orderDisplay.innerText = `Make: ${randomDrink} (${currentRecipe.join(" + ")})`;
    playerMix = []; // Reset cup for new order
    updateMixDisplay();
}

// End Game
function endGame() {
    orderDisplay.innerText = `Time's Up! Final Score: ${score}`;
    startBtn.disabled = false;
    startBtn.classList.remove("opacity-50", "cursor-not-allowed");
    startBtn.innerText = "Play Again";
    dropZone.innerText = "Game Over";
}

// Update UI for what is currently in the cup
function updateMixDisplay() {
    mixDisplay.innerText = playerMix.length > 0 ? "In Cup: " + playerMix.join(" + ") : "Cup is empty";
}

// Check if the current mix matches the target recipe
function checkOrder() {
    // If the arrays are the same length, check for a match
    if (playerMix.length === currentRecipe.length) {
        // Simple comparison assuming order matters, which it does for simplicity here
        let isCorrect = playerMix.every((val, index) => val === currentRecipe[index]);
        
        if (isCorrect) {
            score++;
            scoreDisplay.innerText = score;
            dropZone.innerText = "Perfect! ✓";
            dropZone.classList.add("bg-green-100");
            setTimeout(() => {
                dropZone.classList.remove("bg-green-100");
                dropZone.innerText = "Drag items here";
                nextOrder();
            }, 500);
        } else {
            // Wrong ingredients
            dropZone.innerText = "Wrong Mix! ✗";
            dropZone.classList.add("bg-red-100");
            setTimeout(() => {
                dropZone.classList.remove("bg-red-100");
                dropZone.innerText = "Drag items here";
                playerMix = []; // Empty the cup
                updateMixDisplay();
            }, 500);
        }
    } else if (playerMix.length > currentRecipe.length) {
        // Spilled/Too many ingredients
        playerMix = [];
        updateMixDisplay();
        dropZone.innerText = "Too many items! Cup emptied.";
        setTimeout(() => { dropZone.innerText = "Drag items here"; }, 800);
    }
}

// --- Drag and Drop Event Listeners ---

draggables.forEach(draggable => {
    draggable.addEventListener("dragstart", (e) => {
        if(timeLeft <= 0 || startBtn.disabled === false) {
            e.preventDefault(); // Prevent dragging if game isn't running
            return; 
        }
        draggable.classList.add("dragging");
        // DataTransfer is required for Firefox to allow dragging
        e.dataTransfer.setData("text/plain", draggable.dataset.ingredient); 
    });

    draggable.addEventListener("dragend", () => {
        draggable.classList.remove("dragging");
    });
});

dropZone.addEventListener("dragover", e => {
    e.preventDefault(); // Necessary to allow dropping
    dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
});

dropZone.addEventListener("drop", e => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    
    if (timeLeft <= 0 || startBtn.disabled === false) return; // Prevent drops outside game time

    // Get the dragged ingredient
    const ingredient = e.dataTransfer.getData("text/plain");
    
    if (ingredient) {
        playerMix.push(ingredient);
        updateMixDisplay();
        checkOrder();
    }
});

// Bind Start Button
startBtn.addEventListener("click", startGame);