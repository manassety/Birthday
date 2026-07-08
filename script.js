/* ================================================================
   SCRIPT.JS — Shared JavaScript for Master Birthday SPA Website
   ================================================================ */

let currentSectionId = '';
let deckIndex = 0;
let loadingDone = false;

/* ──────────────────────────────────────────────
   1. SPA ROUTER & SECTION SWITCHER
   ────────────────────────────────────────────── */
function navigateTo(sectionId) {
  const veil = document.getElementById('page-veil');
  if (!veil) { switchSection(sectionId); return; }

  veil.classList.add('entering');
  setTimeout(() => {
    switchSection(sectionId);
    veil.classList.remove('entering');
  }, 480);
}

function switchSection(sectionId) {
  // Stop crackers if we navigate away from final letter page
  if (sectionId !== 'view-letter') {
    if (typeof stopCrackers === 'function') stopCrackers();
  }

  // Hide all sections
  document.querySelectorAll('.view-section').forEach(s => {
    s.classList.remove('view-active');
  });

  // Show target section
  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.add('view-active');
    currentSectionId = sectionId;
    triggerSectionSetup(sectionId);
  }
}

function triggerSectionSetup(sectionId) {
  // Defensive fallback: force all reveal objects inside current view to display
  const view = document.getElementById(sectionId);
  if (view) {
    view.querySelectorAll('.reveal, .reveal-scale').forEach(el => {
      setTimeout(() => el.classList.add('visible'), 120);
    });
  }

  if (sectionId === 'view-welcome') {
    initParticleCanvas('p-canvas-welcome', 'magic');
  }
  else if (sectionId === 'view-apology') {
    initParticleCanvas('p-canvas-apology', 'apology');
    if (typeof runApologyFlow === 'function') {
      runApologyFlow();
    }
  }
  else if (sectionId === 'view-surprise') {
    initParticleCanvas('p-canvas-surprise', 'sparkle');

    // Reset gift box opened visual configurations
    const box = document.getElementById('gift-box');
    if (box) box.classList.remove('opened');

    const card = document.getElementById('reveal-card');
    if (card) card.classList.remove('show');

    const hint = document.getElementById('nav-hint');
    if (hint) hint.classList.remove('show');

    const cta = document.getElementById('cta-wrap');
    if (cta) cta.classList.remove('show');
  }
  else if (sectionId === 'view-memories') {
    initParticleCanvas('p-canvas-memories', 'bokeh');
  }
  else if (sectionId === 'view-shayari') {
    initParticleCanvas('p-canvas-shayari', 'shayari');
    if (typeof runShayariFlow === 'function') {
      runShayariFlow();
    }
  }
  else if (sectionId === 'view-letter') {
    initParticleCanvas('p-canvas-letter', 'fireflies');
    // Start typewriter typing flow
    if (typeof runTypewriterFlow === 'function') {
      runTypewriterFlow();
    }
  }
}

/* ──────────────────────────────────────────────
   2. APPLE PROGRESS BAR & TAP TO BEGIN
   ────────────────────────────────────────────── */
