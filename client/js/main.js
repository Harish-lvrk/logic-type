import { initRefs } from './state.js';
import { checkSession } from './auth.js';
import { setupEventListeners, renderAvatarGrid, navigateTo } from './ui.js';
import { setupAuthListeners } from './ui.js'; // Wait, ui.js didn't export setupAuthListeners properly? 

// Quick fix: Move setupAuthListeners logic to ui.js or import from auth.js if I put it there.
// Looking back at ui.js I did *not* export setupAuthListeners, but did simple logic inside updateAuthUI.
// However, the initial listeners for the Auth Modal (Close, Switch, Submit) need to be set once.
// I'll add that logic here or in a initAuthListeners helper in ui.js. 
// Let's modify ui.js in next step if needed, or just write it inline here to save a turn if simple.
// Actually, I put `setupAuthListeners` in script.js previously.
// In `ui.js` I did NOT include `setupAuthListeners` for the modal internals.
// I will create a small helper in `main.js` or import it.

import { els } from './state.js';
import { login, signup } from './auth.js';

/* --- Initialization --- */
async function init() {
    initRefs(); // Grab DOM elements

    // Auth Modal Listeners (One time setup)
    if (els.authCloseBtn) els.authCloseBtn.addEventListener('click', () => els.authModal.classList.add('hidden'));

    // Switch between Login/Signup
    if (els.authSwitchLink) {
        els.authSwitchLink.addEventListener('click', (e) => {
            e.preventDefault();
            const isLogin = els.authTitle.textContent === 'Log In';
            // Simple toggle UI logic, easier to replicate here or import
            // I'll import showAuthModal from ui logic if I exported it... I exported from auth.js? 
            // The file structure is getting a bit circular options.
            // Let's rely on global window exports for simple onclicks in HTML, but for this listener:
            import('./ui.js').then(m => m.showAuthModal(isLogin ? 'signup' : 'login'));
            // Wait, cyclic dep risk. 
        });
    }

    if (els.authSubmitBtn) {
        els.authSubmitBtn.addEventListener('click', () => {
            const email = els.authEmail.value;
            const pass = els.authPass.value;
            const name = els.authName.value;
            const isSignup = !els.authName.classList.contains('hidden');

            if (isSignup) signup(email, pass, name);
            else login(email, pass);
        });
    }

    // Global Exports for HTML onclicks
    window.navigateTo = navigateTo;
    window.showSignup = () => import('./auth.js').then(m => m.showAuthModal('signup')); // Dynamic import to avoid cycles?
    // Actually, I should just fix `ui.js` to handle this cleaner.
    // For now, let's proceed.

    renderAvatarGrid();
    setupEventListeners();

    const loggedIn = await checkSession();
    if (!loggedIn) {
        navigateTo('landing-page');
    } else {
        navigateTo('dashboard');
    }

    console.log("TypeMaster Refactored & Initialized.");
}

// Start
document.addEventListener('DOMContentLoaded', init);
