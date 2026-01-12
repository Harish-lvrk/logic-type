/* --- Data & Constants --- */
const ENGLISH_LEVELS = [
    { level: 1, title: "Home Row Basics", content: "adhesions sashes dashed sad hash ash dad sad had" },
    { level: 2, title: "Top Row", content: "quite write tree tweet yet wet queue try tire" },
    { level: 3, title: "Bottom Row", content: "zone man van ban cab zen mix box via" },
    { level: 4, title: "Common Words", content: "the and for are but not you all any can had has him his how man new now old see two way who boy did let put say she too use dad mom" },
    { level: 5, title: "Sentences", content: "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs." },
    { level: 6, title: "Capitalization", content: "Alice and Bob went to Paris in July. Microsoft, Google, and Apple are tech constants." }
];

const SAMPLE_TEXTS = [
    "JavaScript is a versatile programming language that powers the modern web. It enables interactive websites and dynamic user experiences across billions of devices worldwide.",
    "Practice makes perfect. The more you type, the faster and more accurate you become. Regular practice is the key to improving your typing skills significantly.",
    "Web development combines creativity with technical skills. HTML provides structure, CSS adds style, and JavaScript brings interactivity to create amazing digital experiences."
];

const AVATARS = ["👤", "👩‍💻", "👨‍💻", "🧟", "🧛", "🦸", "🦹", "🧚", "🧜", "🧞", "👻", "👽", "🤖", "😺", "🐶", "🦊", "🦁", "🐯", "🐨", "🐼"];

/* --- State --- */
let state = {
    user: {
        name: "Guest",
        avatar: "👤",
        stats: { testsTaken: 0, bestWPM: 0, avgAccuracy: 0 },
        unlockedLevels: 1
    },
    app: {
        currentView: 'dashboard',
        isTestActive: false,
        isTestReady: false,
        mode: 'random',
        currentText: "",
        startTime: null,
        timerInterval: null,

        // Timer Settings
        limitType: 'standard', // 'standard' (60s), 'custom_fixed', 'infinite'
        customTimeMin: 0, // Minutes set by user
        timeElapsed: 0,   // For infinite mode
        timeLeft: 60,     // For countdown mode

        timerStarted: false,
        typedChars: 0,
        errors: 0,
        correctChars: 0,

        editingFileId: null // Custom Text Edit State
    }
};

/* --- Selectors --- */
const els = {
    navItems: document.querySelectorAll('.nav-item'),
    viewSections: document.querySelectorAll('.view-section'),
    pageTitle: document.getElementById('pageTitle'),

    // Config
    timeLimitInput: document.getElementById('timeLimitInput'),
    viewModeSelect: document.getElementById('viewModeSelect'),
    showStatsCheck: document.getElementById('showStatsCheck'),
    statsSidebar: document.getElementById('statsSidebar'),

    // Typing Area
    textDisplay: document.getElementById('textDisplay'),
    lineNumbers: document.getElementById('lineNumbers'),
    userInput: document.getElementById('userInput'),
    timer: document.getElementById('timer'),
    wpm: document.getElementById('wpm'),
    accuracy: document.getElementById('accuracy'),
    errors: document.getElementById('errors'),
    startBtn: document.getElementById('startBtn'),
    resetBtn: document.getElementById('resetBtn'),
    progressBar: document.getElementById('progressBar'),
    overlayMessage: document.getElementById('overlayMessage'),

    // Library / Custom
    customInput: document.getElementById('customTextInput'),
    customFileName: document.getElementById('customFileName'),
    startCustomBtn: document.getElementById('startCustomBtn'),
    saveFileBtn: document.getElementById('saveFileBtn'),
    folderSelect: document.getElementById('folderSelect'),
    createFolderBtn: document.getElementById('createFolderBtn'),
    libraryExplorer: document.getElementById('libraryExplorer'),

    // Profile
    profileBtn: document.getElementById('profileBtn'),
    miniProfile: document.getElementById('miniProfile'),
    profileAvatarDisplay: document.getElementById('profileAvatarDisplay'),
    profileNameInput: document.getElementById('profileNameInput'),
    avatarGrid: document.getElementById('avatarGrid'),
    saveProfileBtn: document.getElementById('saveProfileBtn'),
    miniName: document.getElementById('miniName'),
    miniAvatar: document.getElementById('miniAvatar'),

    // Modal
    resultsModal: document.getElementById('resultsModal'),
    finalWPM: document.getElementById('finalWPM'),
    finalAccuracy: document.getElementById('finalAccuracy'),
    performanceRating: document.getElementById('performanceRating'),
    tryAgainBtn: document.getElementById('tryAgainBtn'),
    homeBtn: document.getElementById('homeBtn')
};

