const API_BASE = 'http://localhost:3000/api';

export async function fetchFolders() {
    try {
        const res = await fetch(`${API_BASE}/folders`);
        return await res.json();
    } catch (e) { console.error(e); return { data: [] }; }
}

export async function createFolder(name, parentId = null) {
    try {
        const res = await fetch(`${API_BASE}/folders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, parent_id: parentId })
        });
        return await res.json();
    } catch (e) { throw e; }
}

export async function updateFolder(id, name) {
    try {
        await fetch(`${API_BASE}/folders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
    } catch (e) { throw e; }
}

export async function deleteFolder(id) {
    try {
        await fetch(`${API_BASE}/folders/${id}`, { method: 'DELETE' });
    } catch (e) { throw e; }
}

export async function fetchFiles(folderId) {
    try {
        const res = await fetch(`${API_BASE}/folders/${folderId}/files`);
        return await res.json();
    } catch (e) { console.error(e); return { data: [] }; }
}

export async function saveFile(fileData) {
    // Determine Create or Update inside calling logic or here?
    // Let's keep it simple: separate Create / Update
}

export async function createFile(folderId, name, content) {
    const res = await fetch(`${API_BASE}/files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder_id: folderId, name, content })
    });
    return await res.json();
}

export async function updateFile(id, name, content) {
    await fetch(`${API_BASE}/files/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, content })
    });
}

export async function deleteFile(id) {
    await fetch(`${API_BASE}/files/${id}`, { method: 'DELETE' });
}

export async function fetchAdminStats() {
    try {
        const res = await fetch(`${API_BASE}/admin/stats`);
        return await res.json();
    } catch (e) { return { userCount: 0 }; }
}
