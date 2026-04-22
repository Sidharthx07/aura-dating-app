/* ═══════════════════════════════════════════════
   AURA — Premium Dating App JS
   Three.js · GSAP · ScrollTrigger · Interactions
═══════════════════════════════════════════════ */

'use strict';

// ── GSAP setup ──
gsap.registerPlugin(ScrollTrigger);

// ══════════════════════════════════════════════
// LOADER
// ══════════════════════════════════════════════
(function initLoader() {
  const canvas = document.getElementById('loader-canvas');
  const ctx = canvas.getContext('2d');
  const size = 120;
  canvas.width = size;
  canvas.height = size;

  let angle = 0;
  let frame;

  function drawSpinner() {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2, cy = size / 2, r = 40;

    // Background ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(157,78,255,0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Spinning arc
    const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    grad.addColorStop(0, '#9d4eff');
    grad.addColorStop(1, '#ff4fa0');

    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + Math.PI * 1.4);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#9d4eff';
    ctx.fill();

    angle += 0.06;
    frame = requestAnimationFrame(drawSpinner);
  }

  drawSpinner();

  // Fill loader bar
  requestAnimationFrame(() => {
    document.querySelector('.loader-fill').style.width = '100%';
  });

  // Hide loader
  setTimeout(() => {
    cancelAnimationFrame(frame);
    gsap.to('#loader', {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut',
      onComplete: () => {
        document.getElementById('loader').style.display = 'none';
        if (!window.__auraAuthPending) initApp();
      }
    });
  }, 2400);
})();

// ══════════════════════════════════════════════
// MAIN APP INIT
// ══════════════════════════════════════════════
function initApp() {
  // Wire nav auth buttons
  const loginBtn = document.getElementById('nav-login-btn');
  const logoutBtn = document.getElementById('nav-logout-btn');
  const matchesBtn = document.getElementById('nav-matches-btn');

  if (typeof API !== 'undefined' && API.isLoggedIn()) {
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = '';
    if (matchesBtn) matchesBtn.style.display = '';
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      API.auth.logout();
      location.reload();
    });
  }

  if (matchesBtn) {
    matchesBtn.addEventListener('click', async () => {
      const matches = await API.swipes.getMatches();
      alert(matches.length
        ? '💫 Your matches:\n' + matches.map(m => `${m.name}${m.age ? ', ' + m.age : ''}${m.city ? ' — ' + m.city : ''}`).join('\n')
        : 'No matches yet — keep swiping!');
    });
  }

  // ── Wire CTA buttons ──
  function scrollTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openAuthOrScroll(sectionId) {
    if (typeof API !== 'undefined' && API.isLoggedIn()) {
      scrollTo(sectionId);
    } else {
      // Re-show auth modal
      if (typeof showAuthModal === 'function') showAuthModal();
      else location.reload();
    }
  }

  // Hero: "Start Matching Free"
  document.querySelectorAll('.hero-cta .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => openAuthOrScroll('swipe-demo'));
  });

  // Hero: "Watch Demo"
  document.querySelectorAll('.hero-cta .btn-ghost').forEach(btn => {
    btn.addEventListener('click', () => scrollTo('swipe-demo'));
  });

  // Nav: "Get Started"
  const navLoginBtn = document.getElementById('nav-login-btn');
  if (navLoginBtn) navLoginBtn.addEventListener('click', () => openAuthOrScroll('swipe-demo'));

  // Mobile menu: "Get Started"
  document.querySelectorAll('.mobile-menu .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => openAuthOrScroll('swipe-demo'));
  });

  // Chat section: "Try Messaging"
  document.querySelectorAll('#chat-preview .btn-primary').forEach(btn => {
    btn.addEventListener('click', () => openAuthOrScroll('chat-preview'));
  });

  // Pricing: all plan buttons
  document.querySelectorAll('.pricing-card button').forEach(btn => {
    btn.addEventListener('click', () => openAuthOrScroll('swipe-demo'));
  });

  // CTA section: "Download for iOS" / "Get on Android"
  document.querySelectorAll('#cta-section button').forEach(btn => {
    btn.addEventListener('click', () => openAuthOrScroll('swipe-demo'));
  });

  // AI suggestion chips in chat mockup
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const input = document.querySelector('.chat-input');
      if (input) input.textContent = chip.textContent.trim();
    });
  });

  // Chat send button
  const chatSend = document.querySelector('.chat-send');
  const chatInput = document.querySelector('.chat-input');
  if (chatSend && chatInput) {
    chatSend.addEventListener('click', () => {
      const text = chatInput.textContent.trim();
      if (!text || text === 'Type a message...') return;
      const msgs = document.getElementById('chat-messages');
      const msg = document.createElement('div');
      msg.className = 'msg sent';
      msg.innerHTML = `<div class="msg-bubble">${text}</div>`;
      // Remove typing indicator, add message, re-add typing
      const typing = msgs.querySelector('.msg.typing');
      if (typing) typing.remove();
      msgs.appendChild(msg);
      const typingEl = document.createElement('div');
      typingEl.className = 'msg typing';
      typingEl.innerHTML = `<img src="https://i.pravatar.cc/32?img=47" alt=""/><div class="typing-dots"><span></span><span></span><span></span></div>`;
      msgs.appendChild(typingEl);
      msgs.scrollTop = msgs.scrollHeight;
      chatInput.textContent = 'Type a message...';
      gsap.fromTo(msg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    });
    chatInput.addEventListener('focus', () => {
      if (chatInput.textContent === 'Type a message...') chatInput.textContent = '';
    });
    chatInput.addEventListener('blur', () => {
      if (!chatInput.textContent.trim()) chatInput.textContent = 'Type a message...';
    });
  }

  initCursor();
  initNavbar();
  initMobileMenu();
  initHeroThreeJS();
  initHeroReveal();
  initScrollAnimations();
  initFloatingCards();
  initTiltCards();
  initMagneticButtons();
  initSwipeDeck();
  initTestimonials();
  initCTACanvas();
  initChatAnimation();
  initParallax();
}

