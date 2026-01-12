# 💻 Developer Guide: The Vibe Coder's Handbook

Welcome to the internal workings of **LogicType**.
This guide is written for developers who want to understand the *Soul* of the project, not just the syntax.

## 🎵 The Code Philosophy (The Vibe)

1.  **Keep It Simple (KISS)**: We don't use React, Vue, or Angular. Why? Because for a typing app, **latency matters**. Raw DOM manipulation gives us the closest connection to the user's keystrokes.
2.  **Visuals First**: If it looks boring, you won't practice. We prioritize "Game Juice"—animations, glows, sound (future), and slick transitions.
3.  **Self-Contained**: The logic is concentrated in `script.js`. It's a monolith file by design—everything regarding the typing state is in one place, making it easy to "hold the whole app in your head".

## 🛠️ How to Hack

### 1. Where do I change the colors?
Open `client/style.css`. Look at the `:root` block at the top.
We use CSS Variables for **Theming**.
*   `--primary`: The Gold accent color (`#e2b714`). Change this to change the brand personality.
*   `--bg-dark` / `--bg-sidebar`: The dark mode canvas.

### 2. How does the Typing Engine work?
It's an **Overlay System**.
*   **The Input**: There is a `<textarea id="userInput">` that captures your keystrokes.
*   **The Display**: There is a `div` (`#textDisplay`) that renders the colored HTML (Green/Red characters).
*   **The Magic**: We force the Input to be transparent and sit *exactly* on top (or synced via scroll) of the Display. The user thinks they are typing in the display, but they are typing in the hidden textarea.

### 3. Adding a New Feature: "Sound Effects"
If you want to add typewriter sounds:
1.  **Find the Loop**: Go to `script.js` and find the `handleInput(e)` function.
2.  **Add Logic**:
    ```javascript
    // Inside handleInput
    const audio = new Audio('click.mp3');
    audio.play();
    ```
3.  **Profit**: Instant vibe upgrade.

## 🐛 Debugging Tips

*   **State Inspection**: In the Browser Console, type `state`.
    *   The `state` object is global (exposed). You can see `state.app.currentText`, `state.app.errors`, etc.
*   **Visual Debugging**: If the cursor looks misaligned, add `background: red; opacity: 0.5;` to the `#userInput` style in Chrome DevTools. You'll see if the invisible text box is drifting away from the visible text.

## 🌳 Git Workflow

We follow a simple but strict branching strategy to keep `main` stable.

1.  **`dev` (The Work Zone)**:
    *   This is the active development branch. All new features, bug fixes, and experiments happen here.
    *   Think of it as the "Nightly Build". It might break, but it has the latest cool stuff.
    *   **Rule**: Always check out `dev` before starting work (`git checkout dev`).

2.  **`main` (The Holy Grail)**:
    *   This branch is **Production Ready**. It only contains code that has been verified on `dev`.
    *   We **DO NOT** commit directly to `main`.
    *   **Rule**: Changes flow from `dev` -> `main` only when they are perfect.

---

## 📝 Common Tasks

### Adding a new Navigation Tab
1.  **HTML**: Add a `<li class="nav-item" data-view="my-new-view">` in `index.html`.
2.  **HTML**: Add a `<section id="my-new-view" class="view-section hidden">` for the content.
3.  **CSS**: No changes needed (General styles handle it).
4.  **JS**: The `navigateTo()` function in `script.js` automatically handles switching based on the `id` matching the `data-view`. **Zero JS code required!**

### Updating the Database
If you add a column to `folders`:
1.  Open `server/server.js`.
2.  Find `createTables()`.
3.  Add the column to the `CREATE TABLE` string (for new users).
4.  Add a `db.run("ALTER TABLE ...")` block (for existing users migration).

---
*Happy Coding. May your WPM be high and your bugs be low.*
