
"use strict";

/* ============================================================
   CHEMNOVA X — CINEMATIC WELCOME EXPERIENCE
   Scientific Presentation & Interaction Engine
   Designed & Developed by Sabarish P
   ============================================================ */


/* -------------------- CONFIGURATION -------------------- */

const CONFIG = {
    platformURL: "https://ssabareesh925-code.github.io/chemnova-x/",

    particleCount: 100,
    connectionDistance: 125,
    particleSpeed: 0.35,

    audioVolume: 0.55,

    animationFPS: 60,

    enableParticles: true,
    enableKeyboard: true,
    enableFullscreen: true
};


/* -------------------- DOM ELEMENTS -------------------- */

const DOM = {
    canvas: document.getElementById("universe"),

    screens: [...document.querySelectorAll(".screen")],

    progressSegments: [
        ...document.querySelectorAll(".progress-segment")
    ],

    opening: document.getElementById("opening"),

    startButton: document.getElementById("startExperience"),

    nextButton: document.getElementById("nextBtn"),

    backButton: document.getElementById("backBtn"),

    enterButton: document.getElementById("enterPlatform"),

    fullscreenButton: document.getElementById("fullscreenBtn"),

    soundButton: document.getElementById("soundBtn"),

    currentScreen: document.getElementById("screenCurrent"),

    audio: document.getElementById("welcomeAudio")
};


/* -------------------- APPLICATION STATE -------------------- */

const STATE = {
    currentScreen: 0,

    totalScreens: DOM.screens.length,

    experienceStarted: false,

    isMusicPlaying: false,

    soundEnabled: true,

    isFullscreen: false,

    animationRunning: true,

    particles: [],

    canvasWidth: 0,

    canvasHeight: 0
};


/* ============================================================
   01. VALIDATION
   ============================================================ */

function validateElements() {

    const required = [
        DOM.canvas,
        DOM.opening,
        DOM.startButton,
        DOM.nextButton,
        DOM.backButton,
        DOM.enterButton,
        DOM.fullscreenButton,
        DOM.soundButton,
        DOM.currentScreen,
        DOM.audio
    ];

    const missing = required.filter(element => !element);

    if (missing.length > 0) {
        console.error(
            "ChemNova X: Required HTML elements are missing.",
            missing
        );

        return false;
    }

    if (STATE.totalScreens === 0) {
        console.error("ChemNova X: No presentation screens found.");
        return false;
    }

    return true;
}


/* ============================================================
   02. CINEMATIC SCREEN ENGINE
   ============================================================ */

function showScreen(index) {

    if (
        index < 0 ||
        index >= STATE.totalScreens
    ) {
        return;
    }

    STATE.currentScreen = index;

    DOM.screens.forEach((screen, i) => {

        const active = i === index;

        screen.classList.toggle("active", active);

        screen.setAttribute(
            "aria-hidden",
            active ? "false" : "true"
        );

    });

    DOM.progressSegments.forEach((segment, i) => {

        segment.classList.toggle(
            "active",
            i <= index
        );

    });

    DOM.currentScreen.textContent =
        String(index + 1).padStart(2, "0");

    DOM.backButton.disabled = index === 0;

    DOM.nextButton.style.display =
        index === STATE.totalScreens - 1
            ? "none"
            : "inline-block";

    console.log(
        `ChemNova X: Screen ${index + 1}/${STATE.totalScreens}`
    );
}


function nextScreen() {

    if (STATE.currentScreen < STATE.totalScreens - 1) {
        showScreen(STATE.currentScreen + 1);
    }

}


function previousScreen() {

    if (STATE.currentScreen > 0) {
        showScreen(STATE.currentScreen - 1);
    }

}


function firstScreen() {
    showScreen(0);
}


function lastScreen() {
    showScreen(STATE.totalScreens - 1);
}


/* ============================================================
   03. BACKGROUND MUSIC ENGINE
   Two-minute BGM | Continuous Loop
   ============================================================ */

function configureAudio() {

    const audio = DOM.audio;

    if (!audio) return;

    audio.loop = true;
    audio.volume = CONFIG.audioVolume;
    audio.preload = "auto";

    audio.addEventListener("play", () => {

        STATE.isMusicPlaying = true;

        updateSoundButton();

    });

    audio.addEventListener("pause", () => {

        STATE.isMusicPlaying = false;

        updateSoundButton();

    });

    audio.addEventListener("error", () => {

        STATE.isMusicPlaying = false;

        console.warn(
            "ChemNova X BGM could not load. Check assets/chemnova-bgm.mp3."
        );

        updateSoundButton();

    });

}