// ══════════════════════════════════════════════
// CUSTOM CURSOR
// ══════════════════════════════════════════════
function initCursor() {
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.set(cursor, { x: mouseX, y: mouseY });
  });

  // Smooth follower
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    gsap.set(follower, { x: followerX, y: followerY });
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover states
  const hoverTargets = 'a, button, .swipe-card, .feature-card, .float-card, .testimonial';
  document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Hide on leave
  document.addEventListener('mouseleave', () => {
    gsap.to([cursor, follower], { opacity: 0, duration: 0.3 });
  });
  document.addEventListener('mouseenter', () => {
    gsap.to([cursor, follower], { opacity: 1, duration: 0.3 });
  });
}

// ══════════════════════════════════════════════
// NAVBAR
// ══════════════════════════════════════════════
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('mobile-menu');
  let open = false;

  toggle.addEventListener('click', () => {
    open = !open;
    menu.classList.toggle('open', open);
    const spans = toggle.querySelectorAll('span');
    if (open) {
      gsap.to(spans[0], { rotation: 45, y: 6.5, duration: 0.3 });
      gsap.to(spans[1], { opacity: 0, duration: 0.2 });
      gsap.to(spans[2], { rotation: -45, y: -6.5, duration: 0.3 });
    } else {
      gsap.to(spans, { rotation: 0, y: 0, opacity: 1, duration: 0.3 });
    }
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      open = false;
      menu.classList.remove('open');
      gsap.to(toggle.querySelectorAll('span'), { rotation: 0, y: 0, opacity: 1, duration: 0.3 });
    });
  });
}

// ══════════════════════════════════════════════
// HERO — THREE.JS PARTICLES
// ══════════════════════════════════════════════
function initHeroThreeJS() {
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
  camera.position.z = 5;

  // Particles
  const particleCount = 1200;
  const positions = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);
  const colors = new Float32Array(particleCount * 3);

  const colorPalette = [
    new THREE.Color('#9d4eff'),
    new THREE.Color('#ff4fa0'),
    new THREE.Color('#00e5ff'),
    new THREE.Color('#bf7bff'),
  ];

  for (let i = 0; i < particleCount; i++) {
    const r = 8 + Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi) - 4;
    scales[i] = Math.random();
    const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.04,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Floating rings
  function makeRing(r, tube, color) {
    const geo = new THREE.TorusGeometry(r, tube, 8, 80);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, wireframe: false });
    return new THREE.Mesh(geo, mat);
  }

  const ring1 = makeRing(3.5, 0.008, 0x9d4eff);
  ring1.rotation.x = Math.PI / 3;
  scene.add(ring1);

  const ring2 = makeRing(5, 0.006, 0xff4fa0);
  ring2.rotation.x = -Math.PI / 4;
  ring2.rotation.y = Math.PI / 5;
  scene.add(ring2);

  // Mouse parallax
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Resize
  function resize() {
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Animate
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.003;
    particles.rotation.y = t * 0.15 + mx * 0.05;
    particles.rotation.x = my * 0.03;
    ring1.rotation.z = t * 0.2;
    ring2.rotation.z = -t * 0.12;
    ring1.rotation.x = Math.PI / 3 + my * 0.02;
    ring2.rotation.y = Math.PI / 5 + mx * 0.02;
    camera.position.x += (mx * 0.3 - camera.position.x) * 0.05;
    camera.position.y += (-my * 0.2 - camera.position.y) * 0.05;
    renderer.render(scene, camera);
  }
  animate();
}