const API_URL = 'http://localhost:3000/api';

/* --- Initialization --- */
function init() {
    // Validate Elements
    for (const [key, el] of Object.entries(els)) {
        if (!el && key !== 'lineNumbers' && key !== 'englishLevels') { // Some might be null if not used immediately, but els keys usually expected
            // console.warn(`Element ${key} not found.`); // Optional warning
        }
    }

    loadUser();
    renderEnglishLevels();
    renderAvatarGrid();
    setupEventListeners();

    console.log("TypeMaster Initialized.");
}

/* --- Navigation --- */
function navigateTo(viewId) {
    state.app.currentView = viewId;

    // UI Switch
    els.navItems.forEach(item => {
        if (item.dataset.view === viewId) {
            item.classList.add('active');
            els.pageTitle.textContent = item.querySelector('.nav-text').textContent;
        } else {
            item.classList.remove('active');
        }
    });

    els.viewSections.forEach(sec => {
        sec.id === viewId ? sec.classList.remove('hidden') : sec.classList.add('hidden');
    });

    const sidebar = document.querySelector('.sidebar');
    const backBtn = document.getElementById('topLeftBackBtn');

    if (viewId === 'typing-practice') {
        sidebar.classList.add('hidden');
        if (backBtn) backBtn.classList.remove('hidden');
    } else {
        sidebar.classList.remove('hidden');
        if (backBtn) backBtn.classList.add('hidden');
    }

    // View specific init
    if (viewId === 'typing-practice' && state.app.mode !== 'english' && state.app.mode !== 'custom') {
        prepareTest(getRandomText(), 'random');
    }
    if (viewId === 'custom-text') {
        fetchFolders();
    }
}

/* --- Typing Engine --- */
function prepareTest(text, mode) {
    resetTestState();
    state.app.mode = mode;
    state.app.currentText = text;
    state.app.isTestReady = true;

    // Time Config
    const customMin = els.timeLimitInput.value;
    if (mode === 'english') {
        state.app.limitType = 'infinite';
    } else if (customMin && customMin > 0) {
        state.app.limitType = 'custom_fixed';
        state.app.customTimeMin = parseInt(customMin);
        state.app.timeLeft = state.app.customTimeMin * 60;
    } else if (customMin === '0' || customMin === '') {
        state.app.limitType = 'infinite';
        state.app.timeElapsed = 0;
    } else {
        // default
        state.app.limitType = 'standard';
        state.app.timeLeft = 60;
    }

    // Render Text & Line Numbers
    els.textDisplay.innerHTML = '';
    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.textContent = char;
        span.id = `char-${i}`;
        els.textDisplay.appendChild(span);
    });

    if (text.length > 0) document.getElementById('char-0').classList.add('current');

    // Line Numbers
    const lines = text.split('\n').length;
    els.lineNumbers.innerHTML = Array(lines).fill(0).map((_, i) => `<div>${i + 1}</div>`).join('');

    // UI Updates
    els.userInput.disabled = false;
    els.userInput.value = '';
    els.userInput.placeholder = ''; // Clear placeholder to prevent overlap
    els.userInput.focus();
    els.startBtn.textContent = "Start";
    els.overlayMessage.style.opacity = '1';

    updateTimerDisplay();
}

