// Frontend service — now routes through the backend for Claude analysis
const API_BASE = import.meta.env.VITE_API_URL || '';

export const analyzeTranscript = async (transcript) => {
  const token = localStorage.getItem('fluency_token');
  if (!token) throw new Error('Not authenticated. Please log in again.');

  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ transcript }),
  });

  if (!response.ok) {
    let errMsg = `Analysis failed (HTTP ${response.status})`;
    try {
      const errData = await response.json();
      errMsg = errData.error || errMsg;
    } catch (_) { }
    throw new Error(errMsg);
  }

  const data = await response.json();
  return data;
};
