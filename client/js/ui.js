import { state, els } from './state.js';
import { prepareTest, handleInput, getRandomText, resetTestState } from './engine.js';
import { ALL_LESSONS, CURRICULUM } from './data/lessons.js';
import { showAuthModal, logout, saveUser } from './auth.js';
import { fetchFolders, createFolder, fetchFiles } from './api.js';

/* --- Navigation --- */
export function navigateTo(viewId) {
    state.app.currentView = viewId;

    if (viewId === 'landing-page') {
        document.querySelector('.top-bar').classList.add('landing-mode');
    } else {
        document.querySelector('.top-bar').classList.remove('landing-mode');
    }

    // UI Switch
    els.viewSections.forEach(sec => sec.id === viewId ? sec.classList.remove('hidden') : sec.classList.add('hidden'));

    // Sidebar Active State
    if (els.navItems) {
        els.navItems.forEach(item => {
            if (item.dataset.view === viewId) item.classList.add('active');
            else item.classList.remove('active');
        });
    }

    // Contextual Back Button
    if (viewId === 'dashboard' || viewId === 'landing-page') {
        if (els.backBtn) els.backBtn.classList.add('hidden');
    } else {
        if (els.backBtn) {
            els.backBtn.classList.remove('hidden');
            els.backBtn.onclick = () => navigateTo('dashboard');
        }
    }

    // Init specific views
    if (viewId === 'typing-practice') {
        if (state.app.mode !== 'english' && state.app.mode !== 'custom' && state.app.mode !== 'vocab') {
            prepareTest(getRandomText(), 'random');
        }
    }

    if (viewId === 'typing-practice' && (state.app.mode.startsWith('english') || state.app.mode === 'vocab')) {
        els.virtualKeyboard.classList.remove('hidden');
    } else {
        els.virtualKeyboard.classList.add('hidden');
    }

    if (viewId === 'custom-text') fetchFolders();
    if (viewId === 'english-practice') renderLessonUI(); // New Render
}