function handleInput(e) {
    if (!state.app.isTestReady) return;

    // Auto-Resume if paused
    if (state.app.timerPaused) {
        state.app.timerPaused = false;
        els.overlayMessage.style.opacity = '0';
        els.overlayMessage.textContent = "Press Enter to Start"; // Reset message
    }
    state.app.lastInputTime = Date.now();

    if (!state.app.timerStarted) startTimer();

    els.overlayMessage.style.opacity = '0'; // Hide overlay immediately
    const input = els.userInput.value;
    const target = state.app.currentText;

    // --- Cumulative Error Tracking ---
    // Only track if we have an event (avoid double counting on synthetic calls)
    if (e && (e.inputType === 'insertText' || e.inputType === 'insertLineBreak')) {
        const txt = e.data || (e.inputType === 'insertLineBreak' ? '\n' : '');
        if (txt) {
            // Determine where the text was inserted. 
            // In standard typing, it's at the cursor position (which is now after the text).
            // But we can simplify: Just assume append for typing tests? 
            // No, user might edit middle. But for typing test, usually append.
            // Let's rely on diffing length or just input.length?
            // Actually, simplest consistent way: 
            // Compare the LAST N characters of input with Target?
            // No, just increment Typed count. Use strict comparison on the newly typed char.
            // But getting the exact index is hard if they move cursor. 
            // Assumption: User types at the END.

            const insertIndex = els.userInput.selectionEnd - txt.length;
            state.app.history.typed += txt.length;

            // Check if these specific new chars are errors
            for (let k = 0; k < txt.length; k++) {
                const charIndex = insertIndex + k;
                if (charIndex < target.length && txt[k] !== target[charIndex]) {
                    state.app.history.errors++;
                } else if (charIndex >= target.length) {
                    state.app.history.errors++; // Extra chars are errors
                }
            }
        }
    }

    let errors = 0;
    let correct = 0;

    // Diff Logic (Visuals)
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
    state.app.errors = errors; // Current visual errors
    els.errors.textContent = errors;

    // Accuracy (Cumulative)
    // If we haven't typed anything logically, 100%. 
    const hTyped = state.app.history?.typed || 0;
    const hErrors = state.app.history?.errors || 0;

    // Fallback: If history is 0 (legacy/reset), use visual stats
    const acc = hTyped === 0
        ? 100
        : Math.max(0, Math.round(((hTyped - hErrors) / hTyped) * 100));

    els.accuracy.textContent = acc;

    // Auto-Scroll (Keep active line in view - Typewriter Mode)
    const currentChar = document.getElementById(`char-${input.length}`);
    if (currentChar) {
        // Use requestAnimationFrame to ensure layout is settled
        requestAnimationFrame(() => {
            const relativeTop = currentChar.offsetTop;
            const containerHeight = els.userInput.clientHeight;
            // Target center of screen (more aggressive look-ahead)
            const targetScroll = relativeTop - (containerHeight / 2);

            // "auto" (instant) behavior defeats native scroll interference better than smooth
            els.userInput.scrollTo({ top: targetScroll, behavior: 'auto' });
        });
    }

    // Completion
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
    state.app.timerPaused = false;
    state.app.isTestActive = true;
    els.startBtn.textContent = "Restart";
    document.body.classList.add('focus-mode'); // Enter Focus Mode

    state.app.timerInterval = setInterval(() => {
        // Auto-Pause Check (1s inactivity)
        if (!state.app.timerPaused && Date.now() - state.app.lastInputTime > 1000) {
            state.app.timerPaused = true;
            els.overlayMessage.textContent = "Paused - Press any key to resume";
            els.overlayMessage.style.opacity = '1';
        }

        if (state.app.timerPaused) return; // Skip timer update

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
        const durationSent = (state.app.customTimeMin || 1) * 60;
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

    // Stats
    const finalWPM = parseInt(els.wpm.textContent);
    const finalAcc = parseInt(els.accuracy.textContent);

    // Save
    state.user.stats.testsTaken++;
    if (finalWPM > state.user.stats.bestWPM) state.user.stats.bestWPM = finalWPM;
    saveUser();

    // Show Modal
    els.finalWPM.textContent = finalWPM;
    els.finalAccuracy.textContent = finalAcc + '%';
    els.performanceRating.innerHTML = getPerformanceRating(finalWPM, finalAcc);
    els.resultsModal.classList.remove('hidden');
}

function updateTimerDisplay() {
    if (state.app.limitType === 'infinite') {
        els.timer.textContent = "0"; // Start at 0
    } else {
        els.timer.textContent = formatTime(state.app.timeLeft);
    }
}

/* --- Library / API --- */
async function fetchFolders() {
    els.libraryExplorer.innerHTML = '<div class="loading-spinner">Loading Library...</div>';
    try {
        const res = await fetch(`${API_URL}/folders`);
        const json = await res.json();

        // Build Tree
        const flatFolders = json.data;
        const folderMap = new Map();
        const roots = [];

        flatFolders.forEach(f => {
            f.children = [];
            folderMap.set(f.id, f);
        });

        flatFolders.forEach(f => {
            if (f.parent_id && folderMap.has(f.parent_id)) {
                folderMap.get(f.parent_id).children.push(f);
            } else {
                roots.push(f);
            }
        });

        // Update Select (Indented)
        els.folderSelect.innerHTML = '<option value="">Select Folder...</option>';
        const addOptions = (list, depth = 0) => {
            list.forEach(f => {
                const opt = document.createElement('option');
                opt.value = f.id;
                opt.textContent = '— '.repeat(depth) + f.name;
                els.folderSelect.appendChild(opt);
                if (f.children.length > 0) addOptions(f.children, depth + 1);
            });
        };
        addOptions(roots);

        // Update Explorer (Recursive)
        renderLibrary(roots);
    } catch (e) { console.error(e); }
}

function renderLibrary(roots) {
    els.libraryExplorer.innerHTML = '';

    // Recursive Render
    const renderFolder = (folder, container) => {
        const fDiv = document.createElement('div');
        fDiv.className = 'folder-item';
        // HTML: Tree View Structure + Tooltips
        fDiv.innerHTML = `
            <div class="folder-header">
                <div class="folder-title">
                     <span class="folder-name">📁 ${folder.name}</span>
                </div>
                <div class="folder-actions">
                    <button class="btn-xs add-subfolder-btn tooltip-left" data-tooltip="Create subfolder in '${folder.name}'">➕</button>
                    <button class="btn-xs rename-folder-btn tooltip-left" data-tooltip="Rename '${folder.name}'">✏️</button>
                    <button class="btn-xs delete-folder-btn tooltip-left" data-tooltip="Delete '${folder.name}'">🗑️</button>
                </div>
            </div>
            <div class="subfolder-container"></div>
            <div class="file-list" id="files-${folder.id}"></div>
        `;

        // Interactive Logic
        const header = fDiv.querySelector('.folder-header');
        const subContainer = fDiv.querySelector('.subfolder-container');

        const toggle = () => {
            fDiv.classList.toggle('open');
            if (fDiv.classList.contains('open')) fetchFiles(folder.id);
        };

        header.onclick = (e) => {
            // Ignore button clicks
            if (e.target.closest('button')) return;
            toggle();
        };

        // Button Actions
        fDiv.querySelector('.add-subfolder-btn').onclick = async (e) => {
            e.stopPropagation();
            const name = prompt(`Create subfolder in "${folder.name}":`);
            if (name) createFolder(name, folder.id);
        };
        fDiv.querySelector('.rename-folder-btn').onclick = (e) => {
            e.stopPropagation();
            const newName = prompt("Rename Folder:", folder.name);
            if (newName && newName !== folder.name) updateFolder(folder.id, newName);
        };
        fDiv.querySelector('.delete-folder-btn').onclick = (e) => {
            e.stopPropagation();
            if (confirm(`Delete folder "${folder.name}"?`)) deleteFolder(folder.id);
        };

        container.appendChild(fDiv);

        // Recursion
        if (folder.children && folder.children.length > 0) {
            folder.children.forEach(child => renderFolder(child, subContainer));
        }
    };

    roots.forEach(root => renderFolder(root, els.libraryExplorer));
}

// Updated Helper for Render (Internal)
function renderFolderItemRecursive(folder, container) {
    const fDiv = document.createElement('div');
    fDiv.className = 'folder-item';

    fDiv.innerHTML = `
        <div class="folder-header">
            <span class="folder-title">📁 ${folder.name}</span>
            <div class="folder-actions">
                    <button class="btn-xs add-subfolder-btn" title="New Subfolder">➕</button>
                <button class="btn-xs rename-folder-btn" title="Rename">✏️</button>
                <button class="btn-xs delete-folder-btn" title="Delete">🗑️</button>
            </div>
        </div>
        <div class="subfolders-list" style="padding-left: 20px; border-left: 1px solid var(--glass-border); display: none;"></div>
        <div class="file-list" id="files-${folder.id}">Loading...</div>
    `;

    // Toggle Logic
    const toggle = () => {
        fDiv.classList.toggle('open');
        const subList = fDiv.querySelector('.subfolders-list');
        subList.style.display = fDiv.classList.contains('open') ? 'block' : 'none';

        if (fDiv.classList.contains('open')) {
            fetchFiles(folder.id);
        }
    };
    fDiv.querySelector('.folder-title').onclick = (e) => { e.stopPropagation(); toggle(); };

    // Actions
    fDiv.querySelector('.add-subfolder-btn').onclick = (e) => {
        e.stopPropagation();
        const name = prompt(`New subfolder in "${folder.name}":`);
        if (name) createFolder(name, folder.id);
    };
    fDiv.querySelector('.rename-folder-btn').onclick = (e) => {
        e.stopPropagation();
        const newName = prompt("Rename:", folder.name);
        if (newName) updateFolder(folder.id, newName);
    };
    fDiv.querySelector('.delete-folder-btn').onclick = (e) => {
        e.stopPropagation();
        if (confirm("Delete this folder?")) deleteFolder(folder.id);
    };

    container.appendChild(fDiv);

    // Recursion
    const subContainer = fDiv.querySelector('.subfolders-list');
    if (folder.children) {
        folder.children.forEach(c => renderFolderItemRecursive(c, subContainer));
    }
}

async function updateFolder(id, name) {
    try {
        await fetch(`${API_URL}/folders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
        fetchFolders();
    } catch (e) { console.error(e); alert("Error updating folder"); }
}

async function deleteFolder(id) {
    try {
        await fetch(`${API_URL}/folders/${id}`, { method: 'DELETE' });
        fetchFolders();
    } catch (e) { console.error(e); alert("Error deleting folder"); }
}

async function fetchFiles(folderId) {
    const container = document.getElementById(`files-${folderId}`);
    try {
        const res = await fetch(`${API_URL}/folders/${folderId}/files`);
        const json = await res.json();

        if (!json.data || json.data.length === 0) {
            container.innerHTML = '<div style="padding:5px 16px; font-size:0.8rem">No files yet.</div>';
            return;
        }

        container.innerHTML = '';
        json.data.forEach(file => {
            const div = document.createElement('div');
            div.className = 'file-item';
            div.innerHTML = `
                <span>📄 ${file.name}</span> 
                <div class="file-actions">
                    <button class="file-play-btn">Play</button>
                    <button class="file-edit-btn">Edit</button>
                    <button class="file-del-btn">Del</button>
                </div>
            `;

            div.querySelector('.file-play-btn').onclick = () => {
                prepareTest(file.content, 'custom');
                navigateTo('typing-practice');
            };

            div.querySelector('.file-edit-btn').onclick = () => editFile(file);
            div.querySelector('.file-del-btn').onclick = () => deleteFile(file.id);

            container.appendChild(div);
        });
    } catch (e) {
        console.error(e);
        container.innerHTML = 'Error';
    }
}

function editFile(file) {
    state.app.editingFileId = file.id;
    els.customFileName.value = file.name;
    els.customInput.value = file.content;
    els.folderSelect.value = file.folder_id;
    els.saveFileBtn.textContent = "Update File";
    // Scroll to top to see inputs
    document.querySelector('.library-setup-pane').scrollIntoView({ behavior: 'smooth' });
}

async function deleteFile(id) {
    if (!confirm("Delete this file?")) return;
    try {
        await fetch(`${API_URL}/files/${id}`, { method: 'DELETE' });
        const currentFolder = document.querySelector('.folder-item.open');
        if (currentFolder) {
            // Re-fetch files for the currently open folder. Ideally we'd know ID.
            // But simply refreshing folders works too.
            fetchFolders();
        }
        showToast("File deleted", "success");
    } catch (e) { showToast("Error deleting file", "error"); }
}

/* --- Listeners --- */
function setupEventListeners() {
    els.navItems.forEach(i => i.addEventListener('click', () => navigateTo(i.dataset.view)));

    els.userInput.addEventListener('input', handleInput);
    els.userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const s = els.userInput.selectionStart;
            els.userInput.value = els.userInput.value.substring(0, s) + "    " + els.userInput.value.substring(els.userInput.selectionEnd);
            els.userInput.selectionStart = els.userInput.selectionEnd = s + 4;
            handleInput();
        }
    });

    // Scroll Sync: Ensure the code display AND line numbers follow the input scroll perfectly
    els.userInput.addEventListener('scroll', () => {
        els.textDisplay.scrollTop = els.userInput.scrollTop;
        els.textDisplay.scrollLeft = els.userInput.scrollLeft;

        // Also sync line numbers
        if (els.lineNumbers) els.lineNumbers.scrollTop = els.userInput.scrollTop;
    });

    // View Mode Toggle
    els.viewModeSelect.addEventListener('change', (e) => {
        const mode = e.target.value;
        const wrapper = document.querySelector('.typing-area-wrapper');
        if (mode === 'split') {
            wrapper.classList.add('split-view');
        } else {
            wrapper.classList.remove('split-view');
        }
        // Re-focus to keep flow
        els.userInput.focus();
    });

    // Stats Visibility Toggle
    if (els.showStatsCheck && els.statsSidebar) {
        els.showStatsCheck.addEventListener('change', (e) => {
            if (e.target.checked) {
                els.statsSidebar.classList.remove('hidden');
            } else {
                els.statsSidebar.classList.add('hidden');
            }
        });
    }

    els.resetBtn.addEventListener('click', () => prepareTest(state.app.currentText, state.app.mode));
    els.startBtn.addEventListener('click', () => {
        if (state.app.timerStarted) prepareTest(state.app.currentText, state.app.mode);
        else els.userInput.focus();
    });

    // Custom Actions
    els.startCustomBtn.addEventListener('click', () => {
        const txt = els.customInput.value;
        if (txt) { prepareTest(txt, 'custom'); navigateTo('typing-practice'); }
    });

    // Tab support for Custom Input (Library creation)
    els.customInput.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const s = els.customInput.selectionStart;
            els.customInput.value = els.customInput.value.substring(0, s) + "    " + els.customInput.value.substring(els.customInput.selectionEnd);
            els.customInput.selectionStart = els.customInput.selectionEnd = s + 4;
        }
    });

    els.createFolderBtn.addEventListener('click', () => {
        const name = prompt("Enter Folder Name:");
        if (name) createFolder(name);
    });

    els.saveFileBtn.addEventListener('click', async () => {
        const folderId = els.folderSelect.value;
        const name = els.customFileName.value;
        const content = els.customInput.value;

        if (!folderId || !name || !content) {
            showToast("Please select a folder, enter a name, and content.", "error");
            return;
        }

        if (state.app.editingFileId) {
            // Update mode
            try {
                await fetch(`${API_URL}/files/${state.app.editingFileId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, content })
                });
                showToast("File Updated!");
                state.app.editingFileId = null;
                els.saveFileBtn.textContent = "Save to Library";
            } catch (e) {
                console.error(e);
                showToast("Error updating file", "error");
            }
        } else {
            // Create mode
            try {
                await fetch(`${API_URL}/files`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ folder_id: folderId, name, content })
                });
                showToast("File Saved!");
            } catch (e) {
                console.error(e);
                showToast("Error creating file", "error");
            }
        }

        els.customFileName.value = '';
        els.customInput.value = '';
        fetchFolders();
    });

    // Scroll Sync
    els.userInput.addEventListener('scroll', () => {
        const scrollTop = els.userInput.scrollTop;
        const scrollLeft = els.userInput.scrollLeft;

        els.textDisplay.scrollTop = scrollTop;
        els.textDisplay.scrollLeft = scrollLeft;

        if (els.lineNumbers) els.lineNumbers.scrollTop = scrollTop;
    });

    // Global Enter to Start
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && state.app.isTestReady && !state.app.timerStarted && state.app.currentView === 'typing-practice') {
            e.preventDefault();
            els.userInput.focus();
            els.overlayMessage.style.opacity = '0'; // Hide overlay immediately
        }
    });

    // Modals
    els.tryAgainBtn.addEventListener('click', () => { els.resultsModal.classList.add('hidden'); prepareTest(state.app.currentText, state.app.mode); });
    els.homeBtn.addEventListener('click', () => { els.resultsModal.classList.add('hidden'); navigateTo('dashboard'); });

    // Exit Logic (Shared) - Re-added
    const handleExit = () => {
        try {
            const previousMode = state.app.mode;
            resetTestState();

            // Context-Aware Back
            if (previousMode === 'custom') {
                navigateTo('custom-text'); // Back to Library
                fetchFolders(); // Refresh list to be safe
            } else {
                navigateTo('dashboard'); // Back to Home
            }
        } catch (e) { console.error("Exit Error:", e); navigateTo('dashboard'); }
    };

    // Exit Button (Toolbar X)
    const exitBtn = document.getElementById('exitPracticeBtn');
    if (exitBtn) exitBtn.addEventListener('click', handleExit);

    // Top Left Back Button
    const backBtn = document.getElementById('topLeftBackBtn');
    if (backBtn) backBtn.addEventListener('click', handleExit);
}

