/* ===== Scroll Animations & Counter ===== */

/* ── Intersection Observer for scroll animations ── */
function initScrollAnimations() {
  const selectors = '.scroll-fade, .scroll-up, .scroll-left, .scroll-right, .scroll-scale, .stagger-parent > .stagger-item';
  const targets = document.querySelectorAll(selectors);
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ── Animated Counter ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;

  const update = () => {
    current = Math.min(current + step, target);
    if (target >= 1000) {
      el.textContent = Math.floor(current).toLocaleString();
    } else {
      el.textContent = Math.floor(current);
    }
    if (current < target) requestAnimationFrame(update);
    else el.textContent = target >= 1000 ? target.toLocaleString() : target;
  };
  requestAnimationFrame(update);
}

function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        entry.target.classList.add('counted');
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ── Testimonials Carousel ── */
function initTestimonialsCarousel() {
  const track = document.querySelector('.testimonials-track');
  if (!track) return;
  const cards = track.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.t-dot');
  const prevBtn = document.getElementById('tPrev');
  const nextBtn = document.getElementById('tNext');

  let current = 0;
  let cardWidth = 0;
  let visible = 1;

  function calcLayout() {
    const w = track.parentElement.offsetWidth;
    if (w >= 1024) visible = 3;
    else if (w >= 640) visible = 2;
    else visible = 1;
    cardWidth = (w - (visible - 1) * 24) / visible;
    cards.forEach(c => { c.style.minWidth = cardWidth + 'px'; });
  }

  function goTo(idx) {
    const max = Math.max(0, cards.length - visible);
    current = Math.max(0, Math.min(idx, max));
    track.style.transform = `translateX(-${current * (cardWidth + 24)}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  calcLayout(); goTo(0);
  window.addEventListener('resize', () => { calcLayout(); goTo(current); });

  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // Auto-play
  let timer = setInterval(() => goTo(current + 1 > cards.length - visible ? 0 : current + 1), 5000);
  track.addEventListener('mouseenter', () => clearInterval(timer));
  track.addEventListener('mouseleave', () => {
    timer = setInterval(() => goTo(current + 1 > cards.length - visible ? 0 : current + 1), 5000);
  });

  // Touch/swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  }, { passive: true });
}

/* ── Parallax on Hero ── */
function initParallax() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      hero.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
  }, { passive: true });
}

/* ── Typing Effect ── */
function initTypingEffect() {
  const el = document.querySelector('.typing-text');
  if (!el) return;
  const words = el.dataset.words ? JSON.parse(el.dataset.words) : ['Healthcare', 'Wellness', 'Excellence'];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function type() {
    const word = words[wordIdx % words.length];
    if (isDeleting) {
      el.textContent = word.substring(0, --charIdx);
    } else {
      el.textContent = word.substring(0, ++charIdx);
    }
    let delay = isDeleting ? 80 : 120;
    if (!isDeleting && charIdx === word.length) { delay = 1800; isDeleting = true; }
    else if (isDeleting && charIdx === 0) { isDeleting = false; wordIdx++; delay = 400; }
    setTimeout(type, delay);
  }
  type();
}

/* ── Number tickers for stats ── */
function initStatTickers() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.done) {
        e.target.dataset.done = '1';
        animateCounter(Object.assign(e.target, { dataset: { target: e.target.dataset.count } }));
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

/* ── Stagger children ── */
function initStagger() {
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    Array.from(parent.children).forEach((child, i) => {
      child.style.animationDelay = `${i * 0.1}s`;
      child.classList.add('stagger-item');
    });
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initCounters();
  initTestimonialsCarousel();
  initTypingEffect();
  initStagger();
});
