/* Shared custom cursor for all pages */
(function () {
  // Inject cursor elements
  const cursor = document.createElement('div');
  cursor.id = 'cursor';
  const follower = document.createElement('div');
  follower.id = 'cursor-follower';
  document.body.appendChild(cursor);
  document.body.appendChild(follower);

  // Inject styles if not already present (homepage has them in style.css)
  if (!document.getElementById('cursor-style')) {
    const style = document.createElement('style');
    style.id = 'cursor-style';
    style.textContent = `
      #cursor {
        position: fixed;
        width: 8px;
        height: 8px;
        background: #9d4eff;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99999;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s;
        mix-blend-mode: difference;
      }
      #cursor-follower {
        position: fixed;
        width: 32px;
        height: 32px;
        border: 1.5px solid rgba(157,78,255,0.6);
        border-radius: 50%;
        pointer-events: none;
        z-index: 99998;
        transform: translate(-50%, -50%);
        transition: opacity 0.3s;
      }
      body.cursor-hover #cursor {
        width: 14px;
        height: 14px;
        background: #ff4fa0;
      }
      body.cursor-hover #cursor-follower {
        width: 44px;
        height: 44px;
        border-color: rgba(255,79,160,0.5);
      }
    `;
    document.head.appendChild(style);
  }

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let visible = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';

    if (!visible) {
      cursor.style.opacity   = '1';
      follower.style.opacity = '1';
      visible = true;
    }
  });

  // Smooth follower via rAF
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  function bindHover() {
    document.querySelectorAll('a, button, input, textarea, [role="button"], .swipe-card, .match-card, .plan-option').forEach(el => {
      if (el._cursorBound) return;
      el._cursorBound = true;
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // Run on load and re-run after dynamic content
  document.addEventListener('DOMContentLoaded', bindHover);
  // Re-bind every 2s to catch dynamically added elements
  setInterval(bindHover, 2000);

  // Hide when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity   = '0';
    follower.style.opacity = '0';
    visible = false;
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity   = '1';
    follower.style.opacity = '1';
    visible = true;
  });
})();