/* --- Helpers --- */
function loadUser() {
    const saved = localStorage.getItem('typeMasterUser');
    if (saved) state.user = JSON.parse(saved);
    els.miniName.textContent = state.user.name;
    els.miniAvatar.textContent = state.user.avatar;
    els.profileNameInput.value = state.user.name;
    els.profileAvatarDisplay.textContent = state.user.avatar;
    if (document.getElementById('welcomeName')) document.getElementById('welcomeName').textContent = state.user.name;
}
function saveUser() { localStorage.setItem('typeMasterUser', JSON.stringify(state.user)); }

function renderEnglishLevels() {
    const container = document.getElementById('englishLevels');
    if (!container) return;
    container.innerHTML = '';

    ENGLISH_LEVELS.forEach(lvl => {
        const div = document.createElement('div');
        div.className = 'level-card';
        if (state.user.unlockedLevels >= lvl.level) div.classList.add('unlocked');
        else div.classList.add('locked');

        div.innerHTML = `
            <div class="lvl-num">${lvl.level}</div>
            <div class="lvl-info">
                <h4>${lvl.title}</h4>
                <p>Status: ${state.user.unlockedLevels >= lvl.level ? 'Unlocked' : 'Locked'}</p>
            </div>
            <button>${state.user.unlockedLevels >= lvl.level ? 'Start' : '🔒'}</button>
        `;

        if (state.user.unlockedLevels >= lvl.level) {
            div.onclick = () => {
                prepareTest(lvl.content, 'english');
                navigateTo('typing-practice');
            };
        }
        container.appendChild(div);
    });
}

