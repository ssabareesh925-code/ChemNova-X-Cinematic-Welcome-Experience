
"use strict";

/* =========================================================
   CHEMNOVA X — CINEMATIC WELCOME EXPERIENCE
   Team Cyber Demons | Nehru Institute of Technology
   Designed & Developed by Sabarish P
   ========================================================= */

const CONFIG = {
  platformURL: "https://ssabareesh925-code.github.io/chemnova-x/",
  audioVolume: 0.16,
  particleCount: 75
};

const $ = (selector) => document.querySelector(selector);

const opening = $("#opening");
const experience = $("#experience");
const startButton = $("#startExperience");
const nextButton = $("#nextBtn");
const backButton = $("#backBtn");
const enterButton = $("#enterPlatform");
const soundButton = $("#soundBtn");
const soundIcon = $("#soundIcon");
const soundLabel = $("#soundLabel");
const fullscreenButton = $("#fullscreenBtn");
const screenCurrent = $("#screenCurrent");
const screens = [...document.querySelectorAll(".screen")];
const progressSegments = [...document.querySelectorAll(".progress-segment")];

let currentScreen = 0;
let audioContext = null;
let masterGain = null;
let audioEnabled = false;
let audioNodes = [];
let audioTimer = null;
let particleAnimation = null;

/* -------------------- NAVIGATION -------------------- */

function showScreen(index) {
  if (index < 0 || index >= screens.length) return;

  currentScreen = index;

  screens.forEach((screen, i) => {
    screen.classList.toggle("active", i === index);
  });

  progressSegments.forEach((segment, i) => {
    segment.classList.toggle("active", i <= index);
  });

  screenCurrent.textContent = String(index + 1).padStart(2, "0");

  backButton.disabled = index === 0;
  nextButton.disabled = index === screens.length - 1;

  nextButton.innerHTML = index === screens.length - 2
    ? 'FINISH <span>→</span>'
    : 'NEXT <span>→</span>';
}

function startExperience() {
  opening.classList.add("leaving");
  experience.classList.remove("hidden");
  showScreen(0);
  startMusic();
}

function nextScreen() {
  if (currentScreen < screens.length - 1) {
    showScreen(currentScreen + 1);
  }
}

function previousScreen() {
  if (currentScreen > 0) {
    showScreen(currentScreen - 1);
  }
}

/* -------------------- SYNTHESIZED BGM -------------------- */
/*
   Generates an original electronic ambient soundtrack.
   No external MP3 or audio service is needed.
   Audio begins after the user's first interaction.
*/

function createAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    soundLabel.textContent = "AUDIO UNSUPPORTED";
    return false;
  }

  if (!audioContext) {
    audioContext = new AudioContextClass();

    masterGain = audioContext.createGain();
    masterGain.gain.value = 0;

    const compressor = audioContext.createDynamicsCompressor();
    compressor.threshold.value = -24;
    compressor.knee.value = 20;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.3;

    masterGain.connect(compressor);
    compressor.connect(audioContext.destination);
  }

  return true;
}

function addOscillator({
  frequency,
  type = "sine",
  volume = 0.03,
  duration = 3,
  delay = 0,
  endFrequency = null
}) {
  if (!audioContext || !masterGain) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime + delay;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      now + duration
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(masterGain);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.1);

  audioNodes.push(oscillator);
}

