/* Shared auth guard + API client for all pages */

const API_BASE = '/api';

function getToken() { return localStorage.getItem('aura_token'); }
function getUserId() { return localStorage.getItem('aura_user_id'); }
function isLoggedIn() { return !!getToken(); }

function saveAuth({ token, userId }) {
  localStorage.setItem('aura_token', token);
  localStorage.setItem('aura_user_id', String(userId));
}

function logout() {
  localStorage.removeItem('aura_token');
  localStorage.removeItem('aura_user_id');
  window.location.href = '/login.html';
}

async function apiFetch(method, path, body) {
  const res = await fetch(API_BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: 'Bearer ' + getToken() } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await res.json();
  if (res.status === 401) { logout(); return; }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

/* Redirect to login if not authenticated (call on protected pages) */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

/* Wire logout buttons */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-action="logout"]').forEach(btn => {
    btn.addEventListener('click', logout);
  });
});
