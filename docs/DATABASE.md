# 🗄️ Database Schema & Logic

LogicType uses **SQLite** for its database.
**Why?** It's serverless, zero-configuration, and stores everything in a single file (`typing_app.db`). This makes the project extremely portable. You can literally copy-paste the project folder, and your data comes with it.

## 📊 Entity Relationship Diagram

```mermaid
erDiagram
    FOLDERS {
        int id PK
        string name
        int parent_id FK "Self-Reference for Nesting"
        datetime created_at
    }

    FILES {
        int id PK
        int folder_id FK
        string name
        text content
        datetime created_at
    }

    FOLDERS ||--o{ FOLDERS : "contains subfolders"
    FOLDERS ||--o{ FILES : "contains files"
```

## 📝 Tables Explained

### 1. `folders`
This table stores the hierarchy of your knowledge base.
*   **`id`**: Unique identifier.
*   **`name`**: The display name (e.g., "Javascript", "React").
*   **`parent_id`**: *The Magic Column*.
    *   If `NULL`: It is a **Root Folder**.
    *   If `Value`: It creates a **Subfolder** inside the folder with that ID.
    *   *This allows infinite nesting depth.*

### 2. `files`
This table stores your actual content/snippets.
*   **`folder_id`**: Links the file to a specific folder.
*   **`content`**: The actual text/code you practice typing.

### 3. `custom_texts` (Legacy)
*   Used in early versions for flat file storage. Kept for backward compatibility but largely superseded by the Library system.

## 🧠 How the Recursive Logic Works

The "Folders within Folders" feature isn't just UI magic—it's database structure.

**Scenario**: You have a structure `Coding > Web > HTML`.

1.  **DB Row 1**: `id: 10, name: "Coding", parent_id: NULL`
2.  **DB Row 2**: `id: 11, name: "Web", parent_id: 10` (Child of Coding)
3.  **DB Row 3**: `id: 12, name: "HTML", parent_id: 11` (Child of Web)

**Backend Processing**:
The API currently returns a **flat list** of all folders (`SELECT * FROM folders`).
The **Frontend (`script.js`)** performs the "Rehydration":
1.  It iterates the list.
2.  It uses a `Map` to link children to their `parent_id`.
3.  It renders the tree recursively.

## 🔮 Future Improvements
*   **Users Table**: Currently, the app is single-user (local). Adding a `user_id` column to all tables would enable multi-user support.
*   **Tags**: a `tags` table with a many-to-many relationship to `files` for better searching.
