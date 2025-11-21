const clockElement = document.getElementById('clock');
const statusElement = document.getElementById('status');
const testBtn = document.getElementById('test-btn');
const stopBtn = document.getElementById('stop-btn');
const alarmContainer = document.querySelector('.alarm-container');

let audioContext = null;
let oscillator = null;
let gainNode = null;
let isAlarmActive = false;
let alarmInterval = null;

// Initialize Audio Context on user interaction
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    clockElement.textContent = `${hours}:${minutes}:${seconds}`;

    // Check for 4:00:00 AM
    if (!isAlarmActive && hours === '04' && minutes === '00' && seconds === '00') {
        triggerAlarm();
    }
}

function playAlarmSound() {
    initAudio();

    // Create oscillator
    oscillator = audioContext.createOscillator();
    gainNode = audioContext.createGain();
    gainNode.gain.value = 0.01;

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4

    // Modulate frequency for a siren effect
    oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.5);
    oscillator.frequency.linearRampToValueAtTime(440, audioContext.currentTime + 1.0);

    // Connect nodes
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();

    // Loop the siren effect
    alarmInterval = setInterval(() => {
        if (oscillator && audioContext) {
            const now = audioContext.currentTime;
            oscillator.frequency.setValueAtTime(440, now);
            oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.5);
            oscillator.frequency.linearRampToValueAtTime(440, now + 1.0);
        }
    }, 1000);
}

function stopAlarmSound() {
    if (oscillator) {
        oscillator.stop();
        oscillator.disconnect();
        oscillator = null;
    }
    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }
}

function triggerAlarm() {
    if (isAlarmActive) return;
    isAlarmActive = true;

    document.body.classList.add('alarm-active');
    playAlarmSound();
}

function stopAlarm() {
    isAlarmActive = false;
    document.body.classList.remove('alarm-active');
    stopAlarmSound();
}

// Event Listeners
testBtn.addEventListener('click', () => {
    initAudio(); // Ensure audio context is ready
    triggerAlarm();
});

stopBtn.addEventListener('click', stopAlarm);

// Start Clock
setInterval(updateClock, 1000);
updateClock();

// Initial interaction listener to unlock AudioContext
document.body.addEventListener('click', initAudio, { once: true });