// ══════════════════════════════════════════════
// HERO REVEAL
// ══════════════════════════════════════════════
function initHeroReveal() {
  gsap.fromTo('#hero .reveal-up', {
    opacity: 0, y: 40
  }, {
    opacity: 1, y: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.12,
    delay: 0.2
  });
}

// ══════════════════════════════════════════════
// SCROLL ANIMATIONS
// ══════════════════════════════════════════════
function initScrollAnimations() {
  // Reveal up elements
  gsap.utils.toArray('section:not(#hero) .reveal-up').forEach(el => {
    gsap.fromTo(el, {
      opacity: 0, y: 50
    }, {
      opacity: 1, y: 0,
      duration: 0.8,
      ease: 'power3.out',
      delay: parseFloat(el.style.getPropertyValue('--delay') || '0'),
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Reveal right elements
  gsap.utils.toArray('.reveal-right').forEach(el => {
    gsap.fromTo(el, {
      opacity: 0, x: 80
    }, {
      opacity: 1, x: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Section titles
  gsap.utils.toArray('.section-title').forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () => {
        gsap.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' });
      }
    });
  });
}

// ══════════════════════════════════════════════
// FLOATING CARDS (GSAP parallax on scroll)
// ══════════════════════════════════════════════
function initFloatingCards() {
  if (window.innerWidth < 1024) return;

  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
    onUpdate: (self) => {
      const p = self.progress;
      gsap.to('.card-1', { y: -p * 100, x: p * 20, opacity: 1 - p * 1.5, ease: 'none' });
      gsap.to('.card-2', { y: -p * 60, x: -p * 30, opacity: 1 - p * 1.5, ease: 'none' });
      gsap.to('.card-3', { y: -p * 140, x: p * 10, opacity: 1 - p * 1.5, ease: 'none' });
    }
  });

  // Stagger entrance
  gsap.fromTo('.float-card', {
    opacity: 0, scale: 0.8, y: 40
  }, {
    opacity: 1, scale: 1, y: 0,
    duration: 1, ease: 'back.out(1.4)',
    stagger: 0.2, delay: 0.6
  });
}

// ══════════════════════════════════════════════
// 3D TILT CARDS
// ══════════════════════════════════════════════
function initTiltCards() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(card, {
        rotateY: x * 18,
        rotateX: -y * 18,
        transformPerspective: 600,
        ease: 'power1.out',
        duration: 0.4
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateY: 0, rotateX: 0,
        duration: 0.5, ease: 'elastic.out(1, 0.6)'
      });
    });
  });
}

