/* =====================================================
   Premium script.js
   - Mobile menu toggle
   - Typing animation
   - Scroll reveal (IntersectionObserver)
   - Smooth anchor scrolling + menu auto-close
   - 3D parallax on hero photo (mouse move)
   - Small performance safeguards
   ===================================================== */

/* ---------- Helper: safe query ---------- */
const $ = (sel) => document.querySelector(sel);

/* ---------- MENU TOGGLE (mobile) ---------- */
(function menuToggleInit() {
  const menuBtn = $('#menu-btn');
  const navLinks = $('#nav-links');

  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('active');
    menuBtn.classList.toggle('open', opened);
    menuBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
  });

  // Close nav when any nav link clicked (mobile UX)
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuBtn.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ---------- TYPING EFFECT (hero) ---------- */
(function typingEffect() {
  const el = document.querySelector('.typing');
  if (!el) return;

  const words = ["Python Developer", "Data Analyst", "Machine Learning Enthusiast"];
  let w = 0, ch = 0, deleting = false;
  const typeSpeed = 90, delSpeed = 45, pause = 1200;

  function tick() {
    const current = words[w];
    if (!deleting) {
      ch++;
      el.textContent = current.slice(0, ch);
      if (ch === current.length) {
        deleting = true;
        setTimeout(tick, pause);
        return;
      }
    } else {
      ch--;
      el.textContent = current.slice(0, ch);
      if (ch === 0) {
        deleting = false;
        w = (w + 1) % words.length;
      }
    }
    setTimeout(tick, deleting ? delSpeed : typeSpeed);
  }

  // small delay to let layout settle
  setTimeout(tick, 400);
})();

/* ---------- SCROLL REVEAL (IntersectionObserver) ---------- */
(function scrollRevealInit() {
  const items = document.querySelectorAll('.fade-up, .fade-up-delayed');
  if (!items.length || !('IntersectionObserver' in window)) {
    // Fallback: show all
    items.forEach(i => i.classList.add('show'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target); // reveal once
      }
    });
  }, { threshold: 0.12 });

  items.forEach(i => observer.observe(i));
})();

/* ---------- SMOOTH SCROLL + ANCHOR HANDLING ---------- */
(function smoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#' || href === '') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      // Close mobile nav if open
      const nav = $('#nav-links'), menuBtn = $('#menu-btn');
      if (nav && nav.classList.contains('active')) {
        nav.classList.remove('active');
        menuBtn && menuBtn.classList.remove('open');
      }

      // smooth scroll
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // update focus for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      setTimeout(() => target.removeAttribute('tabindex'), 1200);
    });
  });
})();

/* ---------- HERO PHOTO PARALLAX (mouse) ---------- */
(function heroParallax() {
  const photoWrap = document.querySelector('.hero-photo');
  if (!photoWrap) return;

  // small sensitivity and easing
  const sensitivity = 18;
  let px = 0, py = 0, tx = 0, ty = 0, rafId = null;

  function onMove(e) {
    const rect = photoWrap.getBoundingClientRect();
    // support touch (use center if touch)
    const clientX = (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX;
    const clientY = (e.touches && e.touches[0]) ? e.touches[0].clientY : e.clientY;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    // normalized -1..1
    const nx = (clientX - cx) / (rect.width / 2);
    const ny = (clientY - cy) / (rect.height / 2);

    tx = nx * sensitivity;
    ty = ny * sensitivity * -1;
    startLoop();
  }

  function animate() {
    // ease towards target
    px += (tx - px) * 0.12;
    py += (ty - py) * 0.12;

    // apply transform
    photoWrap.style.transform = `perspective(900px) rotateX(${py}deg) rotateY(${px}deg) translateZ(6px)`;
    rafId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      px = py = tx = ty = 0;
      photoWrap.style.transform = '';
    }
  }

  // events
  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('mouseleave', stopLoop);
  window.addEventListener('blur', stopLoop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
  });
})();

/* ---------- SMALL PERFORMANCE GUARDS ---------- */
// Reduce animations on low-power devices or when user prefers reduced motion
(function prefersReducedMotion() {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq && mq.matches) {
    // Remove transitions/animations by removing classes that animate
    document.querySelectorAll('.fade-up, .fade-up-delayed').forEach(el => el.classList.add('show'));
    document.querySelectorAll('.hero-photo').forEach(el => el.style.transform = '');
  }
})();

/* ---------- OPTIONAL: Resume / Download button handler ----------
   If you add an element with id="download-resume", this will trigger the PDF download.
   (Not required — safe to include)
--------------------------------------------------------------- */
(function resumeDownloadHandler() {
  const btn = document.getElementById('download-resume');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    // if you host resume as "Kavita_Resume.pdf" in site root or 'assets/' change URL accordingly
    const url = btn.dataset.href || 'Kavita-Nagappa-Awati-Resume.pdf';
    const a = document.createElement('a');
    a.href = url;
    a.download = url.split('/').pop();
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
})();
