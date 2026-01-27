# 🏗 Architecture & System Design

## 🧠 The Mind Map

LogicType follows a classic **Client-Server** architecture, designed for simplicity and performance. It avoids heavy frontend frameworks in favor of raw speed and control.

```mermaid
graph TD
    User((👤 User))
    Browser[🌐 Web Browser / Client]
    Server[🖥️ Node.js Express Server]
    DB[(🗄️ SQLite Database)]

    User -->|Types code/text| Browser
    User -->|Clicks 'Save'| Browser
    
    subgraph Frontend [typing-test/client]
        UI[index.html]
        Logic[script.js]
        Style[style.css]
        UI -- Events --> Logic
        Logic -- DOM Updates --> UI
    end

    Browser -->|HTTP API Requests| Server
    
    subgraph Backend [typing-test/server]
        API[server.js Routes]
        FS[File System]
    end

    Server -- SQL Queries --> DB
    DB -- Result Set --> Server
    Server -- JSON Response --> Browser
```

## 📂 Project Structure

```text
typing-game/
├── README.md               # You are here
├── docs/                   # Detailed documentation
└── typing-test/
    ├── client/             # Frontend Logic
    │   ├── index.html      # The Skeleton (DOM Structure)
    │   ├── style.css       # The Skin (Theme, Layout, Animations)
    │   └── script.js       # The Brain (Typing Engine, API Calls)
    └── server/             # Backend Logic
        ├── server.js       # The Nerve Center (API Routes, DB Connection)
        ├── package.json    # Dependencies (Express, SQLite3)
        └── typing_app.db   # The Memory (Persistent Storage)
```

## 🧩 Key Components

### 1. The Frontend (`client/script.js`)
The specialized typing engine.
*   **State Machine**: Wraps everything in a `state` object (`state.app`, `state.user`). This makes debugging easy—just inspect `state` in the console.
*   **Typing Loop**: Listens for `keydown`. Compares `userInput` vs `currentText`.
    *   *Real-time Sync*: Uses `scroll` listeners to keep the "Overlay Text" perfectly aligned with the "Input Box".
*   **Library Manager**: A recursive tree renderer that handles the Nested Folder UI.

### 2. The Backend (`server/server.js`)
A lightweight Express app.
*   **Static Serving**: Serves the `../client` folder directly at `/`.
*   **API Layer**: JSON endpoints for data persistence.
    *   `GET /api/folders`: Fetches the entire directory structure.
    *   `POST /api/folders`: Creates new nodes (Supports `parent_id` for nesting).
    *   `GET /api/folders/:id/files`: Fetches content for a specific leaf node.

## 🔄 Data Flow: "The Lifecycle of a Custom Snippet"

1.  **Creation**: User clicks "➕ New File", types code, selects a folder.
2.  **Transmission**: `script.js` gathers the data and sends a `POST` request to `server.js`.
3.  **Persistence**: `server.js` validates the input and runs an `INSERT` SQL query into the `files` table in SQLite.
4.  **Retrieval**: Next time you load the app, `fetchFolders()` builds the tree, and clicking a folder calls `fetchFiles()` to pull that data back from SQLite.

