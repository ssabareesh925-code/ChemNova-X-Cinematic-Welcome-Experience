
/* =========================================================
   CHEMNOVA X — CINEMATIC WELCOME ENGINE
   Scientific Particle System & Navigation
   Designed & Developed by Sabarish P
   ========================================================= */

"use strict";

/* ---------------- CONFIGURATION ---------------- */

const CHEMNOVA_CONFIG = {
    dashboardURL: "dashboard.html",
    particleCount: 95,
    particleSpeed: 0.35,
    connectionDistance: 125,
    transitionDuration: 1100
};

/* ---------------- ELEMENTS ---------------- */

const canvas = document.getElementById("particle-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const enterButton = document.getElementById("enter-btn");
const enterBottom = document.getElementById("enter-bottom");
const exploreButton = document.getElementById("explore-btn");
const featureSection = document.getElementById("features");

/* ---------------- PARTICLE SYSTEM ---------------- */

let particles = [];
let animationFrame = null;
let canvasWidth = 0;
let canvasHeight = 0;
let animationRunning = true;

const random = (min, max) =>
    Math.random() * (max - min) + min;

class Particle {
    constructor() {
        this.reset(true);
    }

    reset(initial = false) {
        this.x = random(0, canvasWidth);
        this.y = initial
            ? random(0, canvasHeight)
            : canvasHeight + random(5, 80);

        this.radius = random(0.7, 2.2);

        this.speedX = random(-0.25, 0.25);
        this.speedY = random(-0.45, -0.08);

        this.opacity = random(0.2, 0.8);

        this.color = Math.random() > 0.17
            ? "57, 169, 255"
            : "214, 180, 91";
    }

    update() {
        this.x += this.speedX * CHEMNOVA_CONFIG.particleSpeed;
        this.y += this.speedY * CHEMNOVA_CONFIG.particleSpeed;

        if (
            this.y < -10 ||
            this.x < -10 ||
            this.x > canvasWidth + 10
        ) {
            this.reset();
        }
    }

    draw() {
        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(${this.color}, ${this.opacity})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor =
            `rgba(${this.color}, 0.5)`;

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}

/* ---------------- CANVAS INITIALIZATION ---------------- */

function resizeCanvas() {
    if (!canvas || !ctx) return;

    const rect = canvas.parentElement.getBoundingClientRect();

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvasWidth = rect.width;
    canvasHeight = rect.height;

    canvas.width = canvasWidth * pixelRatio;
    canvas.height = canvasHeight * pixelRatio;

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    particles = Array.from(
        { length: CHEMNOVA_CONFIG.particleCount },
        () => new Particle()
    );
}

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const a = particles[i];
            const b = particles[j];

            const dx = a.x - b.x;
            const dy = a.y - b.y;

            const distance = Math.sqrt(
                dx * dx + dy * dy
            );

            if (distance < CHEMNOVA_CONFIG.connectionDistance) {
                const opacity =
                    (1 - distance / CHEMNOVA_CONFIG.connectionDistance) * 0.14;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);

                ctx.strokeStyle =
                    `rgba(67, 158, 255, ${opacity})`;

                ctx.lineWidth = 0.7;
                ctx.stroke();
            }
        }
    }
}

/* ---------------- ANIMATION LOOP ---------------- */

function animateParticles() {
    if (!ctx || !animationRunning) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    drawConnections();

    animationFrame = requestAnimationFrame(
        animateParticles
    );
}

function startParticles() {
    if (!ctx || animationRunning) return;

    animationRunning = true;
    animateParticles();
}

function stopParticles() {
    animationRunning = false;

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }
}

/* ---------------- EXPLORE EXPERIENCE ---------------- */

if (exploreButton && featureSection) {
    exploreButton.addEventListener("click", () => {
        featureSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
}

/* ---------------- CINEMATIC TRANSITION ---------------- */

let navigationStarted = false;

function enterChemNova() {
    if (navigationStarted) return;

    navigationStarted = true;

    const transition = document.createElement("div");

    transition.id = "chemnova-transition";

    Object.assign(transition.style, {
        position: "fixed",
        inset: "0",
        zIndex: "99999",
        background: "#030812",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: "0",
        transition: "opacity 0.8s ease",
        pointerEvents: "none"
    });

    transition.innerHTML = `
        <div style="
            font-family:Orbitron,sans-serif;
            font-size:clamp(27px,6vw,65px);
            font-weight:900;
            letter-spacing:5px;
            color:#eaf5ff;
            text-align:center;
            text-shadow:0 0 30px rgba(57,169,255,.55);
        ">
            CHEM<span style="color:#39a9ff">NOVA</span>
            <span style="color:#d6b45b">X</span>
        </div>

        <div style="
            width:180px;
            height:2px;
            margin-top:28px;
            background:linear-gradient(
                90deg,
                transparent,
                #39a9ff,
                #d6b45b,
                transparent
            );
        "></div>

        <div style="
            margin-top:25px;
            color:#9bbbdc;
            font-family:Rajdhani,sans-serif;
            font-size:13px;
            letter-spacing:5px;
        ">
            INITIALIZING SCIENTIFIC EXPERIENCE
        </div>
    `;

    document.body.appendChild(transition);

    requestAnimationFrame(() => {
        transition.style.opacity = "1";
    });

    setTimeout(() => {
        window.location.assign(
            CHEMNOVA_CONFIG.dashboardURL
        );
    }, CHEMNOVA_CONFIG.transitionDuration);
}

if (enterButton) {
    enterButton.addEventListener("click", enterChemNova);
}

if (enterBottom) {
    enterBottom.addEventListener("click", enterChemNova);
}

/* ---------------- FULLSCREEN SUPPORT ---------------- */

async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.warn(
            "Fullscreen is unavailable:",
            error
        );
    }
}

document.addEventListener("keydown", event => {
    if (
        event.key.toLowerCase() === "f" &&
        !event.repeat &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        !["INPUT", "TEXTAREA"].includes(
            document.activeElement.tagName
        )
    ) {
        toggleFullscreen();
    }
});

/* ---------------- VISIBILITY OPTIMIZATION ---------------- */

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        stopParticles();
    } else {
        startParticles();
    }
});

/* ---------------- INITIALIZATION ---------------- */

function initializeChemNova() {
    if (!canvas || !ctx) {
        console.warn("ChemNova particle canvas unavailable.");
        return;
    }

    resizeCanvas();
    animateParticles();

    if ("ResizeObserver" in window) {
        const observer = new ResizeObserver(() => {
            resizeCanvas();
        });

        observer.observe(canvas.parentElement);
    } else {
        window.addEventListener("resize", resizeCanvas);
    }

    console.log(
        "%c CHEMNOVA X ",
        "background:#07172c;color:#d6b45b;font-size:20px;font-weight:bold;padding:10px;"
    );

    console.log(
        "Scientific experience initialized successfully."
    );
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeChemNova
    );
} else {
    initializeChemNova();
}