function initLoadingScreen() {
  const beginBtn = document.getElementById('begin-btn');
  const loader = document.getElementById('app-loading');
  const video = document.getElementById('loader-video');
  if (!beginBtn || !loader) return;

  // Reveal the Tap to Begin button smoothly after the page loads
  setTimeout(() => {
    beginBtn.style.opacity = '1';
    beginBtn.style.pointerEvents = 'all';
    beginBtn.style.transform = 'scale(1)';
    loadingDone = true;
  }, 1000);

  // Handle Autoplay mechanics for premium video element
  if (video) {
    const soundToggle = document.getElementById('video-sound-toggle');

    // Toggle mute switch
    if (soundToggle) {
      soundToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        video.muted = !video.muted;
        soundToggle.textContent = video.muted ? '🔇' : '🔊';
      });
    }

    // Toggle play state on video body click
    video.addEventListener('click', () => {
      video.muted = false;
      if (soundToggle) soundToggle.textContent = '🔊';
      if (video.paused) {
        video.play().catch(err => console.log('Video play error:', err));
      }
    });

    // Try starting video play immediately
    video.play().then(() => {
      // Autoplay succeeded
    }).catch(() => {
      // Autoplay blocked by browser policy: show interactive click-to-play reminder
      const overlayHint = document.getElementById('video-play-hint');
      if (overlayHint) {
        overlayHint.style.opacity = '1';
        overlayHint.style.pointerEvents = 'all';

        const playHandler = () => {
          video.muted = false;
          if (soundToggle) soundToggle.textContent = '🔊';
          video.play().then(() => {
            overlayHint.style.opacity = '0';
            overlayHint.style.pointerEvents = 'none';
          }).catch(err => console.log('Interactive play err:', err));
        };
        overlayHint.addEventListener('click', playHandler);
        video.addEventListener('click', playHandler);
      }
    });

    // First gesture auto-unmute trigger helper
    const firstTouchUnmute = () => {
      if (video) {
        video.muted = false;
        if (soundToggle) soundToggle.textContent = '🔊';
      }
      document.removeEventListener('click', firstTouchUnmute);
      document.removeEventListener('touchstart', firstTouchUnmute);
    };
    document.addEventListener('click', firstTouchUnmute);
    document.addEventListener('touchstart', firstTouchUnmute);
  }

  beginBtn.addEventListener('click', () => {
    // Pause video playback when leaving loading screen to preserve resource threads
    if (video) {
      video.pause();
    }

    // 1. Play Background music
    const audio = document.getElementById('bg-music');
    const musicBtn = document.getElementById('music-btn');
    if (audio) {
      audio.play().then(() => {
        if (musicBtn) {
          musicBtn.textContent = '🎶';
          musicBtn.classList.add('playing');
        }
        sessionStorage.setItem('musicPlaying', 'true');
      }).catch(() => {
        /* silent block catch */
      });
    }

    // 2. Transits loaders out
    loader.classList.add('fade-out');

    // 3. Mount Section 1 (Welcome View)
    setTimeout(() => {
      loader.style.display = 'none';
      switchSection('view-welcome');
      // Tiny start celebration confetti
      launchConfetti(45, true);
    }, 850);
  });
}

/* ──────────────────────────────────────────────
   3. BACKGROUND MUSIC MANAGER
   ────────────────────────────────────────────── */
function initMusic() {
  const btn = document.getElementById('music-btn');
  const audio = document.getElementById('bg-music');
  if (!btn || !audio) return;

  const isPlaying = sessionStorage.getItem('musicPlaying') === 'true';

  function playAudio() {
    audio.play().then(() => {
      btn.textContent = '🎶';
      btn.classList.add('playing');
      sessionStorage.setItem('musicPlaying', 'true');
    }).catch(() => { });
  }

  function pauseAudio() {
    audio.pause();
    btn.textContent = '🎵';
    btn.classList.remove('playing');
    sessionStorage.setItem('musicPlaying', 'false');
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (audio.paused) {
      playAudio();
    } else {
      pauseAudio();
    }
  });

  if (isPlaying) {
    playAudio();
  }
}

function changeTrack(trackName) {
  const audio = document.getElementById('bg-music');
  if (!audio) return;
  const currentSrc = audio.src;

  if (currentSrc.includes(trackName)) return;

  const wasPlaying = !audio.paused;

  if (wasPlaying) {
    let vol = 1;
    const fadeOutInterval = setInterval(() => {
      vol -= 0.1;
      if (vol <= 0.05) {
        clearInterval(fadeOutInterval);
        audio.pause();
        audio.src = trackName;
        audio.volume = 1; // reset volume
        audio.load();
        audio.play().then(() => {
          const btn = document.getElementById('music-btn');
          if (btn) {
            btn.textContent = '🎶';
            btn.classList.add('playing');
          }
          sessionStorage.setItem('musicPlaying', 'true');
        }).catch(() => { });
      } else {
        audio.volume = Math.max(0, vol);
      }
    }, 35);
  } else {
    audio.src = trackName;
    audio.volume = 1;
    audio.load();
  }
}