function renderAvatarGrid() {
    const grid = document.getElementById('avatarGrid');
    if (!grid) return;
    grid.innerHTML = '';
    AVATARS.forEach(av => {
        const span = document.createElement('span');
        span.textContent = av;
        span.onclick = () => {
            state.user.avatar = av;
            els.profileAvatarDisplay.textContent = av;
            saveUser();
            loadUser(); // Refresh mini profile
        };
        grid.appendChild(span);
    });
}
function getPerformanceRating(w, a) { return w > 40 && a > 90 ? "⭐ Awesome!" : "💪 Keep Going"; }
function getRandomText() { return SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)]; }
function resetTestState() {
    clearInterval(state.app.timerInterval);
    state.app.timerStarted = false;
    state.app.typedChars = 0;
    state.app.errors = 0;
    // New Cumulative Tracking
    state.app.history = { typed: 0, errors: 0 };

    els.wpm.textContent = '0';
    els.progressBar.style.width = '0%';
    document.body.classList.remove('focus-mode'); // Exit Focus Mode
}


/* --- Toast System --- */
function showToast(message, type = 'success') {
    // Lazy create container
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    // Basic icon support
    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span style="margin-right:8px">${icon}</span> ${message}`;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

async function createFolder(name, parentId = null) {
    try {
        const res = await fetch(`${API_URL}/folders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, parent_id: parentId })
        });
        const json = await res.json();

        await fetchFolders(); // Refresh
        if (!parentId) els.folderSelect.value = json.id; // Select if root

        showToast(`Folder "${name}" created!`);
    } catch (e) {
        console.error(e);
        showToast("Error creating folder", "error");
    }
}

init();