async function startMusic() {

    if (!STATE.soundEnabled) return;

    try {

        await DOM.audio.play();

        STATE.isMusicPlaying = true;

        updateSoundButton();

        console.log("ChemNova X: Background music started.");

    } catch (error) {

        STATE.isMusicPlaying = false;

        console.warn(
            "Audio playback blocked or file unavailable:",
            error
        );

        updateSoundButton();

    }

}


function pauseMusic() {

    DOM.audio.pause();

    STATE.isMusicPlaying = false;

    updateSoundButton();

}


function toggleSound() {

    STATE.soundEnabled = !STATE.soundEnabled;

    if (STATE.soundEnabled) {

        startMusic();

    } else {

        pauseMusic();

    }

    updateSoundButton();

}


function updateSoundButton() {

    if (!DOM.soundButton) return;

    DOM.soundButton.textContent =
        STATE.soundEnabled ? "♪" : "♪̸";

    DOM.soundButton.setAttribute(
        "aria-label",
        STATE.soundEnabled ? "Mute music" : "Enable music"
    );

    DOM.soundButton.title =
        STATE.soundEnabled ? "Mute music" : "Enable music";

}


/* ============================================================
   04. EXPERIENCE INITIALISATION
   ============================================================ */

async function initialiseExperience() {

    if (STATE.experienceStarted) return;

    STATE.experienceStarted = true;

    DOM.startButton.disabled = true;

    DOM.startButton.textContent = "INITIALISING...";

    /*
       Start music after the user's button interaction.
       The browser allows audio playback from this action.
    */

    startMusic();

    /*
       Reveal the presentation.
    */

    DOM.opening.classList.add("hidden");

    showScreen(0);

    document.body.classList.add("experience-active");

    console.log("ChemNova X cinematic experience initialised.");

}


/* ============================================================
   05. FULLSCREEN ENGINE
   ============================================================ */

async function toggleFullscreen() {

    if (!CONFIG.enableFullscreen) return;

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

            STATE.isFullscreen = true;

        } else {

            await document.exitFullscreen();

            STATE.isFullscreen = false;

        }

    } catch (error) {

        console.warn(
            "ChemNova X: Fullscreen is unavailable.",
            error
        );

    }

}


function handleFullscreenChange() {

    STATE.isFullscreen = Boolean(document.fullscreenElement);

    DOM.fullscreenButton.textContent =
        STATE.isFullscreen ? "⛶" : "⛶";

}


/* ============================================================
   06. KEYBOARD NAVIGATION
   ============================================================ */

function handleKeyboard(event) {

    if (!CONFIG.enableKeyboard) return;

    if (!STATE.experienceStarted) return;

    const target = event.target;

    if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
    ) {
        return;
    }

    switch (event.key) {

        case "ArrowRight":
        case "PageDown":

            event.preventDefault();

            nextScreen();

            break;


        case "ArrowLeft":
        case "PageUp":

            event.preventDefault();

            previousScreen();

            break;


        case "Home":

            event.preventDefault();

            firstScreen();

            break;


        case "End":

            event.preventDefault();

            lastScreen();

            break;


        case "f":
        case "F":

            event.preventDefault();

            toggleFullscreen();

            break;


        case "m":
        case "M":

            toggleSound();

            break;

    }

}


/* ============================================================
   07. FINAL PLATFORM ENTRY
   ============================================================ */

function enterPlatform() {

    if (!DOM.enterButton) return;

    DOM.enterButton.disabled = true;

    DOM.enterButton.innerHTML =
        "OPENING CHEMNOVA X...";

    DOM.enterButton.style.opacity = "0.7";

    console.log("ChemNova X: Opening main learning platform.");

    window.location.assign(CONFIG.platformURL);

}


/* ============================================================
   08. MOLECULAR PARTICLE SYSTEM
   ============================================================ */

const canvas = DOM.canvas;

const ctx = canvas ? canvas.getContext("2d") : null;


function resizeCanvas() {

    if (!canvas || !ctx) return;

    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    STATE.canvasWidth = window.innerWidth;

    STATE.canvasHeight = window.innerHeight;

    canvas.width = STATE.canvasWidth * ratio;

    canvas.height = STATE.canvasHeight * ratio;

    canvas.style.width =
        STATE.canvasWidth + "px";

    canvas.style.height =
        STATE.canvasHeight + "px";

    ctx.setTransform(
        ratio,
        0,
        0,
        ratio,
        0,
        0
    );

    createParticles();

}


