// =======================================
// TYPESPRINT - ADVANCED TYPING SPEED TEST
// =======================================


// HTML Elements

const paragraphElement =
    document.getElementById("paragraph");

const typingInput =
    document.getElementById("typingInput");

const timeElement =
    document.getElementById("time");

const wpmElement =
    document.getElementById("wpm");

const accuracyElement =
    document.getElementById("accuracy");

const mistakesElement =
    document.getElementById("mistakes");

const progressBar =
    document.getElementById("progressBar");

const resultsSection =
    document.getElementById("resultsSection");


// =======================================
// PARAGRAPHS
// =======================================

const paragraphs = {

    easy: [

        "The quick brown fox jumps over the lazy dog.",

        "Practice typing every day to improve your speed.",

        "Learning new skills requires patience and practice.",

        "The sun shines brightly in the clear blue sky."

    ],

    medium: [

        "JavaScript is a popular programming language used to create interactive websites.",

        "Typing speed and accuracy are important skills for students and developers.",

        "Regular practice helps improve concentration and increases productivity.",

        "Modern technology continues to change the way people communicate and work."

    ],

    hard: [

        "Programming requires logical thinking, problem-solving skills, and consistent practice.",

        "The software development process includes planning, coding, testing, and deployment.",

        "Artificial intelligence, machine learning, and cloud computing are transforming technology.",

        "A successful developer must understand algorithms, debugging techniques, and efficient coding practices."

    ]

};


// =======================================
// VARIABLES
// =======================================

let paragraph = "";

let timer = null;

let duration = 60;

let timeLeft = 60;

let startTime = null;

let elapsedSeconds = 0;

let testStarted = false;

let testFinished = false;

let finalResult = null;


// =======================================
// LOAD RANDOM PARAGRAPH
// =======================================

function loadParagraph() {

    const difficulty =
        document.getElementById("difficulty").value;

    const selectedParagraphs =
        paragraphs[difficulty];

    const randomIndex =
        Math.floor(
            Math.random() * selectedParagraphs.length
        );

    paragraph = selectedParagraphs[randomIndex];

    displayParagraph();

}


// =======================================
// DISPLAY PARAGRAPH
// =======================================

function displayParagraph() {

    paragraphElement.innerHTML = "";

    paragraph.split("").forEach(character => {

        const span = document.createElement("span");

        span.textContent = character;

        paragraphElement.appendChild(span);

    });

}


// =======================================
// START TIMER
// =======================================

function startTimer() {

    if (testStarted || testFinished) {
        return;
    }

    testStarted = true;

    startTime = Date.now();

    timer = setInterval(() => {

        const milliseconds =
            Date.now() - startTime;

        elapsedSeconds =
            Math.min(duration, milliseconds / 1000);

        timeLeft =
            Math.max(0, Math.ceil(duration - elapsedSeconds));

        timeElement.textContent = timeLeft;

        updateStats();

        if (elapsedSeconds >= duration) {

            finishTest();

        }

    }, 100);

}


// =======================================
// INPUT EVENT
// =======================================

typingInput.addEventListener("input", () => {

    if (testFinished) {
        return;
    }

    if (!testStarted && typingInput.value.length > 0) {

        startTimer();

    }

    if (!testStarted) {
        return;
    }

    updateStats();

    highlightCharacters();

    updateProgress();

    if (typingInput.value.length >= paragraph.length) {

        finishTest();

    }

});


// Prevent copy-paste into the typing area.

typingInput.addEventListener("paste", event => {

    event.preventDefault();

});

typingInput.addEventListener("drop", event => {

    event.preventDefault();

});


// =======================================
// CALCULATE MISTAKES
// =======================================

function calculateMistakes() {

    const typedText = typingInput.value;

    let mistakes = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (typedText[i] !== paragraph[i]) {

            mistakes++;

        }

    }

    return mistakes;

}


// =======================================
// CALCULATE ACCURACY
// =======================================

function calculateAccuracy() {

    const typedText = typingInput.value;

    if (typedText.length === 0) {
        return 100;
    }

    const mistakes = calculateMistakes();

    const correctCharacters =
        typedText.length - mistakes;

    const accuracy =
        (correctCharacters / typedText.length) * 100;

    return Math.max(0, accuracy);

}


// =======================================
// CALCULATE WPM
// =======================================

function calculateWPM() {

    const typedText = typingInput.value;

    const mistakes = calculateMistakes();

    const correctCharacters =
        typedText.length - mistakes;

    const elapsedMinutes =
        elapsedSeconds / 60;

    if (elapsedMinutes <= 0) {
        return 0;
    }

    // Standard typing calculation:
    // Five correct characters count as one word.

    const words =
        correctCharacters / 5;

    const wpm =
        words / elapsedMinutes;

    return Math.max(0, Math.round(wpm));

}


// =======================================
// UPDATE LIVE STATISTICS
// =======================================

function updateStats() {

    if (!testStarted) {
        return;
    }

    elapsedSeconds =
        Math.min(duration, (Date.now() - startTime) / 1000);

    const wpm = calculateWPM();

    const accuracy = calculateAccuracy();

    const mistakes = calculateMistakes();

    wpmElement.textContent = wpm;

    accuracyElement.textContent =
        accuracy.toFixed(1) + "%";

    mistakesElement.textContent = mistakes;

}


// =======================================
// HIGHLIGHT CHARACTERS
// =======================================