/* ──────────────────────────────────────────────
   4. LIGHTBOX & RESPONSIVE CARD INTERACTIONS
   ────────────────────────────────────────────── */
function initLightbox() {
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbClose = document.getElementById('lb-close');
  if (!lb || !lbImg) return;

  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (img && img.style.display !== 'none') {
        lbImg.src = img.src;
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });

    // Desktop/Laptop 3D hover tilt simulation
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
      card.style.transform = `rotateY(${x}deg) rotateX(${-y}deg) translateY(-8px) scale(1.03)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  lbClose && lbClose.addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
}

/* ──────────────────────────────────────────────
   6. PREMIUM CANVASES (Magic, Sparkles, bokeh, Twinkling Fireflies)
   ────────────────────────────────────────────── */
function initParticleCanvas(canvasId, styleType) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];

  function spawnParticle() {
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    if (styleType === 'fireflies') {
      // Fireflies: slow glowing yellow nodes shifting erratic patterns
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        size: 3 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        alpha: 0.15 + Math.random() * 0.70,
        pulseSpeed: 0.015 + Math.random() * 0.02,
        pulseVal: Math.random() * Math.PI,
        color: '255, 245, 157' // custom gold yellow firefly glow
      };
    } else if (styleType === 'sparkle') {
      // Sparkle: magic dust sparkles shooting upwards
      return {
        x: Math.random() * W,
        y: H + 10,
        size: 10 + Math.random() * 15,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(0.5 + Math.random() * 0.8),
        alpha: 0.2 + Math.random() * 0.6,
        emoji: ['✨', '⭐', '🌟', '✨'][Math.floor(Math.random() * 4)]
      };
    } else if (styleType === 'bokeh') {
      // Soft bokeh pink petals rising
      return {
        x: Math.random() * W,
        y: H + 15,
        size: 12 + Math.random() * 16,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.3 + Math.random() * 0.5),
        alpha: 0.15 + Math.random() * 0.5,
        emoji: ['🌸', '💕', '🌸', '🎀'][Math.floor(Math.random() * 4)]
      };
    } else if (styleType === 'apology') {
      const type = Math.random();
      if (type < 0.4) {
        // Glowing heart
        return {
          type: 'heart',
          x: Math.random() * W,
          y: H + 20,
          size: 14 + Math.random() * 12,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -(0.5 + Math.random() * 0.6),
          alpha: 0.2 + Math.random() * 0.5,
          emoji: ['💖', '💕', '❤️', '💝'][Math.floor(Math.random() * 4)]
        };
      } else if (type < 0.7) {
        // Tiny star
        return {
          type: 'star',
          x: Math.random() * W,
          y: Math.random() * H,
          size: 8 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 0.2,
          vy: -(0.2 + Math.random() * 0.3),
          alpha: 0.3 + Math.random() * 0.5,
          emoji: ['✨', '⭐', '🌟'][Math.floor(Math.random() * 3)]
        };
      } else {
        // Pink or golden particle dot
        return {
          type: 'dot',
          x: Math.random() * W,
          y: H + 10,
          size: 2 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -(0.4 + Math.random() * 0.7),
          alpha: 0.2 + Math.random() * 0.6,
          color: Math.random() > 0.5 ? '245, 160, 192' : '247, 215, 116' // Pink or Gold
        };
      }
    } else if (styleType === 'shayari') {
      const type = Math.random();
      if (type < 0.3) {
        // Firefly
        return {
          type: 'firefly',
          x: Math.random() * W,
          y: Math.random() * H,
          size: 2.5 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          alpha: 0.25 + Math.random() * 0.65,
          pulseSpeed: 0.02 + Math.random() * 0.03,
          pulseVal: Math.random() * Math.PI,
          color: '255, 235, 59' // bright yellow
        };
      } else if (type < 0.65) {
        // Floating petal
        return {
          type: 'petal',
          x: Math.random() * W,
          y: -20,
          size: 14 + Math.random() * 14,
          vx: (Math.random() - 0.3) * 0.5,
          vy: 0.3 + Math.random() * 0.5,
          alpha: 0.3 + Math.random() * 0.5,
          emoji: ['🌸', '🌹', '🌷'][Math.floor(Math.random() * 3)]
        };
      } else if (type < 0.85) {
        // Soft heart rain / gold particles falling down
        return {
          type: 'rain',
          x: Math.random() * W,
          y: -20,
          size: 10 + Math.random() * 10,
          vx: (Math.random() - 0.5) * 0.3,
          vy: 0.6 + Math.random() * 0.8,
          alpha: 0.25 + Math.random() * 0.55,
          emoji: ['💖', '💕', '✨', '💛'][Math.floor(Math.random() * 4)]
        };
      } else {
        // Blinking star
        return {
          type: 'star',
          x: Math.random() * W,
          y: Math.random() * H,
          size: 8 + Math.random() * 12,
          vx: 0,
          vy: 0,
          alpha: 0.1,
          blinkSpeed: 0.01 + Math.random() * 0.02,
          blinkVal: Math.random() * Math.PI,
          emoji: ['✨', '⭐'][Math.floor(Math.random() * 2)]
        };
      }
    } else {
      // StyleType: Magic (Welcome View)
      return {
        x: Math.random() * W,
        y: H + 10,
        size: 11 + Math.random() * 16,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -(0.4 + Math.random() * 0.7),
        alpha: 0.18 + Math.random() * 0.6,
        emoji: ['✨', '💖', '🌸', '💫', '💕'][Math.floor(Math.random() * 5)]
      };
    }
  }

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function tick() {
    const parentContainer = canvas.closest('.view-section');
    if (parentContainer && !parentContainer.classList.contains('view-active')) return;

    resize();
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (styleType === 'fireflies') {
        p.pulseVal += p.pulseSpeed;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        const dynamicAlpha = Math.abs(Math.sin(p.pulseVal)) * p.alpha;
        ctx.save();
        ctx.globalAlpha = dynamicAlpha;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.5);
        grad.addColorStop(0, `rgba(${p.color}, 0.95)`);
        grad.addColorStop(0.3, `rgba(${p.color}, 0.45)`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      else if (styleType === 'apology') {
        if (p.type === 'dot') {
          if (p.y < -10) {
            Object.assign(p, spawnParticle());
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = `rgb(${p.color})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          if (p.y < -30 || p.x < -20 || p.x > W + 20) {
            Object.assign(p, spawnParticle());
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `${p.size}px serif`;
          ctx.fillText(p.emoji, p.x, p.y);
          ctx.restore();
        }
      }
      else if (styleType === 'shayari') {
        if (p.type === 'firefly') {
          p.pulseVal += p.pulseSpeed;
          if (p.x < 0) p.x = W;
          if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H;
          if (p.y > H) p.y = 0;

          const dynamicAlpha = Math.abs(Math.sin(p.pulseVal)) * p.alpha;
          ctx.save();
          ctx.globalAlpha = dynamicAlpha;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          grad.addColorStop(0, `rgba(${p.color}, 0.95)`);
          grad.addColorStop(0.4, `rgba(${p.color}, 0.4)`);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        else if (p.type === 'star') {
          p.blinkVal += p.blinkSpeed;
          const dynamicAlpha = Math.abs(Math.sin(p.blinkVal)) * p.alpha;
          ctx.save();
          ctx.globalAlpha = dynamicAlpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `${p.size}px serif`;
          ctx.fillText(p.emoji, p.x, p.y);
          ctx.restore();
        }
        else {
          if (p.y > H + 20 || p.x < -20 || p.x > W + 20) {
            Object.assign(p, spawnParticle());
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `${p.size}px serif`;
          ctx.fillText(p.emoji, p.x, p.y);
          ctx.restore();
        }
      }
      else {
        if (p.y < -20) {
          Object.assign(p, spawnParticle());
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.emoji, p.x, p.y);
        ctx.restore();
      }
    });

    requestAnimationFrame(tick);
  }

  resize();
  const count = (styleType === 'apology' || styleType === 'shayari') ? 45 : 22;
  particles = Array.from({ length: count }, spawnParticle);
  tick();
}

