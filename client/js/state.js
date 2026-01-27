export const state = {
    user: {
        name: "Guest",
        avatar: "👤",
        role: "user",
        stats: { testsTaken: 0, bestWPM: 0, avgAccuracy: 0 },
        unlockedLessonId: "1.1"
    },
    app: {
        currentView: 'landing-page',
        isTestActive: false,
        isTestReady: false,
        mode: 'random',
        currentText: "",
        startTime: null,
        timerInterval: null,
        lastInputTime: null,
        timerPaused: false,

        // Timer Settings
        limitType: 'standard', // 'standard' (60s), 'custom_fixed', 'infinite'
        customTimeMin: 0,
        timeElapsed: 0,
        timeLeft: 60,

        timerStarted: false,
        typedChars: 0,
        errors: 0,
        correctChars: 0,

        editingFileId: null, // Custom Text Edit State
        history: { typed: 0, errors: 0 } // Cumulative for current session
    }
};

export const els = {};

export function initRefs() {
    // Navigation
    els.navItems = document.querySelectorAll('.nav-item');
    els.viewSections = document.querySelectorAll('.view-section');
    els.pageTitle = document.getElementById('pageTitle');
    els.topBar = document.querySelector('.top-bar');

    // Config
    els.timeLimitInput = document.getElementById('timeLimitInput');
    els.viewModeSelect = document.getElementById('viewModeSelect');
    els.showStatsCheck = document.getElementById('showStatsCheck');
    els.statsSidebar = document.getElementById('statsSidebar');

    // Typing Area
    els.textDisplay = document.getElementById('textDisplay');
    els.lineNumbers = document.getElementById('lineNumbers');
    els.userInput = document.getElementById('userInput');
    els.timer = document.getElementById('timer');
    els.wpm = document.getElementById('wpm');
    els.accuracy = document.getElementById('accuracy');
    els.errors = document.getElementById('errors');
    els.startBtn = document.getElementById('startBtn');
    els.resetBtn = document.getElementById('resetBtn');
    els.progressBar = document.getElementById('progressBar');
    els.overlayMessage = document.getElementById('overlayMessage');

    // Library / Custom
    els.customInput = document.getElementById('customTextInput');
    els.customFileName = document.getElementById('customFileName');
    els.startCustomBtn = document.getElementById('startCustomBtn');
    els.saveFileBtn = document.getElementById('saveFileBtn');
    els.folderSelect = document.getElementById('folderSelect');
    els.createFolderBtn = document.getElementById('createFolderBtn');
    els.libraryExplorer = document.getElementById('libraryExplorer');

    // Profile
    els.profileBtn = document.getElementById('profileBtn');
    els.miniProfile = document.getElementById('miniProfile');
    els.topProfileActions = document.getElementById('authActions');
    els.profileAvatarDisplay = document.getElementById('profileAvatarDisplay');
    els.profileNameInput = document.getElementById('profileNameInput');
    els.avatarGrid = document.getElementById('avatarGrid');
    els.saveProfileBtn = document.getElementById('saveProfileBtn');
    els.miniName = document.getElementById('miniName');
    els.miniAvatar = document.getElementById('miniAvatar');
    els.logoutBtn = document.getElementById('logoutBtn');

    // Welcome
    els.welcomeName = document.getElementById('welcomeName');

    // Modals
    els.resultsModal = document.getElementById('resultsModal');
    els.finalWPM = document.getElementById('finalWPM');
    els.finalAccuracy = document.getElementById('finalAccuracy');
    els.performanceRating = document.getElementById('performanceRating');
    els.tryAgainBtn = document.getElementById('tryAgainBtn');
    els.nextLessonBtn = document.getElementById('nextLessonBtn');
    els.homeBtn = document.getElementById('homeBtn');

    // Auth Modal
    els.authModal = document.getElementById('authModal');
    els.authTitle = document.getElementById('authTitle');
    els.authName = document.getElementById('authName');
    els.authEmail = document.getElementById('authEmail');
    els.authPass = document.getElementById('authPass');
    els.authSubmitBtn = document.getElementById('authSubmitBtn');
    els.authSwitchLink = document.getElementById('authSwitchLink');
    els.authCloseBtn = document.getElementById('authCloseBtn');

    // Virtual Keyboard
    els.virtualKeyboard = document.getElementById('virtualKeyboard');
    // Navigation Buttons
    els.backBtn = document.getElementById('topLeftBackBtn');
    els.exitPracticeBtn = document.getElementById('exitPracticeBtn');

    // English Levels Container
    els.englishLevels = document.getElementById('englishLevels');

    // Admin
    els.adminUserCount = document.getElementById('adminUserCount');
}
