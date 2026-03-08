const API_BASE = import.meta.env.VITE_API_URL || '';

export const saveHistoryToDB = async (historyEntry) => {
    const token = localStorage.getItem('fluency_token');
    if (!token) throw new Error("Not logged in");

    const res = await fetch(`${API_BASE}/api/history`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(historyEntry)
    });

    if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save history");
    }
    return await res.json();
};

export const fetchHistoryFromDB = async () => {
    const token = localStorage.getItem('fluency_token');
    if (!token) return [];

    const res = await fetch(`${API_BASE}/api/history`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) return [];
    return await res.json();
};