/* ──────────────────────────────────────────────
   7. FLOATING BUTTERFLIES SPAWNER
   ────────────────────────────────────────────── */
function spawnButterfly() {
  const container = document.querySelector('.view-section.view-active');
  if (!container || currentSectionId === 'view-letter' || currentSectionId === 'view-apology' || currentSectionId === 'view-shayari') return; // no butterflies on romantic letters/emotional sections

  const el = document.createElement('span');
  el.className = 'butterfly';

  const widthW = window.innerWidth;
  const startX = Math.random() * (widthW - 60) + 30;
  const targetX = startX + (Math.random() - 0.5) * 260;
  const sizeMultiplier = 0.65 + Math.random() * 0.70;
  const duration = 6 + Math.random() * 5;
  const rotStart = (Math.random() - 0.5) * 30;
  const rotEnd = rotStart + (Math.random() - 0.5) * 50;

  el.style.cssText = `
    --sx: ${startX.toFixed(1)}px;
    --tx: ${targetX.toFixed(1)}px;
    --bf-dur: ${duration.toFixed(1)}s;
    --bf-fl: ${(0.18 + Math.random() * 0.14).toFixed(2)}s;
    --rot-s: ${rotStart.toFixed(1)}deg;
    --rot-e: ${rotEnd.toFixed(1)}deg;
    transform: scale(${sizeMultiplier.toFixed(2)});
  `;

  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

/* ──────────────────────────────────────────────
   8. ACTIVE CURSOR TRAIL SPARKLES
   ────────────────────────────────────────────── */
let lastTrailTime = 0;
function spawnTrailParticle(clientX, clientY) {
  const now = Date.now();
  if (now - lastTrailTime < 35) return; // rate limit 35ms
  lastTrailTime = now;

  const sparkEmojis = ['✨', '⭐', '🌸', '💫', '💕'];
  const el = document.createElement('span');
  el.className = 'trail-spark';
  el.textContent = sparkEmojis[Math.floor(Math.random() * sparkEmojis.length)];

  const travelX = (Math.random() - 0.5) * 45;
  const travelY = -15 - Math.random() * 40;
  const duration = 0.65 + Math.random() * 0.3;

  el.style.cssText = `
    --mx: ${clientX - 8}px;
    --my: ${clientY - 8}px;
    --tx: ${travelX.toFixed(1)}px;
    --ty: ${travelY.toFixed(1)}px;
    --ts-dur: ${duration.toFixed(2)}s;
  `;

  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

/* ──────────────────────────────────────────────
   9. ORBITING HEARTS around Welcome Photo
   ────────────────────────────────────────────── */
function addOrbitHearts(wrapSelector) {
  const wrap = document.querySelector(wrapSelector);
  if (!wrap) return;
  const EMOJIS = ['💖', '💕', '✨', '🌸', '💝'];
  const N = 5;
  for (let i = 0; i < N; i++) {
    const el = document.createElement('span');
    el.className = 'orbit-heart';
    el.textContent = EMOJIS[i % EMOJIS.length];
    const angle = (i / N) * 360;
    const dur = 6 + Math.random() * 4;
    el.style.cssText = `
      --sa:${angle}deg;
      animation-duration:${dur}s;
    `;
    wrap.appendChild(el);
  }
}

/* ──────────────────────────────────────────────
   10. SCROLL REVEALS
   ────────────────────────────────────────────── */
function initReveal() {
  const targets = document.querySelectorAll('.reveal,.reveal-scale');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.14 });
  targets.forEach(t => io.observe(t));
}

