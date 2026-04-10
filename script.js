/**
 * Countdown Timer Application
 * Modern Sport-Style Design with localStorage Support
 * Features: Save/Resume, Real-time Updates, Visual Feedback
 */

// ========================================
// Global Variables
// ========================================

let countdownInterval;
let targetDate;
let totalTime;
let startTime;
const STORAGE_KEY = 'countdownTimerData';

// ========================================
// DOM Elements
// ========================================

const initialInput = document.getElementById('initial-input');
const countdownDisplay = document.getElementById('countdown-display');
const titleInput = document.getElementById('title-input');
const datetimePicker = document.getElementById('datetime-picker');
const setBtn = document.getElementById('set-btn');
const resetBtn = document.getElementById('reset-btn');
const eventTitle = document.getElementById('event-title');
const eventDatetime = document.getElementById('event-datetime');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const progressCircle = document.getElementById('progress-circle');
const timeUpEl = document.getElementById('time-up');

// ========================================
// Event Listeners
// ========================================

setBtn.addEventListener('click', handleSet);
resetBtn.addEventListener('click', handleReset);

// ========================================
// Initialize on Page Load
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    const savedData = getSavedTimer();
    if (savedData) {
        restoreTimer(savedData);
    }
});

// ========================================
// Set Button Handler
// ========================================

/**
 * Handles the SET button click
 * Validates input and starts the countdown
 */
function handleSet() {
    const title = titleInput.value.trim();
    const datetimeValue = datetimePicker.value;

    // Validate inputs
    if (!title) {
        alert('Please enter an event title.');
        return;
    }

    if (!datetimeValue) {
        alert('Please select a date and time.');
        return;
    }

    // Parse datetime
    const selectedDate = new Date(datetimeValue);
    
    // Save to localStorage and start countdown
    saveTimer(title, selectedDate);
    startCountdown(title, selectedDate);
}

// ========================================
// Reset Button Handler
// ========================================

/**
 * Handles the RESET button click
 * Clears saved timer and shows initial input
 */
function handleReset() {
    if (confirm('Are you sure you want to reset the timer?')) {
        // Stop countdown
        clearInterval(countdownInterval);
        
        // Clear localStorage
        localStorage.removeItem(STORAGE_KEY);
        
        // Reset display
        titleInput.value = '';
        datetimePicker.value = '';
        initialInput.style.display = 'block';
        countdownDisplay.style.display = 'none';
        timeUpEl.style.display = 'none';
    }
}

// ========================================
// Start Countdown
// ========================================

/**
 * Starts the countdown timer
 * @param {string} title - Event title
 * @param {Date} date - Target date/time
 */
function startCountdown(title, date) {
    targetDate = date;
    const now = new Date();
    totalTime = targetDate - now;
    startTime = now;

    // Update display
    eventTitle.textContent = title;
    eventDatetime.textContent = formatDatetime(targetDate);
    
    // Show countdown, hide input
    initialInput.style.display = 'none';
    countdownDisplay.style.display = 'block';
    timeUpEl.style.display = 'none';

    // Start updates
    updateCountdown();
    clearInterval(countdownInterval);
    countdownInterval = setInterval(updateCountdown, 1000);
}

// ========================================
// Update Countdown
// ========================================

/**
 * Updates the countdown display every second
 */
function updateCountdown() {
    const now = new Date();
    const remaining = targetDate - now;

    if (remaining <= 0) {
        // Countdown finished
        clearInterval(countdownInterval);
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        showTimeUp();
        return;
    }

    // Calculate time units
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

    // Update display with zero padding
    daysEl.textContent = days.toString().padStart(2, '0');
    hoursEl.textContent = hours.toString().padStart(2, '0');
    minutesEl.textContent = minutes.toString().padStart(2, '0');
    secondsEl.textContent = seconds.toString().padStart(2, '0');

    // Update progress circle
    updateProgressCircle(now);
}

// ========================================
// Progress Circle
// ========================================


/**
 * Updates the circular progress indicator
 * @param {Date} now - Current time
 */
function updateProgressCircle(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / totalTime, 1);
    const circumference = 2 * Math.PI * 100; // r=75
    const offset = circumference * (1 - progress);
    progressCircle.style.strokeDashoffset = offset;
}

// ========================================
// Time Up Effects
// ========================================

/**
 * Shows time up message and triggers effects
 */
function showTimeUp() {
    timeUpEl.style.display = 'block';
    playBeep();
    flashBackground();
}

/**
 * Plays a beep sound using Web Audio API
 */
function playBeep() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Configure sound
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        // Play
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Audio not available:', e);
    }
}

/**
 * Flashes the background to red
 */
function flashBackground() {
    const originalBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#cc0000';
    setTimeout(() => {
        document.body.style.backgroundColor = originalBg;
    }, 500);
}

// ========================================
// localStorage Management
// ========================================

/**
 * Saves timer data to localStorage
 * @param {string} title - Event title
 * @param {Date} date - Target date/time
 */
function saveTimer(title, date) {
    const data = {
        title: title,
        targetDate: date.toISOString(),
        savedTime: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Retrieves saved timer data from localStorage
 * @returns {Object|null} Saved timer data or null
 */
function getSavedTimer() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    try {
        const parsed = JSON.parse(data);
        const targetDate = new Date(parsed.targetDate);
        const now = new Date();

        // Only restore if countdown hasn't finished
        if (targetDate > now) {
            return parsed;
        } else {
            // Clear expired timer
            localStorage.removeItem(STORAGE_KEY);
            return null;
        }
    } catch (e) {
        console.log('Error parsing saved timer:', e);
        return null;
    }
}

/**
 * Restores countdown from saved data
 * @param {Object} data - Saved timer data
 */
function restoreTimer(data) {
    const title = data.title;
    const targetDate = new Date(data.targetDate);
    
    // Pre-fill input
    titleInput.value = title;
    
    // Start countdown
    startCountdown(title, targetDate);
}

// ========================================
// Utility Functions
// ========================================

/**
 * Formats a date object for display
 * @param {Date} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDatetime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}