/* --- Lesson UI (New Layout) --- */
function renderLessonUI() {
    const container = els.englishLevels;
    if (!container) return;
    container.innerHTML = '';
    container.className = 'lesson-layout-container'; // New formatting context

    // 1. Sidebar
    const sidebar = document.createElement('div');
    sidebar.className = 'lesson-sidebar-categories';

    // 2. Main Content
    const mainContent = document.createElement('div');
    mainContent.className = 'lesson-main-content';

    // Helper to render visible list
    const renderCategory = (catId) => {
        mainContent.innerHTML = '';
        const cat = CURRICULUM.find(c => c.id === catId);
        if (!cat) return;

        // Header
        const header = document.createElement('div');
        header.className = 'category-header-main';
        header.innerHTML = `<h2>${cat.title}</h2><p>${cat.description}</p>`;
        mainContent.appendChild(header);

        // Lessons List
        const listDiv = document.createElement('div');
        listDiv.className = 'lesson-list-vertical';

        cat.lessons.forEach(lesson => {
            // Unlock Check
            // Logic: ID "1.1" <= unlockedLessonId "1.1" lexicographically or index based?
            // Safer: Index in ALL_LESSONS
            const lIdx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
            const uIdx = ALL_LESSONS.findIndex(l => l.id === (state.user.unlockedLessonId || "1.1"));
            const isUnlocked = lIdx <= uIdx || lIdx === -1; // Default if not found

            const row = document.createElement('div');
            row.className = `lesson-row ${isUnlocked ? 'unlocked' : 'locked'}`;
            row.innerHTML = `
                <div class="chk-icon">${isUnlocked ? (lIdx < uIdx ? '✅' : '⚡') : '🔒'}</div>
                <div class="less-info">
                    <h4>${lesson.title}</h4>
                    <span class="meta">${lesson.keys.length ? 'Keys: ' + lesson.keys.join(' ') : 'Full Text'}</span>
                </div>
                <button class="btn-start-lesson">${isUnlocked ? (lIdx < uIdx ? 'Restart' : 'Start') : 'Locked'}</button>
            `;
            if (isUnlocked) {
                row.onclick = () => {
                    prepareTest(lesson.content, cat.id === 'vocab' ? 'vocab' : 'english');
                    navigateTo('typing-practice');
                };
            }
            listDiv.appendChild(row);
        });
        mainContent.appendChild(listDiv);
    };

    // Render Sidebar Tabs
    CURRICULUM.forEach((cat, index) => {
        const tab = document.createElement('div');
        tab.className = 'lesson-tab';
        if (index === 0) tab.classList.add('active'); // Default to first
        tab.textContent = cat.title.split(':')[0]; // Short name

        tab.onclick = () => {
            document.querySelectorAll('.lesson-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderCategory(cat.id);
        };
        sidebar.appendChild(tab);
    });

    container.appendChild(sidebar);
    container.appendChild(mainContent);

    // Initial Render
    if (CURRICULUM.length > 0) renderCategory(CURRICULUM[0].id);
}

/* --- Virtual Keyboard --- */
export function updateVirtualKeyboard(currentIndex) {
    if (!state.app.mode.startsWith('english') && state.app.mode !== 'vocab') return;

    document.querySelectorAll('.key').forEach(k => k.classList.remove('active', 'pressed'));

    const char = state.app.currentText[currentIndex];
    if (!char) return;

    let keySelector = `.key[data-key="${char.toLowerCase()}"]`;
    if (char === ' ') keySelector = `.key[data-key=" "]`;
    if (char === char.toUpperCase() && char !== char.toLowerCase()) {
        document.querySelectorAll('.key[data-key="Shift"]').forEach(s => s.classList.add('active'));
    }

    const keyEl = document.querySelector(keySelector);
    if (keyEl) keyEl.classList.add('active');
}

/* --- Modals & Auth --- */
export function updateAuthUI(isLoggedIn) {
    if (isLoggedIn) {
        els.topProfileActions.innerHTML = `
            ${state.user.role === 'admin' ? '<button class="btn btn-sm btn-outline-warning" onclick="navigateTo(\'admin-dashboard\')">👑 Admin</button>' : ''}
            <div class="user-chip" onclick="navigateTo('profile')">
                <span class="avatar-small">${state.user.avatar}</span>
                <span class="name-small">${state.user.name}</span>
            </div>
        `;
        els.welcomeName.textContent = state.user.name;

        // Mini Profile (Sidebar)
        if (els.miniName) els.miniName.textContent = state.user.name;
        if (els.miniAvatar) els.miniAvatar.textContent = state.user.avatar;
    } else {
        els.topProfileActions.innerHTML = `
            <button id="authLoginBtn" class="btn btn-sm btn-outline">Log In</button>
            <button id="authSignupBtn" class="btn btn-sm btn-primary">Sign Up</button>
        `;
        document.getElementById('authLoginBtn').addEventListener('click', () => showAuthModal('login'));
        document.getElementById('authSignupBtn').addEventListener('click', () => showAuthModal('signup'));
    }
}

export function showResultsModal(wpm, acc) {
    els.finalWPM.textContent = wpm;
    els.finalAccuracy.textContent = acc + '%';
    els.performanceRating.innerHTML = getPerformanceRating(wpm, acc);
    els.resultsModal.classList.remove('hidden');

    // Progression Logic
    if (state.app.mode.startsWith('english')) {
        const passed = acc > 90;
        if (passed) {
            unlockNextLesson();
            els.nextLessonBtn.classList.remove('hidden');
            els.tryAgainBtn.classList.add('hidden');
        } else {
            els.nextLessonBtn.classList.add('hidden');
            els.tryAgainBtn.classList.remove('hidden');
            els.performanceRating.innerHTML += "<br><small>Need >90% accuracy.</small>";
        }
    } else {
        els.nextLessonBtn.classList.add('hidden');
        els.tryAgainBtn.classList.remove('hidden');
    }
}

function getPerformanceRating(w, a) { return w > 40 && a > 90 ? "⭐ Awesome!" : "💪 Keep Going"; }

function unlockNextLesson() {
    const currentLesson = ALL_LESSONS.find(l => l.content === state.app.currentText);
    if (currentLesson) {
        const index = ALL_LESSONS.indexOf(currentLesson);
        if (index < ALL_LESSONS.length - 1) {
            const nextId = ALL_LESSONS[index + 1].id;
            state.user.unlockedLessonId = nextId;
            saveUser();
        }
    }
}

/* --- Listeners --- */
export function setupEventListeners() {
    // Buttons
    if (els.startBtn) els.startBtn.addEventListener('click', () => prepareTest(state.app.currentText, state.app.mode));
    if (els.resetBtn) els.resetBtn.addEventListener('click', () => prepareTest(state.app.currentText, state.app.mode));

    // Inputs
    if (els.userInput) {
        els.userInput.addEventListener('input', handleInput);
        // Prevent manual cursor moving if possible?
        els.userInput.addEventListener('paste', (e) => e.preventDefault());
    }

    // Modal
    if (els.tryAgainBtn) els.tryAgainBtn.addEventListener('click', () => { els.resultsModal.classList.add('hidden'); prepareTest(state.app.currentText, state.app.mode); });
    if (els.homeBtn) els.homeBtn.addEventListener('click', () => { els.resultsModal.classList.add('hidden'); navigateTo('dashboard'); });
    if (els.nextLessonBtn) {
        els.nextLessonBtn.addEventListener('click', () => {
            els.resultsModal.classList.add('hidden');
            const currentIdx = ALL_LESSONS.findIndex(l => l.content === state.app.currentText);
            if (currentIdx !== -1 && currentIdx < ALL_LESSONS.length - 1) {
                const nextLesson = ALL_LESSONS[currentIdx + 1];
                prepareTest(nextLesson.content, 'english');
            } else {
                navigateTo('english-practice');
            }
        });
    }

    // Nav Items
    if (els.navItems) els.navItems.forEach(item => {
        item.addEventListener('click', () => navigateTo(item.dataset.view));
    });

    // Logout
    if (els.logoutBtn) els.logoutBtn.addEventListener('click', logout);

    // Auth Modal Links
    // (Handled in auth.js logic calling showAuthModal, but we attach global listeners there, or here?)
    // Best to have auth logic in one place. But ui.js has the `updateAuthUI` which binds listeners.
}

export function renderAvatarGrid() {
    if (!els.avatarGrid) return;
    const AVATARS = ["👤", "👩‍💻", "👨‍💻", "🧟", "🧛", "🦸", "🦹", "🧚", "🧜", "🧞", "👻", "👽", "🤖", "😺", "🐶", "🦊", "🦁", "🐯", "🐨", "🐼"];
    els.avatarGrid.innerHTML = '';
    AVATARS.forEach(av => {
        const span = document.createElement('span');
        span.textContent = av;
        span.onclick = () => {
            state.user.avatar = av;
            els.profileAvatarDisplay.textContent = av;
            saveUser();
            updateAuthUI(true);
        };
        els.avatarGrid.appendChild(span);
    });
}