/* ──────────────────────────────────────────────
   11. TYPEWRITER LETTER WRITER
   ────────────────────────────────────────────── */
function typeWriter(elementId, text, speed, onDone) {
  const el = document.getElementById(elementId);
  if (!el) return;
  let i = 0;
  el.textContent = '';

  const parent = el.parentNode;
  let cursor = parent.querySelector('.tw-cursor');
  if (!cursor) {
    cursor = document.createElement('span');
    cursor.className = 'tw-cursor';
    parent.appendChild(cursor);
  }

  function type() {
    if (currentSectionId !== 'view-letter') {
      if (cursor) cursor.remove();
      return;
    }
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed || 32);
    } else {
      if (cursor) cursor.remove();
      if (typeof onDone === 'function') onDone();
    }
  }
  type();
}

/* ──────────────────────────────────────────────
   12. CONFETTI BURST (Canvas Particle Engine)
   ────────────────────────────────────────────── */
const CONFETTI_COLORS = [
  '#f5a0c0', '#c4a8e8', '#f7d774', '#f9c4a0',
  '#e8538a', '#a855c6', '#60d8e4', '#ff8f6b', '#ffffff'
];
let confettiPieces = [];
let confettiRunning = false;

function launchConfetti(count, gentle) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  for (let i = 0; i < count; i++) {
    const cx = gentle
      ? window.innerWidth / 2 + (Math.random() - 0.5) * 140
      : Math.random() * window.innerWidth;
    const cy = gentle ? window.innerHeight * 0.45 : -12;

    confettiPieces.push({
      x: cx, y: cy,
      w: 5 + Math.random() * 9,
      h: 3 + Math.random() * 5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      vx: (Math.random() - 0.5) * (gentle ? 7 : 5),
      vy: gentle ? -(3 + Math.random() * 5) : (1.5 + Math.random() * 4),
      rot: Math.random() * 360,
      rotV: (Math.random() - 0.5) * 9,
      gravity: gentle ? 0.13 : 0.20,
      life: 0,
      maxLife: gentle ? 100 : 200,
    });
  }
  if (!confettiRunning) _tickConfetti();
}