// ══════════════════════════════════════════════
// MAGNETIC BUTTONS
// ══════════════════════════════════════════════
function initMagneticButtons() {
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.35;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.35;
      gsap.to(btn, { x, y, duration: 0.3, ease: 'power2.out' });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

// ══════════════════════════════════════════════
// SWIPE DECK
// ══════════════════════════════════════════════
const swipeProfiles = [
  { name: 'Sofia', age: 26, city: 'New York', img: 'https://i.pravatar.cc/400?img=47', tags: ['Art', 'Travel', 'Coffee'], match: 98 },
  { name: 'Mia', age: 24, city: 'Paris', img: 'https://i.pravatar.cc/400?img=64', tags: ['Music', 'Books', 'Yoga'], match: 95 },
  { name: 'Amara', age: 27, city: 'Lagos', img: 'https://i.pravatar.cc/400?img=36', tags: ['Tech', 'Fashion', 'Dance'], match: 91 },
  { name: 'Isabella', age: 25, city: 'Barcelona', img: 'https://i.pravatar.cc/400?img=49', tags: ['Food', 'Hiking', 'Cinema'], match: 89 },
  { name: 'Yuki', age: 23, city: 'Tokyo', img: 'https://i.pravatar.cc/400?img=57', tags: ['Gaming', 'Anime', 'Art'], match: 94 },
];

function initSwipeDeck() {
  const stack = document.getElementById('swipe-stack');
  let cards = [];
  let currentIndex = 0;
  let activeProfiles = swipeProfiles; // default to mock

  // Try to load real profiles from backend
  if (typeof loadRealProfiles === 'function') {
    loadRealProfiles().then(real => {
      if (real && real.length > 0) {
        activeProfiles = real;
        currentIndex = 0;
        renderStack();
      }
    });
  }

  function buildCard(profile, zIndex) {
    const card = document.createElement('div');
    card.className = 'swipe-card';
    card.style.zIndex = zIndex;
    card.innerHTML = `
      <img class="swipe-card-img" src="${profile.img}" alt="${profile.name}" loading="lazy"/>
      <div class="swipe-card-overlay"></div>
      <div class="swipe-match-pct">${profile.match}% Match</div>
      <div class="swipe-label like-label">LIKE</div>
      <div class="swipe-label nope-label">NOPE</div>
      <div class="swipe-card-info">
        <h3>${profile.name}, ${profile.age}</h3>
        <div class="location">📍 ${profile.city}</div>
        <div class="tags">${profile.tags.map(t => `<span>${t}</span>`).join('')}</div>
      </div>
    `;
    return card;
  }

  function renderStack() {
    stack.innerHTML = '';
    cards = [];
    const visible = 3;
    for (let i = Math.min(currentIndex + visible - 1, activeProfiles.length - 1); i >= currentIndex; i--) {
      if (i >= activeProfiles.length) continue;
      const depth = i - currentIndex;
      const card = buildCard(activeProfiles[i], visible - depth);
      const scale = 1 - depth * 0.06;
      const yOffset = depth * 14;
      gsap.set(card, { scale, y: yOffset, opacity: depth < 3 ? 1 : 0 });
      stack.appendChild(card);
      cards.push(card);
    }
    if (cards.length > 0) {
      initCardDrag(cards[cards.length - 1], activeProfiles[currentIndex]);
    }
  }

  function initCardDrag(card, profile) {
    let startX = 0, startY = 0, isDragging = false;
    let currentX = 0, currentY = 0;
    const likeLabel = card.querySelector('.like-label');
    const nopeLabel = card.querySelector('.nope-label');

    function onStart(e) {
      isDragging = true;
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX;
      startY = pt.clientY;
      card.style.transition = 'none';
      gsap.to(card, { scale: 1.02, duration: 0.15 });
    }

    function onMove(e) {
      if (!isDragging) return;
      e.preventDefault();
      const pt = e.touches ? e.touches[0] : e;
      currentX = pt.clientX - startX;
      currentY = pt.clientY - startY;
      const rotation = currentX * 0.06;
      const progress = Math.abs(currentX) / 150;

      gsap.set(card, { x: currentX, y: currentY, rotation });

      // Show labels
      if (currentX > 30) {
        gsap.set(likeLabel, { opacity: Math.min(progress * 1.5, 1) });
        gsap.set(nopeLabel, { opacity: 0 });
      } else if (currentX < -30) {
        gsap.set(nopeLabel, { opacity: Math.min(progress * 1.5, 1) });
        gsap.set(likeLabel, { opacity: 0 });
      } else {
        gsap.set([likeLabel, nopeLabel], { opacity: 0 });
      }

      // Update back cards
      if (cards.length > 1) {
        const backCard = cards[cards.length - 2];
        const t = Math.min(Math.abs(currentX) / 120, 1);
        const depth = 1;
        const targetScale = 1 - depth * 0.06 + t * 0.06;
        const targetY = depth * 14 - t * 14;
        gsap.set(backCard, { scale: targetScale, y: targetY });
      }
    }

    function onEnd() {
      if (!isDragging) return;
      isDragging = false;
      const threshold = 100;

      if (currentX > threshold) {
        swipeCard('right', profile);
      } else if (currentX < -threshold) {
        swipeCard('left', profile);
      } else {
        gsap.to(card, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: 'back.out(1.5)' });
        gsap.set([likeLabel, nopeLabel], { opacity: 0 });
      }

      currentX = 0; currentY = 0;
    }

    card.addEventListener('mousedown', onStart);
    card.addEventListener('touchstart', onStart, { passive: false });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchend', onEnd);
  }

  function swipeCard(direction, profile) {
    const card = cards[cards.length - 1];
    const xOut = direction === 'right' ? window.innerWidth : -window.innerWidth;
    const rotation = direction === 'right' ? 30 : -30;
    const label = direction === 'right' ? card.querySelector('.like-label') : card.querySelector('.nope-label');

    gsap.set(label, { opacity: 1 });

    // Call backend swipe API
    if (typeof window.__backendSwipe === 'function' && profile.id) {
      window.__backendSwipe(profile.id, direction);
    }

    gsap.to(card, {
      x: xOut,
      y: -100,
      rotation,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        currentIndex = (currentIndex + 1) % activeProfiles.length;
        if (direction === 'right' && Math.random() > 0.4) {
          showMatch(profile);
        } else {
          renderStack();
        }
      }
    });
  }

  function showMatch(profile) {
    const overlay = document.getElementById('match-overlay');
    document.getElementById('match-name').textContent = profile.name;
    overlay.classList.add('active');
    startConfetti();
  }

  window.closeMatch = function() {
    const overlay = document.getElementById('match-overlay');
    gsap.to(overlay, { opacity: 0, duration: 0.4, onComplete: () => {
      overlay.classList.remove('active');
      overlay.style.opacity = '';
    }});
    renderStack();
  };

  // Button controls
  document.getElementById('swipe-left').addEventListener('click', () => {
    if (cards.length === 0) return;
    const profile = activeProfiles[currentIndex];
    const card = cards[cards.length - 1];
    if (typeof window.__backendSwipe === 'function' && profile.id) window.__backendSwipe(profile.id, 'left');
    gsap.to(card, { x: -window.innerWidth, rotation: -30, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: () => {
      currentIndex = (currentIndex + 1) % activeProfiles.length;
      renderStack();
    }});
  });

  document.getElementById('swipe-right').addEventListener('click', () => {
    if (cards.length === 0) return;
    const profile = activeProfiles[currentIndex];
    const card = cards[cards.length - 1];
    if (typeof window.__backendSwipe === 'function' && profile.id) window.__backendSwipe(profile.id, 'right');
    gsap.to(card, { x: window.innerWidth, rotation: 30, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: () => {
      currentIndex = (currentIndex + 1) % activeProfiles.length;
      if (Math.random() > 0.4) showMatch(profile);
      else renderStack();
    }});
  });

  document.getElementById('swipe-super').addEventListener('click', () => {
    if (cards.length === 0) return;
    const profile = activeProfiles[currentIndex];
    const card = cards[cards.length - 1];
    if (typeof window.__backendSwipe === 'function' && profile.id) window.__backendSwipe(profile.id, 'super');
    gsap.to(card, { y: -window.innerHeight, opacity: 0, scale: 1.2, duration: 0.5, ease: 'power2.in', onComplete: () => {
      currentIndex = (currentIndex + 1) % activeProfiles.length;
      showMatch(profile);
    }});
  });

  renderStack();
}

