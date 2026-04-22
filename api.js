/* ═══════════════════════════════════════════
   AURA — Frontend API Client
═══════════════════════════════════════════ */

const API = (() => {
  const BASE = '/api';
  const token = () => localStorage.getItem('aura_token');

  async function request(method, path, body) {
    const res = await fetch(BASE + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token() ? { Authorization: 'Bearer ' + token() } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  return {
    isLoggedIn: () => !!token(),
    userId: () => localStorage.getItem('aura_user_id'),
    auth: {
      register: (email, password, name, age, city) =>
        request('POST', '/auth/register', { email, password, name, age, city }),
      login: (email, password) =>
        request('POST', '/auth/login', { email, password }),
      logout: () => {
        localStorage.removeItem('aura_token');
        localStorage.removeItem('aura_user_id');
      },
      save: ({ token: t, userId: id }) => {
        localStorage.setItem('aura_token', t);
        localStorage.setItem('aura_user_id', String(id));
      }
    },
    profiles: {
      getAll: () => request('GET', '/profiles'),
      getMe: () => request('GET', '/profiles/me'),
      updateMe: (data) => request('PUT', '/profiles/me', data),
    },
    swipes: {
      swipe: (swiped_id, direction) => request('POST', '/swipes', { swiped_id, direction }),
      getMatches: () => request('GET', '/swipes/matches')
    },
    messages: {
      send: (receiver_id, content) => request('POST', '/messages', { receiver_id, content }),
      getConversation: (matchId) => request('GET', '/messages/' + matchId)
    }
  };
})();

/* ═══════════════════════════════════════════
   AUTH MODAL
═══════════════════════════════════════════ */

window.showAuthModal = function(defaultTab) {
  if (document.getElementById('auth-modal')) return;

  const style = document.createElement('style');
  style.id = 'auth-modal-style';
  style.textContent = `
    #auth-modal {
      position: fixed; inset: 0; z-index: 99999;
      display: flex; align-items: center; justify-content: center;
    }
    .auth-backdrop {
      position: absolute; inset: 0;
      background: rgba(0,0,0,0.85);
      backdrop-filter: blur(12px);
    }
    .auth-box {
      position: relative; z-index: 1;
      width: 100%; max-width: 400px; margin: 1rem;
      padding: 2.5rem 2rem; border-radius: 24px;
      border: 1px solid rgba(157,78,255,0.25);
      background: rgba(15,10,30,0.95);
    }
    .auth-logo {
      font-size: 1.5rem; font-weight: 800; letter-spacing: 0.1em;
      text-align: center; margin-bottom: 1.5rem;
      background: linear-gradient(135deg,#9d4eff,#ff4fa0);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .auth-tabs {
      display: flex; gap: 0.5rem; margin-bottom: 1.5rem;
      background: rgba(255,255,255,0.05); border-radius: 12px; padding: 4px;
    }
    .auth-tab {
      flex: 1; padding: 0.5rem; border: none; border-radius: 10px;
      background: transparent; color: rgba(255,255,255,0.5);
      cursor: pointer; font-size: 0.9rem; font-weight: 600; transition: all 0.2s;
    }
    .auth-tab.active { background: linear-gradient(135deg,#9d4eff,#ff4fa0); color: #fff; }
    .auth-field { margin-bottom: 0.75rem; }
    .auth-field input {
      width: 100%; padding: 0.75rem 1rem; border-radius: 12px;
      border: 1px solid rgba(157,78,255,0.2);
      background: rgba(255,255,255,0.05); color: #fff;
      font-size: 0.95rem; outline: none; box-sizing: border-box; transition: border-color 0.2s;
    }
    .auth-field input:focus { border-color: #9d4eff; }
    .auth-error { color: #ff4fa0; font-size: 0.85rem; min-height: 1.2rem; margin-bottom: 0.5rem; text-align: center; }
    #auth-submit { margin-top: 0.5rem; width: 100%; }
  `;
  document.head.appendChild(style);

  const modal = document.createElement('div');
  modal.id = 'auth-modal';
  modal.innerHTML = `
    <div class="auth-backdrop"></div>
    <div class="auth-box glass">
      <div class="auth-logo"><span class="logo-icon">✦</span> AURA</div>
      <div class="auth-tabs">
        <button class="auth-tab active" data-tab="login">Log In</button>
        <button class="auth-tab" data-tab="register">Sign Up</button>
      </div>
      <form id="auth-form">
        <div class="auth-field" id="field-name" style="display:none">
          <input type="text" id="auth-name" placeholder="Your name" autocomplete="name"/>
        </div>
        <div class="auth-field" id="field-age" style="display:none">
          <input type="number" id="auth-age" placeholder="Age" min="18" max="99"/>
        </div>
        <div class="auth-field" id="field-city" style="display:none">
          <input type="text" id="auth-city" placeholder="City (optional)"/>
        </div>
        <div class="auth-field">
          <input type="email" id="auth-email" placeholder="Email" required autocomplete="email"/>
        </div>
        <div class="auth-field">
          <input type="password" id="auth-password" placeholder="Password" required autocomplete="current-password"/>
        </div>
        <div class="auth-error" id="auth-error"></div>
        <button type="submit" class="btn-primary full-width" id="auth-submit">
          <span id="auth-submit-label">Log In</span>
          <div class="btn-glow"></div>
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  let mode = defaultTab || 'login';

  function setMode(m) {
    mode = m;
    modal.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === m));
    modal.querySelector('#field-name').style.display = m === 'register' ? 'block' : 'none';
    modal.querySelector('#field-age').style.display = m === 'register' ? 'block' : 'none';
    modal.querySelector('#field-city').style.display = m === 'register' ? 'block' : 'none';
    modal.querySelector('#auth-submit-label').textContent = m === 'login' ? 'Log In' : 'Create Account';
    modal.querySelector('#auth-error').textContent = '';
  }
  setMode(mode);

  modal.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => setMode(tab.dataset.tab));
  });

  modal.querySelector('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = modal.querySelector('#auth-error');
    const btn = modal.querySelector('#auth-submit');
    errEl.textContent = '';
    btn.disabled = true;

    const email = modal.querySelector('#auth-email').value.trim();
    const password = modal.querySelector('#auth-password').value;

    try {
      let result;
      if (mode === 'login') {
        result = await API.auth.login(email, password);
      } else {
        const name = modal.querySelector('#auth-name').value.trim();
        const age = parseInt(modal.querySelector('#auth-age').value) || null;
        const city = modal.querySelector('#auth-city').value.trim();
        if (!name) { errEl.textContent = 'Name is required'; btn.disabled = false; return; }
        result = await API.auth.register(email, password, name, age, city);
      }
      API.auth.save(result);
      modal.remove();
      document.getElementById('auth-modal-style')?.remove();
      window.__auraAuthPending = false;
      if (typeof initApp === 'function') initApp();
    } catch (err) {
      errEl.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
};

/* ═══════════════════════════════════════════
   AUTH GATE — block app until logged in
═══════════════════════════════════════════ */

if (!API.isLoggedIn()) {
  window.__auraAuthPending = true;
  // Show modal after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.showAuthModal());
  } else {
    window.showAuthModal();
  }
}

/* ═══════════════════════════════════════════
   REAL PROFILES LOADER
═══════════════════════════════════════════ */

async function loadRealProfiles() {
  try {
    const profiles = await API.profiles.getAll();
    return profiles.map(p => ({
      name: p.name,
      age: p.age || '?',
      city: p.city || 'Unknown',
      img: p.photo_url || `https://i.pravatar.cc/400?u=${p.id}`,
      tags: Array.isArray(p.tags) ? p.tags : [],
      match: Math.floor(Math.random() * 15) + 85,
      id: p.id
    }));
  } catch {
    return null;
  }
}

/* ═══════════════════════════════════════════
   BACKEND SWIPE BRIDGE
═══════════════════════════════════════════ */

window.__backendSwipe = async function(profileId, direction) {
  if (!API.isLoggedIn() || !profileId) return false;
  try {
    const result = await API.swipes.swipe(profileId, direction);
    return result.matched;
  } catch { return false; }
};