function _tickConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  confettiRunning = true;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiPieces = confettiPieces.filter(p => p.life < p.maxLife);

  confettiPieces.forEach(p => {
    p.life++;
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rot += p.rotV;
    const t = p.life / p.maxLife;
    const a = t > 0.75 ? (1 - t) / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot * Math.PI / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });

  if (confettiPieces.length > 0) {
    requestAnimationFrame(_tickConfetti);
  } else {
    confettiRunning = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

/* ──────────────────────────────────────────────
   13. POPPING ROSES & FLOATING HEARTS ELEMENTS
   ────────────────────────────────────────────── */
const HEART_SET = ['💖', '💕', '💗', '💝', '💓', '🌸', '✨', '⭐', '💫'];

function spawnHearts(count, interval) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'float-heart';
      el.textContent = HEART_SET[Math.floor(Math.random() * HEART_SET.length)];
      const x = 5 + Math.random() * 88;
      const sz = 14 + Math.random() * 22;
      const dur = 2.8 + Math.random() * 2.2;
      const rot = ((Math.random() - 0.5) * 40).toFixed(1);
      el.style.cssText = `
        left:${x}vw; bottom:0;
        --fh-size:${sz}px;
        --fh-dur:${dur}s;
        --fh-rot:${rot}deg;
      `;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, i * (interval || 90));
  }
}

