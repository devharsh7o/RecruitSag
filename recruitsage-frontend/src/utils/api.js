// src/utils/api.js
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

export async function refreshTokenIfNeeded() {
  const token = getToken();
  if (!token) return null;
  
  // Quick token validation (check if expired)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp * 1000 < Date.now()) {
      console.log('🔄 Token expired - clearing');
      localStorage.removeItem('token');
      window.location.href = '/signin';
      return null;
    }
  } catch (e) {
    console.log('❌ Invalid token format');
    localStorage.removeItem('token');
    window.location.href = '/signin';
    return null;
  }
  return token;
}

async function authFetch(path, options = {}) {
  // 🔧 FIX: Always refresh token check
  const token = await refreshTokenIfNeeded();
  
  console.log('🔗 API Call:', `${API_URL}${path}`);
  console.log('🔑 TOKEN:', token ? `${token.substring(0, 20)}...` : 'MISSING');
  
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error('❌ API Error:', res.status, errorText);
    
    // Auto-refresh on 401
    if (res.status === 401) {
      console.log('🔄 Auto-refreshing token...');
      localStorage.removeItem('token');
      window.location.href = '/signin?session_expired=true';
    }
    
    throw new Error(errorText || `HTTP ${res.status}`);
  }
  
  return res.json();
}

// Job API functions
export async function getJobs() {
  return authFetch("/jobs");
}

export async function createJob(data) {
  return authFetch("/jobs", { method: "POST", body: JSON.stringify(data) });
}

export async function updateJob(id, data) {
  return authFetch(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export async function deleteJob(id) {
  return authFetch(`/jobs/${id}`, { method: "DELETE" });
}

export async function getJobApplications(jobId) {
  return authFetch(`/jobs/${jobId}/applications`);
}
