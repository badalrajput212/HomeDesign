gsap.registerPlugin(ScrollTrigger);

/* ===== header on scroll ===== */
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 60);
});

/* ===== mobile nav toggle ===== */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
});
mobileNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
  });
});

/* ===== hero load animation ===== */
gsap.timeline({ defaults: { ease: 'power3.out' } })
  .to('#heroEyebrow', { opacity: 1, y: 0, duration: .8 }, 0.1)
  .fromTo('#heroTitle', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1 }, 0.25)
  .to('#heroPara', { opacity: 1, y: 0, duration: .9 }, 0.6)
  .to('#heroCta', { opacity: 1, duration: .8 }, 0.85)
  .to('#sliderWrap', { opacity: 1, duration: 1 }, 0.95);

/* ===== scroll reveals ===== */
document.querySelectorAll('[data-reveal]').forEach((el) => {
  gsap.fromTo(el, { opacity: 0, y: 50 }, {
    opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%' }
  });
});

/* ===== timeline progress line ===== */
gsap.to('#timelineProgress', {
  width: '100%', ease: 'none',
  scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 80%', scrub: 1 }
});

/* ===== about image parallax ===== */
gsap.to('.about-img img', {
  scale: 1, ease: 'none',
  scrollTrigger: { trigger: '.about-img', start: 'top bottom', end: 'bottom top', scrub: 1 }
});

/* ===== TIMED CARD SLIDER ===== */
const cards = document.querySelectorAll('.slide-card');
let current = 0, timer;
const DURATION = 4500;

function goTo(index) {
  cards[current].classList.remove('active');
  gsap.set(cards[current].querySelector('.slide-progress'), { width: '0%' });
  current = (index + cards.length) % cards.length;
  cards[current].classList.add('active');
  runProgress();
}
function runProgress() {
  clearTimeout(timer);
  const bar = cards[current].querySelector('.slide-progress');
  gsap.fromTo(bar, { width: '0%' }, { width: '100%', duration: DURATION / 1000, ease: 'none' });
  timer = setTimeout(() => goTo(current + 1), DURATION);
}
document.getElementById('nextBtn').addEventListener('click', () => goTo(current + 1));
document.getElementById('prevBtn').addEventListener('click', () => goTo(current - 1));
cards.forEach((c, i) => c.addEventListener('click', () => goTo(i)));
goTo(0);

/* ===== testimonials ===== */
const testimonials = document.querySelectorAll('.testimonial');
const dots = document.querySelectorAll('.dot');
dots.forEach(dot => {
  dot.addEventListener('click', () => {
    const idx = dot.dataset.dot;
    testimonials.forEach(t => t.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    // FIX: original code was missing backticks around the template literal,
    // which made this line throw a ReferenceError in the browser.
    document.querySelector(`.testimonial[data-index="${idx}"]`).classList.add('active');
    dot.classList.add('active');
  });
});

/* =========================================================
   CONTACT FORM — sends every submission to your Gmail
   (kingrajput4963@gmail.com) via Formspree, no backend needed.

   ONE-TIME SETUP:
   1. Sign up free at https://formspree.io using kingrajput4963@gmail.com
   2. Create a form -> copy the endpoint (looks like
      https://formspree.io/f/xxxxxxxx)
   3. Paste that endpoint into the form's "action" attribute
      in index.html (already set to https://formspree.io/f/xpqgkgbg)
   4. Formspree emails you once to confirm/activate the form —
      click that link. After that every submit lands in your inbox.
   ========================================================= */
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

contactForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const actionUrl = contactForm.getAttribute('action');
  if (!actionUrl || actionUrl.includes('YOUR_FORM_ID')) {
    formStatus.textContent = 'Form not connected yet — add your Formspree ID in index.html.';
    formStatus.className = 'form-status error';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  formStatus.textContent = '';
  formStatus.className = 'form-status';

  try {
    const response = await fetch(actionUrl, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      formStatus.textContent = 'Thank you — your message has been sent. We will be in touch soon.';
      formStatus.className = 'form-status success';
      contactForm.reset();
    } else {
      formStatus.textContent = 'Something went wrong. Please try again in a moment.';
      formStatus.className = 'form-status error';
    }
  } catch (err) {
    formStatus.textContent = 'Network error — please check your connection and try again.';
    formStatus.className = 'form-status error';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Enquiry';
  }
});

/* =========================================================
   UNIQUE FEATURE #1 — BEFORE / AFTER TRANSFORMATION SLIDER
   Drag (mouse or touch) to reveal the "before" image
   underneath the "after" image. Purely CSS-width based,
   no external plugin needed.
   ========================================================= */
const baCompare = document.getElementById('baCompare');
if (baCompare) {
  const baBeforeWrap = document.getElementById('baBeforeWrap');
  const baBeforeImg = baBeforeWrap.querySelector('img');
  const baHandle = document.getElementById('baHandle');

  function setBeforeImgWidth() {
    // Keep the "before" image the same rendered width as the container
    // so it doesn't stretch/squish as the reveal width changes.
    baBeforeImg.style.width = baCompare.offsetWidth + 'px';
  }
  setBeforeImgWidth();
  window.addEventListener('resize', setBeforeImgWidth);

  function setSplit(percent) {
    percent = Math.max(0, Math.min(100, percent));
    baBeforeWrap.style.width = percent + '%';
    baHandle.style.left = percent + '%';
  }
  setSplit(50);

  let dragging = false;

  function updateFromEvent(e) {
    const rect = baCompare.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = clientX - rect.left;
    setSplit((x / rect.width) * 100);
  }

  baCompare.addEventListener('mousedown', (e) => { dragging = true; updateFromEvent(e); });
  window.addEventListener('mousemove', (e) => { if (dragging) updateFromEvent(e); });
  window.addEventListener('mouseup', () => { dragging = false; });

  baCompare.addEventListener('touchstart', (e) => { dragging = true; updateFromEvent(e); }, { passive: true });
  window.addEventListener('touchmove', (e) => { if (dragging) updateFromEvent(e); }, { passive: true });
  window.addEventListener('touchend', () => { dragging = false; });
}

/* =========================================================
   UNIQUE FEATURE #2 — AMBIENT LIGHTING MODE SWITCHER
   Morning / Golden Hour / Midnight — re-grades every image
   on the page and shifts the theme's accent color to match
   the chosen "time of day", so visitors can preview how a
   Think Beyond space feels under different natural light.
   ========================================================= */
const lightingBtns = document.querySelectorAll('.ls-btn');
lightingBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    document.body.classList.remove('lighting-morning', 'lighting-golden', 'lighting-midnight');
    document.body.classList.add('lighting-' + btn.dataset.mode);
    lightingBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});
// Default state on load
document.body.classList.add('lighting-morning');

/* =========================================================
   UNIQUE FEATURE #3 — CUSTOM MAGNETIC CURSOR
   Replaces the default cursor with a small gold dot plus a
   trailing ring that smoothly eases toward the pointer and
   grows when hovering interactive elements. Desktop only.
   ========================================================= */
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.body.classList.add('custom-cursor-active');

  const cursorDot = document.createElement('div');
  cursorDot.className = 'cursor-dot';
  const cursorRing = document.createElement('div');
  cursorRing.className = 'cursor-ring';
  document.body.appendChild(cursorDot);
  document.body.appendChild(cursorRing);

  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const hoverTargets = 'a, button, .slide-card, .project-card, .dot, .ls-btn, input, textarea, [data-dot]';
  document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovering'));
  });
}