function spawnPoppingRoses(count, startX, startY) {
  const ROSE_EMOJIS = ['🌹', '🌹', '🌹', '🌷', '💐', '🌹'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'popping-rose';
      el.textContent = ROSE_EMOJIS[Math.floor(Math.random() * ROSE_EMOJIS.length)];

      const angle = (Math.random() * 120 + 210) * (Math.PI / 180);
      const speed = 120 + Math.random() * 250;

      const tx = Math.cos(angle) * speed;
      const ty = Math.sin(angle) * speed - (60 + Math.random() * 80);

      const sz = 26 + Math.random() * 20;
      const dur = 1.3 + Math.random() * 0.9;
      const rot = (Math.random() - 0.5) * 360;
      const scale = 1.0 + Math.random() * 0.55;

      el.style.cssText = `
        left: ${startX}px;
        top: ${startY}px;
        --tx: ${tx.toFixed(1)}px;
        --ty: ${ty.toFixed(1)}px;
        --pr-size: ${sz}px;
        --pr-dur: ${dur}s;
        --rot: ${rot}deg;
        --pr-scale: ${scale.toFixed(2)};
      `;

      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, i * 15);
  }
}

/* ── Star Twinkle/Window Resize listener ── */
window.addEventListener('resize', () => {
  const c = document.getElementById('confetti-canvas');
  if (c) { c.width = window.innerWidth; c.height = window.innerHeight; }
});

/* ──────────────────────────────────────────────
   14. DYNAMIC CRACKER SPARKLES GENERATOR
   ────────────────────────────────────────────── */
let crackerInterval = null;

function startCrackers() {
  stopCrackers(); // safety reset

  const container = document.getElementById('view-letter');
  if (!container) return;

  // Create emitter nodes
  const leftEmitter = document.createElement('div');
  leftEmitter.className = 'cracker-emitter left-side';
  const rightEmitter = document.createElement('div');
  rightEmitter.className = 'cracker-emitter right-side';

  container.appendChild(leftEmitter);
  container.appendChild(rightEmitter);

  crackerInterval = setInterval(() => {
    if (currentSectionId !== 'view-letter') {
      stopCrackers();
      return;
    }
    // Spawn multiple sparks per tick for dense spectacular look
    for (let k = 0; k < 3; k++) {
      createSpark(leftEmitter, 'left');
      createSpark(rightEmitter, 'right');
    }
  }, 45);
}

function stopCrackers() {
  if (crackerInterval) {
    clearInterval(crackerInterval);
    crackerInterval = null;
  }
  document.querySelectorAll('.cracker-emitter').forEach(el => el.remove());
}

function createSpark(emitter, side) {
  const spark = document.createElement('span');
  spark.className = 'cracker-spark';

  // Math physics for spark trajectory
  // Shoot upwards (negative angle in CSS layout coords) with scatter spread
  const baseAngle = side === 'left' ? -35 : -145; // degrees
  const spread = (Math.random() - 0.5) * 80;     // widen angle range
  const angleRad = (baseAngle + spread) * Math.PI / 180;

  const speed = 4 + Math.random() * 9;
  const vx = Math.cos(angleRad) * speed;
  const vy = Math.sin(angleRad) * speed;

  // Custom fiery firework palette
  const colors = [
    '#ff4a4a', '#ffa433', '#ffd700', '#00f6ff',
    '#ff1493', '#adff2f', '#ffffff', '#ffeb3b'
  ];
  const color = colors[Math.floor(Math.random() * colors.length)];

  spark.style.backgroundColor = color;
  spark.style.boxShadow = `0 0 8px ${color}, 0 0 16px ${color}`;

  const size = 3.5 + Math.random() * 5.5;
  spark.style.width = `${size}px`;
  spark.style.height = `${size}px`;

  spark.style.left = '50%';
  spark.style.top = '50%';

  emitter.appendChild(spark);

  const tx = (vx * 26).toFixed(1);
  const ty = (vy * 26).toFixed(1);
  const duration = 0.45 + Math.random() * 0.70;

  spark.style.setProperty('--tx', `${tx}px`);
  spark.style.setProperty('--ty', `${ty}px`);
  spark.style.animation = `shoot-spark ${duration}s cubic-bezier(0.12, 0.85, 0.42, 1) forwards`;

  setTimeout(() => {
    spark.remove();
  }, duration * 1000);
}
