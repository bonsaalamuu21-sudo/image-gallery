// ===========================
// Navbar Toggle
// ===========================
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("active");
  hamburger.classList.toggle("open");
});

// Close menu when clicking a link (better UX on mobile)
document.querySelectorAll("#navLinks a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    hamburger.classList.remove("open");
  });
});

// ===========================
// Lightbox with Share Link
// ===========================
const galleryItems = document.querySelectorAll(".gallery-item img");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const caption = document.getElementById("caption");
const closeBtn = document.querySelector(".close");
const shareBtn = document.getElementById("shareBtn");

let currentImgId = null;

galleryItems.forEach(item => {
  item.addEventListener("click", () => {
    openLightbox(item);
  });
});

function openLightbox(item) {
  lightbox.style.display = "block";
  lightboxImg.src = item.src;
  caption.innerHTML = item.alt;
  currentImgId = item.dataset.id;

  // Update URL so the image can be shared
  const newUrl = `${window.location.pathname}?img=${currentImgId}`;
  window.history.pushState({ path: newUrl }, "", newUrl);
}

closeBtn.addEventListener("click", () => {
  lightbox.style.display = "none";
  window.history.pushState({}, "", window.location.pathname);
});

window.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    lightbox.style.display = "none";
    window.history.pushState({}, "", window.location.pathname);
  }
});

shareBtn.addEventListener("click", () => {
  if (currentImgId) {
    const shareLink = `${window.location.origin}${window.location.pathname}?img=${currentImgId}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      shareBtn.innerText = "✅ Link Copied!";
      setTimeout(() => {
        shareBtn.innerText = "📩 Copy Share Link";
      }, 2000);
    });
  }
});

// Auto-open shared image on load
window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const imgId = params.get("img");
  if (imgId) {
    const targetImg = document.querySelector(`img[data-id="${imgId}"]`);
    if (targetImg) openLightbox(targetImg);
  }
});

// ===========================
// Typing Animation for Subtitle
// ===========================
document.addEventListener("DOMContentLoaded", () => {
  const subtitle = document.querySelector(".home-subtitle");
  if (!subtitle) return;
  const text = subtitle.textContent;
  subtitle.textContent = "";
  let i = 0;

  function type() {
    if (i < text.length) {
      subtitle.textContent += text.charAt(i);
      i++;
      setTimeout(type, 70);
    }
  }
  type();
});

// ===========================
// Particle Background (Advanced)
// ===========================
(() => {
  const canvas = document.getElementById("bg-particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const DPR = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  let W, H;

  const CONFIG = {
    countBase: 90,
    speed: 0.25,
    linkDist: 120,
    sizeMin: 1.0,
    sizeMax: 2.2,
    colors: ["#00ffe5", "#8a2be2"],
    lineAlpha: 0.18,
    glowAlpha: 0.25,
    mouseInfluence: 110,
    repelStrength: 0.12
  };

  const mouse = { x: -9999, y: -9999, active: false };
  let particles = [];

  function resize() {
    const { innerWidth, innerHeight } = window;
    W = canvas.width  = Math.floor(innerWidth  * DPR);
    H = canvas.height = Math.floor(innerHeight * DPR);
    canvas.style.width  = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const area = innerWidth * innerHeight;
    const scale = area / (1920 * 1080);
    const targetCount = Math.min(180, Math.max(40, Math.round(CONFIG.countBase * scale)));
    if (particles.length === 0) init(targetCount);
    else adjustCount(targetCount);
  }

  function rand(a, b) { return Math.random() * (b - a) + a; }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function init(n) {
    particles = Array.from({ length: n }, () => spawn());
  }

  function adjustCount(n) {
    while (particles.length < n) particles.push(spawn());
    while (particles.length > n) particles.pop();
  }

  function spawn() {
    const angle = Math.random() * Math.PI * 2;
    return {
      x: rand(0, W / DPR), y: rand(0, H / DPR),
      vx: Math.cos(angle) * CONFIG.speed,
      vy: Math.sin(angle) * CONFIG.speed,
      r: rand(CONFIG.sizeMin, CONFIG.sizeMax),
      c: pick(CONFIG.colors)
    };
  }

  function step() {
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      if (mouse.active) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx*dx + dy*dy;
        const R = CONFIG.mouseInfluence;
        if (d2 < R*R) {
          const d = Math.sqrt(d2) || 0.001;
          const f = (1 - d / R) * CONFIG.repelStrength;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
      }

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -20) p.x = (W / DPR) + 20;
      if (p.x > (W / DPR) + 20) p.x = -20;
      if (p.y < -20) p.y = (H / DPR) + 20;
      if (p.y > (H / DPR) + 20) p.y = -20;
    }

    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const d = Math.hypot(dx, dy);
        if (d < CONFIG.linkDist) {
          const t = 1 - d / CONFIG.linkDist;
          const grad = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
          grad.addColorStop(0, hexWithAlpha(p.c, CONFIG.lineAlpha * t));
          grad.addColorStop(1, hexWithAlpha(q.c, CONFIG.lineAlpha * t));
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      ctx.beginPath();
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 1;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = hexWithAlpha(p.c, CONFIG.glowAlpha);
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  function hexWithAlpha(hex, a) {
    const c = hex.replace("#", "");
    const r = parseInt(c.slice(0,2), 16);
    const g = parseInt(c.slice(2,4), 16);
    const b = parseInt(c.slice(4,6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  window.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - rect.left);
    mouse.y = (e.clientY - rect.top);
    mouse.active = true;
  }, { passive: true });

  window.addEventListener("mouseleave", () => { mouse.active = false; });

  window.addEventListener("touchmove", e => {
    const t = e.touches[0];
    if (!t) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = (t.clientX - rect.left);
    mouse.y = (t.clientY - rect.top);
    mouse.active = true;
  }, { passive: true });

  window.addEventListener("touchend", () => { mouse.active = false; });

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(step);
})();
// ===========================
// Typing Animation for Subtitle (Looping)
// ===========================
document.addEventListener("DOMContentLoaded", () => {
  const subtitle = document.querySelector(".home-subtitle");
  if (!subtitle) return;

  const text = subtitle.textContent;
  let i = 0;
  subtitle.textContent = "";

  function type() {
    if (i < text.length) {
      subtitle.textContent += text.charAt(i);
      i++;
      setTimeout(type, 70);
    } else {
      // Pause before restarting
      setTimeout(() => {
        subtitle.textContent = "";
        i = 0;
        type();
      }, 2000); // wait 2 seconds then restart
    }
  }

  type();
});