function highlightCharacters() {

    const typedText = typingInput.value;

    const characters =
        paragraphElement.querySelectorAll("span");

    characters.forEach((span, index) => {

        span.classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (index < typedText.length) {

            if (typedText[index] === paragraph[index]) {

                span.classList.add("correct");

            } else {

                span.classList.add("incorrect");

            }

        } else if (index === typedText.length) {

            span.classList.add("current");

        }

    });

}


// =======================================
// UPDATE PROGRESS BAR
// =======================================

function updateProgress() {

    const typedLength =
        typingInput.value.length;

    const totalLength =
        paragraph.length;

    if (totalLength === 0) {
        return;
    }

    const progress =
        Math.min(100, (typedLength / totalLength) * 100);

    progressBar.style.width =
        progress + "%";

}


// =======================================
// FINISH TEST
// =======================================

function finishTest() {

    if (testFinished) {
        return;
    }

    if (!testStarted) {
        return;
    }

    clearInterval(timer);

    elapsedSeconds =
        Math.min(
            duration,
            (Date.now() - startTime) / 1000
        );

    timeLeft =
        Math.max(0, Math.ceil(duration - elapsedSeconds));

    timeElement.textContent = timeLeft;

    testFinished = true;

    typingInput.disabled = true;

    updateStats();

    const wpm = calculateWPM();

    const accuracy = calculateAccuracy();

    const mistakes = calculateMistakes();

    finalResult = {

        wpm: wpm,

        accuracy: Number(accuracy.toFixed(2)),

        mistakes: mistakes,

        elapsedTime: Number(elapsedSeconds.toFixed(2)),

        date: new Date().toLocaleString()

    };

    displayResults();

    saveScore();

}


// =======================================
// DISPLAY FINAL RESULTS
// =======================================

function displayResults() {

    if (!finalResult) {
        return;
    }

    document.getElementById("finalWPM")
        .textContent = finalResult.wpm;

    document.getElementById("finalAccuracy")
        .textContent =
        finalResult.accuracy.toFixed(1) + "%";

    document.getElementById("finalMistakes")
        .textContent = finalResult.mistakes;

    document.getElementById("elapsedTime")
        .textContent =
        finalResult.elapsedTime.toFixed(1) + "s";

    resultsSection.hidden = false;

    resultsSection.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// =======================================
// SAVE SCORES IN LOCAL STORAGE
// =======================================

function saveScore() {

    if (!finalResult) {
        return;
    }

    let history = [];

    try {

        history = JSON.parse(
            localStorage.getItem("typingHistory") || "[]"
        );

        if (!Array.isArray(history)) {
            history = [];
        }

        history.unshift(finalResult);

        history = history.slice(0, 20);

        localStorage.setItem(
            "typingHistory",
            JSON.stringify(history)
        );

    } catch (error) {

        console.error("Cannot save score:", error);

    }

    displayHistory();

}


// =======================================
// DISPLAY SCORE HISTORY
// =======================================

function displayHistory() {

    let history = [];

    try {

        history = JSON.parse(
            localStorage.getItem("typingHistory") || "[]"
        );

        if (!Array.isArray(history)) {
            history = [];
        }

    } catch (error) {

        history = [];

    }

    const historyTable =
        document.getElementById("historyTable");

    historyTable.innerHTML = "";

    if (history.length === 0) {

        const row = historyTable.insertRow();

        const cell = row.insertCell();

        cell.colSpan = 5;

        cell.textContent = "No previous scores found.";

        return;

    }

    history.forEach(score => {

        const row = historyTable.insertRow();

        const values = [

            score.date,

            score.wpm,

            Number(score.accuracy).toFixed(1) + "%",

            score.mistakes,

            Number(score.elapsedTime).toFixed(1) + "s"

        ];

        values.forEach(value => {

            const cell = row.insertCell();

            cell.textContent = value;

        });

    });

}


// =======================================
// CLEAR SCORE HISTORY
// =======================================

function clearHistory() {

    if (confirm("Do you want to clear all previous scores?")) {

        localStorage.removeItem("typingHistory");

        displayHistory();

    }

}


// =======================================
// RESET TEST
// =======================================

function resetTest() {

    clearInterval(timer);

    duration = Number(
        document.getElementById("duration").value
    );

    timeLeft = duration;

    elapsedSeconds = 0;

    startTime = null;

    testStarted = false;

    testFinished = false;

    finalResult = null;

    typingInput.value = "";

    typingInput.disabled = false;

    timeElement.textContent = duration;

    wpmElement.textContent = "0";

    accuracyElement.textContent = "100%";

    mistakesElement.textContent = "0";

    progressBar.style.width = "0%";

    resultsSection.hidden = true;

    loadParagraph();

    highlightCharacters();

    typingInput.focus();

}


// =======================================
// NEW PARAGRAPH
// =======================================

function newParagraph() {

    resetTest();

}


// =======================================
// DARK MODE
// =======================================

function toggleTheme() {

    document.body.classList.toggle("dark");

    const darkMode =
        document.body.classList.contains("dark");

    const themeBtn =
        document.getElementById("themeBtn");

    themeBtn.textContent = darkMode
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem(
        "darkMode",
        darkMode ? "true" : "false"
    );

}


// =======================================
// LOAD SAVED THEME
// =======================================

function loadTheme() {

    const darkMode =
        localStorage.getItem("darkMode");

    if (darkMode === "true") {

        document.body.classList.add("dark");

        document.getElementById("themeBtn")
            .textContent = "☀️ Light Mode";

    }

}


// =======================================
// INITIALIZE WEBSITE
// =======================================

function initializeWebsite() {

    loadTheme();

    resetTest();

    displayHistory();

}


// Start application

initializeWebsite();