function addNoiseSweep() {
  if (!audioContext || !masterGain) return;

  const length = audioContext.sampleRate * 2;
  const buffer = audioContext.createBuffer(
    1,
    length,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 1200;

  const now = audioContext.currentTime;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.025, now + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  source.start();
  source.stop(now + 2.1);

  audioNodes.push(source);
}

function playMusicCycle() {
  if (!audioContext || !audioEnabled) return;

  const notes = [
    110, 164.81, 220, 196,
    130.81, 174.61, 220, 164.81
  ];

  const cycleLength = 16;

  for (let i = 0; i < notes.length; i++) {
    const delay = i * 2;

    // Deep cinematic bass layer
    addOscillator({
      frequency: notes[i] / 2,
      type: "sine",
      volume: 0.065,
      duration: 3.5,
      delay
    });

    // Soft futuristic harmonic layer
    addOscillator({
      frequency: notes[i],
      type: "triangle",
      volume: 0.018,
      duration: 3.1,
      delay: delay + 0.15
    });

    // High atmospheric shimmer
    addOscillator({
      frequency: notes[i] * 2,
      type: "sine",
      volume: 0.006,
      duration: 2.8,
      delay: delay + 0.4
    });
  }

  // Subtle transition sweeps
  addNoiseSweep();
  setTimeout(() => {
    if (audioEnabled) addNoiseSweep();
  }, 8000);

  audioTimer = setTimeout(() => {
    if (audioEnabled) playMusicCycle();
  }, cycleLength * 1000);
}

async function startMusic() {
  if (audioEnabled) return;

  if (!createAudioContext()) return;

  try {
    await audioContext.resume();

    audioEnabled = true;

    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(
      CONFIG.audioVolume,
      audioContext.currentTime,
      1.2
    );

    soundIcon.textContent = "♫";
    soundLabel.textContent = "SOUND ON";

    playMusicCycle();
  } catch (error) {
    console.warn("Audio could not start:", error);
    soundLabel.textContent = "SOUND ERROR";
  }
}

function stopMusic() {
  if (!audioContext || !masterGain) return;

  audioEnabled = false;

  if (audioTimer) {
    clearTimeout(audioTimer);
    audioTimer = null;
  }

  masterGain.gain.setTargetAtTime(
    0,
    audioContext.currentTime,
    0.15
  );

  audioNodes.forEach((node) => {
    try {
      node.stop(audioContext.currentTime + 0.5);
    } catch (_) {
      // Node may already have stopped.
    }
  });

  audioNodes = [];

  soundIcon.textContent = "♫";
  soundLabel.textContent = "SOUND OFF";
}

function toggleMusic() {
  if (audioEnabled) {
    stopMusic();
  } else {
    startMusic();
  }
}

/* -------------------- FULLSCREEN -------------------- */

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.warn("Fullscreen is unavailable:", error);
  }
}

/* -------------------- PARTICLE UNIVERSE -------------------- */

function initializeUniverse() {
  const canvas = $("#universe");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    particles = Array.from(
      { length: CONFIG.particleCount },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: Math.random() * 1.7 + 0.4,
        alpha: Math.random() * 0.5 + 0.15
      })
    );
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(93, 225, 241, ${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 115) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle =
            `rgba(69, 190, 220, ${(1 - distance / 115) * 0.12})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    if (!reducedMotion) {
      particleAnimation = requestAnimationFrame(draw);
    }
  }

  resize();
  draw();

  window.addEventListener("resize", resize);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (particleAnimation) cancelAnimationFrame(particleAnimation);
    } else if (!reducedMotion) {
      draw();
    }
  });
}

/* -------------------- PLATFORM ENTRY -------------------- */

function enterPlatform() {
  window.location.href = CONFIG.platformURL;
}

/* -------------------- KEYBOARD CONTROLS -------------------- */

function keyboardControls(event) {
  if (!opening.classList.contains("leaving")) {
    if (event.key === "Enter" && !event.repeat) {
      startExperience();
    }
    return;
  }

  if (event.key === "ArrowRight" || event.key === "PageDown") {
    nextScreen();
  }

  if (event.key === "ArrowLeft" || event.key === "PageUp") {
    previousScreen();
  }

  if (event.key === "Home") {
    showScreen(0);
  }

  if (event.key === "End") {
    showScreen(screens.length - 1);
  }

  if (event.key.toLowerCase() === "f") {
    toggleFullscreen();
  }

  if (event.key.toLowerCase() === "m") {
    toggleMusic();
  }
}

/* -------------------- INITIALIZATION -------------------- */

function initializeExperience() {
  if (
    !opening ||
    !experience ||
    !startButton ||
    !nextButton ||
    !backButton ||
    !enterButton ||
    screens.length !== 5
  ) {
    console.error("ChemNova X: Required presentation elements are missing.");
    return;
  }

  showScreen(0);
  initializeUniverse();

  startButton.addEventListener("click", startExperience);
  nextButton.addEventListener("click", nextScreen);
  backButton.addEventListener("click", previousScreen);
  enterButton.addEventListener("click", enterPlatform);

  soundButton.addEventListener("click", toggleMusic);
  fullscreenButton.addEventListener("click", toggleFullscreen);

  document.addEventListener("keydown", keyboardControls);

  document.addEventListener("fullscreenchange", () => {
    fullscreenButton.textContent =
      document.fullscreenElement ? "⛶" : "⛶";
  });

  console.log("ChemNova X Welcome Experience initialized successfully.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeExperience);
} else {
  initializeExperience();
}
