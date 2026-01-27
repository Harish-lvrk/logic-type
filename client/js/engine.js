import { state, els } from './state.js';
import { updateTimerDisplay, updateVirtualKeyboard, showResultsModal } from './ui.js';
import { ALL_LESSONS } from './data/lessons.js';
import { saveUser } from './auth.js';

export function prepareTest(text, mode) {
    resetTestState();
    state.app.mode = mode;
    state.app.currentText = text;
    state.app.isTestReady = true;

    // Time Config
    const customMin = els.timeLimitInput.value;
    if (mode.startsWith('english') || mode === 'vocab') { // English/Vocab typically infinite
        state.app.limitType = 'infinite';
    } else if (customMin && customMin > 0) {
        state.app.limitType = 'custom_fixed';
        state.app.customTimeMin = parseInt(customMin);
        state.app.timeLeft = state.app.customTimeMin * 60;
    } else if (customMin === '0' || customMin === '') {
        state.app.limitType = 'infinite';
        state.app.timeElapsed = 0;
    } else {
        state.app.limitType = 'standard';
        state.app.timeLeft = 60;
    }

    renderTypingArea(text);

    // UI Updates
    els.userInput.disabled = false;
    els.userInput.value = '';
    els.userInput.placeholder = '';
    els.userInput.focus();
    els.startBtn.textContent = "Start";
    els.overlayMessage.style.opacity = '1';
    els.overlayMessage.textContent = "Press Enter to Start";

    updateTimerDisplay();
    updateVirtualKeyboard(0);
}

function renderTypingArea(text) {
    els.textDisplay.innerHTML = '';
    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.textContent = char;
        span.id = `char-${i}`;
        els.textDisplay.appendChild(span);
    });

    if (text.length > 0) document.getElementById('char-0').classList.add('current');

    const lines = text.split('\n').length;
    els.lineNumbers.innerHTML = Array(lines).fill(0).map((_, i) => `<div>${i + 1}</div>`).join('');
}

export function resetTestState() {
    clearInterval(state.app.timerInterval);
    state.app.timerStarted = false;
    state.app.typedChars = 0;
    state.app.errors = 0;
    state.app.history = { typed: 0, errors: 0 };

    els.wpm.textContent = '0';
    els.progressBar.style.width = '0%';
    document.body.classList.remove('focus-mode');
}

export function handleInput(e) {
    if (!state.app.isTestReady) return;

    if (state.app.timerPaused) {
        state.app.timerPaused = false;
        els.overlayMessage.style.opacity = '0';
    }
    state.app.lastInputTime = Date.now();

    if (!state.app.timerStarted) startTimer();

    els.overlayMessage.style.opacity = '0';
    const input = els.userInput.value;
    const target = state.app.currentText;

    // --- Cumulative Error Logic ---
    if (e && (e.inputType === 'insertText' || e.inputType === 'insertLineBreak')) {
        const txt = e.data || (e.inputType === 'insertLineBreak' ? '\n' : '');
        if (txt) {
            const insertIndex = els.userInput.selectionEnd - txt.length;
            state.app.history.typed += txt.length;
            for (let k = 0; k < txt.length; k++) {
                const charIndex = insertIndex + k;
                if (charIndex < target.length && txt[k] !== target[charIndex]) {
                    state.app.history.errors++;
                } else if (charIndex >= target.length) {
                    state.app.history.errors++;
                }
            }
        }
    }

    // Visual Diff
    let errors = 0;
    let correct = 0;
    for (let i = 0; i < target.length; i++) {
        const charSpan = document.getElementById(`char-${i}`);
        const typedChar = input[i];
        const targetChar = target[i];

        if (typedChar == null) {
            charSpan.className = '';
            if (i === input.length) charSpan.classList.add('current');
        } else if (typedChar === targetChar) {
            charSpan.className = 'correct';
            correct++;
        } else {
            charSpan.className = 'incorrect';
            errors++;
            if (targetChar === '\n') charSpan.textContent = '↵';
        }
        if (targetChar === '\n' && (typedChar == null || typedChar === targetChar)) {
            charSpan.textContent = '\n';
        }
    }

    state.app.typedChars = input.length;
    state.app.correctChars = correct;
    state.app.errors = errors;
    els.errors.textContent = errors;

    const hTyped = state.app.history?.typed || 0;
    const hErrors = state.app.history?.errors || 0;
    const acc = hTyped === 0 ? 100 : Math.max(0, Math.round(((hTyped - hErrors) / hTyped) * 100));
    els.accuracy.textContent = acc;

    updateVirtualKeyboard(input.length);

    // Auto-Scroll
    const currentChar = document.getElementById(`char-${input.length}`);
    if (currentChar) {
        requestAnimationFrame(() => {
            const relativeTop = currentChar.offsetTop;
            const containerHeight = els.userInput.clientHeight;
            const targetScroll = relativeTop - (containerHeight / 2);
            els.userInput.scrollTo({ top: targetScroll, behavior: 'auto' });
        });
    }

    const progress = Math.min((input.length / target.length) * 100, 100);
    els.progressBar.style.width = `${progress}%`;

    if (input.length >= target.length) endTest();
}

function startTimer() {
    state.app.timerStarted = true;
    state.app.startTime = Date.now();
    state.app.lastInputTime = Date.now();
    state.app.timerPaused = false;
    state.app.isTestActive = true;
    els.startBtn.textContent = "Restart";
    document.body.classList.add('focus-mode');

    state.app.timerInterval = setInterval(() => {
        if (!state.app.timerPaused && Date.now() - state.app.lastInputTime > 1000) {
            state.app.timerPaused = true;
            els.overlayMessage.textContent = "Paused - Press any key to resume";
            els.overlayMessage.style.opacity = '1';
        }

        if (state.app.timerPaused) return;

        if (state.app.limitType === 'infinite') {
            state.app.timeElapsed++;
            els.timer.textContent = formatTime(state.app.timeElapsed);
        } else {
            state.app.timeLeft--;
            els.timer.textContent = formatTime(state.app.timeLeft);
            if (state.app.timeLeft <= 0) endTest();
        }
        calculateWPM();
    }, 1000);
}

function formatTime(sec) {
    if (sec < 60) return sec;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' + s : s}`;
}

function calculateWPM() {
    let elapsedMin;
    if (state.app.limitType === 'infinite') {
        elapsedMin = (Date.now() - state.app.startTime) / 1000 / 60;
    } else {
        elapsedMin = (Date.now() - state.app.startTime) / 1000 / 60;
    }

    if (elapsedMin > 0) {
        const wpm = Math.round((state.app.correctChars / 5) / elapsedMin);
        els.wpm.textContent = wpm;
        return wpm;
    }
    return 0;
}

function endTest() {
    clearInterval(state.app.timerInterval);
    state.app.isTestActive = false;
    els.userInput.disabled = true;

    const finalWPM = parseInt(els.wpm.textContent);
    const finalAcc = parseInt(els.accuracy.textContent);

    state.user.stats.testsTaken++;
    if (finalWPM > state.user.stats.bestWPM) state.user.stats.bestWPM = finalWPM;
    saveUser();

    showResultsModal(finalWPM, finalAcc);
}

export function getRandomText() {
    const SAMPLE_TEXTS = [
        "JavaScript is a versatile programming language that powers the modern web. It enables interactive websites.",
        "Practice makes perfect. The more you type, the faster and more accurate you become.",
        "Web development combines creativity with technical skills. HTML provides structure, CSS adds style."
    ];
    return SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)];
}
