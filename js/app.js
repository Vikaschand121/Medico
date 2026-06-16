/* ===== MediCare Pro — app.js ===== */

/* ── Path detection ── */
const ROOT = (() => {
  const path = window.location.pathname;
  return path.includes('/pages/') ? '../' : './';
})();

/* ── Navbar HTML ── */
function getNavbarHTML() {
  const p = ROOT;
  return `
<nav class="navbar" id="navbar">
  <div class="navbar-container">
    <a href="${p}index.html" class="navbar-brand">
      <span>⚕️</span> MediCare Pro
    </a>
    <ul class="navbar-menu" id="navMenu">
      <li><a href="${p}index.html" class="nav-link">Home</a></li>
      <li><a href="${p}pages/doctors.html" class="nav-link">Doctors</a></li>
      <li><a href="${p}pages/products.html" class="nav-link">Products</a></li>
      <li><a href="${p}pages/appointments.html" class="nav-link">Appointments</a></li>
      <li><a href="${p}pages/contact.html" class="nav-link">Contact</a></li>
    </ul>
    <div class="navbar-actions">
      <div class="navbar-search hide-mobile">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search doctors, products..." id="globalSearch" autocomplete="off">
      </div>
      <button class="btn btn-icon cart-btn" id="cartBtn" title="Cart" aria-label="Open cart">
        🛒
        <span class="cart-badge" id="cartBadge" style="display:none">0</span>
      </button>
      <button class="theme-toggle" id="themeToggle" title="Toggle theme">🌙</button>
      <a href="${p}pages/appointments.html" class="btn btn-primary btn-sm hide-mobile">Book Now</a>
      <button class="navbar-toggle" id="navToggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</nav>`;
}

/* ── Footer HTML ── */
function getFooterHTML() {
  const p = ROOT;
  return `
<footer class="footer">
  <div class="footer-top">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="${p}index.html" class="footer-logo">⚕️ MediCare Pro</a>
          <p class="footer-desc">Your trusted partner for healthcare excellence. Connecting patients with top-rated doctors and premium medical products since 2015.</p>
          <div class="footer-newsletter">
            <p>Get health tips in your inbox</p>
            <div class="footer-newsletter-form">
              <input type="email" class="footer-newsletter-input" placeholder="Your email...">
              <button class="footer-newsletter-btn" onclick="handleFooterNewsletter(this)">Subscribe</button>
            </div>
          </div>
          <div class="footer-social">
            <a href="#" class="social-link" title="Facebook">📘</a>
            <a href="#" class="social-link" title="Twitter">🐦</a>
            <a href="#" class="social-link" title="Instagram">📸</a>
            <a href="#" class="social-link" title="LinkedIn">💼</a>
            <a href="#" class="social-link" title="YouTube">▶️</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="${p}index.html">🏠 Home</a></li>
            <li><a href="${p}pages/doctors.html">👨‍⚕️ Find Doctors</a></li>
            <li><a href="${p}pages/products.html">🛍️ Products</a></li>
            <li><a href="${p}pages/appointments.html">📅 Appointments</a></li>
            <li><a href="${p}pages/contact.html">📞 Contact Us</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Our Services</h4>
          <ul>
            <li><a href="#">💻 Online Consultation</a></li>
            <li><a href="#">🧪 Lab Tests</a></li>
            <li><a href="#">💊 Pharmacy</a></li>
            <li><a href="#">🚑 Emergency Care</a></li>
            <li><a href="#">📋 Health Records</a></li>
            <li><a href="#">🏥 Home Healthcare</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Contact Us</h4>
          <ul>
            <li>📍 123 Health Avenue, Medical City, NY 10001</li>
            <li>📞 +1 (800) 633-4227</li>
            <li>✉️ hello@medicarepro.com</li>
            <li>🕐 Mon–Sat: 8AM – 8PM</li>
            <li>🚨 Emergency: 24/7</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <div class="footer-bottom">
    <div class="container">
      <p>© 2025 MediCare Pro. All rights reserved. Made with ❤️ for better health.</p>
      <div class="footer-bottom-links">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
        <a href="#">Cookie Policy</a>
        <a href="#">Sitemap</a>
      </div>
    </div>
  </div>
</footer>`;
}

/* ── Inject Components ── */
function injectComponents() {
  const navEl = document.getElementById('navbar-placeholder');
  if (navEl) navEl.innerHTML = getNavbarHTML();
  const footerEl = document.getElementById('footer-placeholder');
  if (footerEl) footerEl.innerHTML = getFooterHTML();
}

/* ── Active Nav Link ── */
function setActiveNavLink() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    if (href === current) link.classList.add('active');
  });
}

/* ── Navbar Scroll Effect ── */
function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ── Mobile Menu ── */
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    menu.classList.toggle('active');
  });
  // Close on link click
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      toggle.classList.remove('active');
      menu.classList.remove('active');
    });
  });
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !menu.contains(e.target)) {
      toggle.classList.remove('active');
      menu.classList.remove('active');
    }
  });
}

/* ── Theme Toggle ── */
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  btn.textContent = saved === 'dark' ? '☀️' : '🌙';

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
    btn.style.transform = 'rotate(20deg) scale(1.2)';
    setTimeout(() => { btn.style.transform = ''; }, 300);
  });
}

/* ── Page Loader ── */
function initPageLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 600);
  });
  // Fallback
  setTimeout(() => loader.classList.add('hidden'), 2500);
}

/* ── Back to Top ── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.style.display = 'flex';
      btn.style.opacity = '1';
    } else {
      btn.style.opacity = '0';
      setTimeout(() => { if (window.scrollY <= 400) btn.style.display = 'none'; }, 300);
    }
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── Toast Notification System ── */
window.showToast = function(message, type = 'info', title = '', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const titles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <div class="toast-body">
      <div class="toast-title">${title || titles[type]}</div>
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideInRight .3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

/* ── FAQ Accordion ── */
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('active');
      document.querySelectorAll('.faq-item.active').forEach(i => i.classList.remove('active'));
      if (!isOpen) item.classList.add('active');
    });
  });
}

/* ── Cart Button ── */
function initCartButton() {
  const btn = document.getElementById('cartBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('active');
  });
}

/* ── Global Search ── */
function initGlobalSearch() {
  const input = document.getElementById('globalSearch');
  if (!input) return;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      const q = encodeURIComponent(input.value.trim());
      window.location.href = `${ROOT}pages/products.html?search=${q}`;
    }
  });
}

/* ── Footer newsletter handler ── */
window.handleFooterNewsletter = function(btn) {
  const input = btn.previousElementSibling;
  if (!input.value.includes('@')) {
    showToast('Please enter a valid email.', 'error');
    return;
  }
  btn.textContent = '✓ Subscribed!';
  btn.disabled = true;
  input.disabled = true;
  showToast('Thanks for subscribing! Stay healthy! 💙', 'success', 'Subscribed');
};

/* ── Smooth Scroll for anchor links ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ── Init All ── */
document.addEventListener('DOMContentLoaded', () => {
  injectComponents();
  setTimeout(() => {
    setActiveNavLink();
    initNavbarScroll();
    initMobileMenu();
    initThemeToggle();
    initBackToTop();
    initFAQ();
    initCartButton();
    initGlobalSearch();
    initSmoothScroll();
  }, 0);
  initPageLoader();
});