function createParticles() {

    STATE.particles = [];

    if (!CONFIG.enableParticles) return;

    const amount = Math.min(
        CONFIG.particleCount,
        Math.floor(
            (STATE.canvasWidth * STATE.canvasHeight) / 11000
        )
    );

    for (let i = 0; i < amount; i++) {

        STATE.particles.push({

            x: Math.random() * STATE.canvasWidth,

            y: Math.random() * STATE.canvasHeight,

            vx: (Math.random() - 0.5) * CONFIG.particleSpeed,

            vy: (Math.random() - 0.5) * CONFIG.particleSpeed,

            radius: Math.random() * 1.6 + 0.5,

            alpha: Math.random() * 0.5 + 0.3

        });

    }

}


function updateParticles() {

    STATE.particles.forEach(particle => {

        particle.x += particle.vx;

        particle.y += particle.vy;

        if (
            particle.x < 0 ||
            particle.x > STATE.canvasWidth
        ) {
            particle.vx *= -1;
        }

        if (
            particle.y < 0 ||
            particle.y > STATE.canvasHeight
        ) {
            particle.vy *= -1;
        }

    });

}


function drawParticles() {

    if (!ctx) return;

    ctx.clearRect(
        0,
        0,
        STATE.canvasWidth,
        STATE.canvasHeight
    );

    const particles = STATE.particles;

    for (let i = 0; i < particles.length; i++) {

        const particle = particles[i];

        /*
           Draw molecular particle.
        */

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(100,232,255,${particle.alpha})`;

        ctx.shadowBlur = 9;

        ctx.shadowColor = "rgba(54,169,255,.4)";

        ctx.fill();

        ctx.shadowBlur = 0;


        /*
           Connect nearby molecular particles.
        */

        for (let j = i + 1; j < particles.length; j++) {

            const other = particles[j];

            const dx = particle.x - other.x;

            const dy = particle.y - other.y;

            const distance = Math.sqrt(
                dx * dx + dy * dy
            );

            if (distance < CONFIG.connectionDistance) {

                const opacity =
                    (1 - distance / CONFIG.connectionDistance) * 0.18;

                ctx.beginPath();

                ctx.moveTo(
                    particle.x,
                    particle.y
                );

                ctx.lineTo(
                    other.x,
                    other.y
                );

                ctx.strokeStyle =
                    `rgba(54,169,255,${opacity})`;

                ctx.lineWidth = 0.7;

                ctx.stroke();

            }

        }

    }

}


function animateUniverse() {

    if (!STATE.animationRunning) return;

    updateParticles();

    drawParticles();

    requestAnimationFrame(animateUniverse);

}


/* ============================================================
   09. VISIBILITY AND PERFORMANCE
   ============================================================ */

document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

        STATE.animationRunning = false;

        /*
           Keep BGM playing when the tab is hidden.
           The presentation music remains continuous.
        */

    } else {

        if (!STATE.animationRunning) {

            STATE.animationRunning = true;

            requestAnimationFrame(animateUniverse);

        }

    }

});


/* ============================================================
   10. EVENT REGISTRATION
   ============================================================ */

function registerEvents() {

    DOM.startButton.addEventListener(
        "click",
        initialiseExperience
    );

    DOM.nextButton.addEventListener(
        "click",
        nextScreen
    );

    DOM.backButton.addEventListener(
        "click",
        previousScreen
    );

    DOM.enterButton.addEventListener(
        "click",
        enterPlatform
    );

    DOM.soundButton.addEventListener(
        "click",
        toggleSound
    );

    DOM.fullscreenButton.addEventListener(
        "click",
        toggleFullscreen
    );

    document.addEventListener(
        "keydown",
        handleKeyboard
    );

    document.addEventListener(
        "fullscreenchange",
        handleFullscreenChange
    );

    window.addEventListener(
        "resize",
        resizeCanvas
    );

}


/* ============================================================
   11. APPLICATION STARTUP
   ============================================================ */

function bootChemNova() {

    if (!validateElements()) return;

    configureAudio();

    registerEvents();

    resizeCanvas();

    showScreen(0);

    animateUniverse();

    console.log(
        "%c CHEMNOVA X ",
        "background:#061a2d;color:#64e8ff;font-size:20px;font-weight:bold;padding:10px;"
    );

    console.log(
        "Scientific cinematic experience ready."
    );

}


/* START APPLICATION */

document.addEventListener(
    "DOMContentLoaded",
    bootChemNova
);

