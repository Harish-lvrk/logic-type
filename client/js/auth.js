import { state, els } from './state.js';
import { navigateTo, updateAuthUI } from './ui.js';

const API_URL = 'http://localhost:3000';

export async function checkSession() {
    try {
        const res = await fetch(`${API_URL}/auth/me`);
        if (res.ok) {
            const data = await res.json();
            if (data.user) {
                state.user = { ...state.user, ...data.user };
                updateAuthUI(true);
                // Don't auto-navigate if checking session on load, 
                // but main.js logic determines where to go. 
                // Return true to indicate logged in.
                return true;
            }
        }
    } catch (e) { console.warn("Session check failed", e); }

    updateAuthUI(false);
    return false;
}

export async function login(email, password) {
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
            state.user = { ...state.user, ...data.user };
            updateAuthUI(true);
            navigateTo('dashboard');
            els.authModal.classList.add('hidden');
            showToast(`Welcome back, ${state.user.name}!`);
        } else {
            showToast(data.message || "Login failed", "error");
        }
    } catch (e) { showToast("Network error", "error"); }
}

export async function signup(email, password, name) {
    try {
        const res = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });
        const data = await res.json();
        if (res.ok) {
            state.user = { ...state.user, ...data.user };
            updateAuthUI(true);
            navigateTo('dashboard');
            els.authModal.classList.add('hidden');
            showToast("Account created!");
        } else {
            showToast(data.error || "Signup failed", "error");
        }
    } catch (e) { showToast("Network error", "error"); }
}

export async function logout() {
    await fetch(`${API_URL}/auth/logout`, { method: 'POST' });
    state.user = { name: "Guest", role: 'user', avatar: "👤", stats: { testsTaken: 0, bestWPM: 0 } };
    updateAuthUI(false);
    navigateTo('landing-page');
    showToast("Logged out");
}

export function saveUser() {
    // Legacy localStorage logic or syncing?
    // With backend auth, we rely on backend, but if there's local settings (like current theme), save here.
    // For now, no-op or local cache if needed.
    localStorage.setItem('typeMasterUser', JSON.stringify(state.user));
}

export function loadUserLocal() {
    // Optional fallback if API fails
    const saved = localStorage.getItem('typeMasterUser');
    if (saved) {
        // state.user = JSON.parse(saved); // Conflict with server state?
    }
}

function showToast(msg, type = 'success') {
    // Temporary binding to global window function if UI defines it, 
    // or import. For circular dep reasons, maybe define showToast in ui.js and import here.
    if (window.showToast) window.showToast(msg, type);
}