// ══════════════════════════════════════════════
// CONFETTI
// ══════════════════════════════════════════════
function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#9d4eff','#ff4fa0','#00e5ff','#ffd166','#bf7bff','#22c55e'];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -Math.random() * canvas.height * 0.5,
      w: Math.random() * 10 + 5,
      h: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.2,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      opacity: 1
    });
  }

  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.vy += 0.08;
      if (p.y > canvas.height * 0.8) p.opacity -= 0.02;
    });
    if (pieces.some(p => p.opacity > 0)) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ══════════════════════════════════════════════
// TESTIMONIALS CAROUSEL
// ══════════════════════════════════════════════
function initTestimonials() {
  const track = document.getElementById('testimonials-track');
  const dotsContainer = document.getElementById('test-dots');
  const items = track.querySelectorAll('.testimonial');
  let current = 0;

  items.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 't-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(index) {
    current = index;
    const itemW = items[0].offsetWidth + 24;
    gsap.to(track, { scrollLeft: index * itemW, duration: 0.5, ease: 'power2.out' });
    dotsContainer.querySelectorAll('.t-dot').forEach((d, i) => {
      d.classList.toggle('active', i === index);
    });
  }

  // Auto-scroll
  setInterval(() => {
    current = (current + 1) % items.length;
    goTo(current);
  }, 4000);

  // Scroll sync
  track.addEventListener('scroll', () => {
    const itemW = items[0].offsetWidth + 24;
    const idx = Math.round(track.scrollLeft / itemW);
    if (idx !== current) {
      current = idx;
      dotsContainer.querySelectorAll('.t-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }
  });
}

// ══════════════════════════════════════════════
// CTA — THREE.JS BACKGROUND
// ══════════════════════════════════════════════
function initCTACanvas() {
  const canvas = document.getElementById('cta-canvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 4;

  // Heart-like particle field
  const count = 600;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const palette = [new THREE.Color('#9d4eff'), new THREE.Color('#ff4fa0'), new THREE.Color('#ffd166')];

  for (let i = 0; i < count; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = 3 + Math.random() * 5;
    pos[i * 3] = r * Math.cos(t);
    pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    pos[i * 3 + 2] = r * Math.sin(t) - 2;
    const c = palette[Math.floor(Math.random() * palette.length)];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(geo, mat));

  function resize() {
    const w = canvas.parentElement.offsetWidth;
    const h = canvas.parentElement.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.004;
    scene.rotation.y = t * 0.1;
    scene.rotation.x = Math.sin(t * 0.3) * 0.1;
    renderer.render(scene, camera);
  }
  animate();
}

// ══════════════════════════════════════════════
// CHAT ANIMATION
// ══════════════════════════════════════════════
function initChatAnimation() {
  ScrollTrigger.create({
    trigger: '#chat-preview',
    start: 'top 60%',
    onEnter: () => {
      const msgs = document.querySelectorAll('.msg');
      gsap.fromTo(msgs, {
        opacity: 0, y: 20, scale: 0.95
      }, {
        opacity: 1, y: 0, scale: 1,
        stagger: 0.25,
        duration: 0.5,
        ease: 'back.out(1.2)',
        delay: 0.3
      });
    }
  });
}

// ══════════════════════════════════════════════
// PARALLAX (subtle scroll depth)
// ══════════════════════════════════════════════
function initParallax() {
  // Hero gradient parallax
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1.5,
    onUpdate: (self) => {
      gsap.set('.hero-gradient', { y: self.progress * 80 });
    }
  });

  // Feature cards stagger reveal
  ScrollTrigger.create({
    trigger: '#features',
    start: 'top 70%',
    onEnter: () => {
      gsap.fromTo('.feature-card', {
        opacity: 0, y: 40
      }, {
        opacity: 1, y: 0,
        stagger: 0.1, duration: 0.7, ease: 'power3.out'
      });
    }
  });

  // Steps reveal
  ScrollTrigger.create({
    trigger: '#how-it-works',
    start: 'top 70%',
    onEnter: () => {
      gsap.fromTo('.step', {
        opacity: 0, y: 50
      }, {
        opacity: 1, y: 0,
        stagger: 0.2, duration: 0.8, ease: 'power3.out'
      });
    }
  });

  // Pricing cards
  ScrollTrigger.create({
    trigger: '#pricing',
    start: 'top 70%',
    onEnter: () => {
      gsap.fromTo('.pricing-card', {
        opacity: 0, y: 40, scale: 0.95
      }, {
        opacity: 1, y: 0, scale: 1,
        stagger: 0.12, duration: 0.7, ease: 'back.out(1.2)'
      });
      gsap.set('.pricing-card.featured', { scale: 1.04 });
    }
  });
}

// Smooth scroll is handled directly in index.html to avoid conflicts

// ══════════════════════════════════════════════
// BUTTON RIPPLE
// ══════════════════════════════════════════════
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement('div');
    ripple.style.cssText = `
      position: absolute;
      left: ${x}px; top: ${y}px;
      width: 0; height: 0;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
      transform: translate(-50%, -50%);
      pointer-events: none;
    `;
    btn.style.position = 'relative';
    btn.appendChild(ripple);
    gsap.to(ripple, {
      width: 200, height: 200, opacity: 0, duration: 0.6, ease: 'power2.out',
      onComplete: () => ripple.remove()
    });
  });
});

// ══════════════════════════════════════════════
// SECTION — SCROLL PROGRESS INDICATOR
// ══════════════════════════════════════════════
(function addProgressBar() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0;
    height: 2px;
    background: linear-gradient(to right, #9d4eff, #ff4fa0);
    z-index: 9999;
    width: 0%;
    transition: width 0.1s;
    box-shadow: 0 0 8px rgba(157,78,255,0.6);
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.body.scrollHeight - window.innerHeight;
    bar.style.width = (scrolled / total * 100) + '%';
  });
})();
