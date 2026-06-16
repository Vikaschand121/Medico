/* ===== Products Data & UI ===== */

const PRODUCTS = [
  { id: 1, name: 'Digital Blood Pressure Monitor', category: 'Monitoring', price: 2499, originalPrice: 3999, rating: 4.7, reviews: 1203, image: '🩺', badge: 'Best Seller', inStock: true, description: 'Automatic upper arm BP monitor with memory storage for 200 readings, irregular heartbeat detection, and WHO classification.' },
  { id: 2, name: 'Pulse Oximeter Pro', category: 'Monitoring', price: 1299, originalPrice: 1999, rating: 4.6, reviews: 856, image: '🫀', badge: 'Sale', inStock: true, description: 'High-accuracy fingertip pulse oximeter with OLED display, PI index, and perfusion index for SpO2 and pulse rate.' },
  { id: 3, name: 'Digital Thermometer', category: 'Monitoring', price: 499, originalPrice: 799, rating: 4.8, reviews: 2341, image: '🌡️', badge: 'Best Seller', inStock: true, description: 'Fast 10-second reading clinical thermometer with fever alert, memory function, and flexible tip for comfort.' },
  { id: 4, name: 'Stethoscope Classic III', category: 'Equipment', price: 4999, originalPrice: 7500, rating: 4.9, reviews: 412, image: '🩺', badge: 'New', inStock: true, description: 'Professional 3M Littmann-style dual-head stethoscope for accurate cardiac and respiratory auscultation.' },
  { id: 5, name: 'Glucometer Kit', category: 'Diabetes', price: 1799, originalPrice: 2499, rating: 4.5, reviews: 978, image: '💉', badge: 'Sale', inStock: true, description: 'Smart blood glucose monitoring system with 50 test strips, lancing device, and smartphone connectivity.' },
  { id: 6, name: 'Nebulizer Machine', category: 'Respiratory', price: 2999, originalPrice: 4500, rating: 4.7, reviews: 567, image: '💨', badge: null, inStock: true, description: 'Compressor nebulizer for effective delivery of asthma and respiratory medications with 0.5ml/min output.' },
  { id: 7, name: 'Orthopedic Knee Brace', category: 'Ortho', price: 1499, originalPrice: 2200, rating: 4.4, reviews: 324, image: '🦵', badge: null, inStock: false, description: 'Adjustable compression knee support for arthritis, ligament injuries, and post-surgery recovery.' },
  { id: 8, name: 'Vitamin D3 + K2 Supplements', category: 'Supplements', price: 899, originalPrice: 1299, rating: 4.8, reviews: 1567, image: '💊', badge: 'Best Seller', inStock: true, description: '60 softgel capsules of Vitamin D3 2000IU with K2 100mcg for optimal calcium absorption and bone health.' },
  { id: 9, name: 'Infrared Thermometer', category: 'Monitoring', price: 999, originalPrice: 1599, rating: 4.6, reviews: 743, image: '📡', badge: 'New', inStock: true, description: 'Non-contact forehead thermometer with 0.5 second reading, fever alarm, and 32-reading memory.' },
  { id: 10, name: 'Omega-3 Fish Oil 1000mg', category: 'Supplements', price: 699, originalPrice: 999, rating: 4.7, reviews: 2103, image: '🐟', badge: null, inStock: true, description: '90 softgels of purified deep sea fish oil rich in EPA and DHA for heart and brain health.' },
  { id: 11, name: 'Surgical Face Masks (50 Pack)', category: 'Safety', price: 399, originalPrice: 599, rating: 4.5, reviews: 4521, image: '😷', badge: 'Sale', inStock: true, description: '3-ply disposable surgical masks with melt-blown filter layer, earloop design, and fluid resistance.' },
  { id: 12, name: 'TENS Pain Relief Unit', category: 'Equipment', price: 3499, originalPrice: 5000, rating: 4.6, reviews: 289, image: '⚡', badge: null, inStock: true, description: 'Digital electrotherapy device with 16 intensity levels for muscle pain, arthritis, and nerve pain relief.' },
];

const CATEGORIES = ['All', 'Monitoring', 'Equipment', 'Diabetes', 'Respiratory', 'Ortho', 'Supplements', 'Safety'];
const SORT_OPTIONS = [
  { value: 'default', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'reviews', label: 'Most Reviewed' },
];

let activeCategory = 'All';
let productSearch = '';
let sortBy = 'default';
let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');

/* ── Discount % ── */
function discount(p, op) { return Math.round((op - p) / op * 100); }

/* ── Render Product Card ── */
function renderProductCard(product) {
  const disc = discount(product.price, product.originalPrice);
  const stars = '★'.repeat(Math.floor(product.rating)) + (product.rating % 1 >= 0.5 ? '½' : '');
  const badge = product.badge
    ? `<span class="product-badge ${product.badge.toLowerCase().replace(' ', '-')}">${product.badge}</span>` : '';
  const stockStatus = product.inStock
    ? `<span class="tag tag-success" style="font-size:.7rem;">✓ In Stock</span>`
    : `<span class="tag" style="font-size:.7rem;background:var(--danger-light);color:#dc2626;">✕ Out of Stock</span>`;
  const wished = wishlist.includes(product.id);
  return `
<div class="product-card scroll-scale" data-product-id="${product.id}">
  <div class="product-img-wrapper" onclick="openProductModal(${product.id})">
    <div class="product-img-inner">${product.image}</div>
    ${badge}
    <button class="product-wishlist ${wished ? 'active' : ''}" onclick="event.stopPropagation();toggleWishlist(${product.id},this)" title="Wishlist">
      ${wished ? '❤️' : '🤍'}
    </button>
  </div>
  <div class="product-body">
    <div class="product-category">${product.category}</div>
    <div class="product-name">${product.name}</div>
    <div class="rating product-rating">
      <span class="stars">${stars}</span>
      <span class="rating-score" style="font-size:.8rem;">${product.rating}</span>
      <span class="rating-count">(${product.reviews.toLocaleString()})</span>
    </div>
    <div class="product-price">
      <span class="product-price-current">₹${product.price.toLocaleString()}</span>
      <span class="product-price-original">₹${product.originalPrice.toLocaleString()}</span>
      <span class="product-discount">${disc}% OFF</span>
    </div>
    <div style="margin-bottom:12px;">${stockStatus}</div>
    <div class="product-footer">
      <button class="btn btn-primary flex-1 btn-sm" onclick="addToCartFromGrid(${product.id})" ${!product.inStock ? 'disabled' : ''}>🛒 Add to Cart</button>
      <button class="btn btn-ghost btn-sm btn-icon" onclick="openProductModal(${product.id})" title="Quick View">👁️</button>
    </div>
  </div>
</div>`;
}

/* ── Add to Cart helper ── */
window.addToCartFromGrid = function(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  if (window.addToCart) window.addToCart(p);
  else showToast(`${p.name} added to cart!`, 'success');
};

/* ── Wishlist ── */
window.toggleWishlist = function(id, btn) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) {
    wishlist.push(id);
    btn.textContent = '❤️';
    btn.classList.add('active');
    showToast('Added to wishlist!', 'info');
  } else {
    wishlist.splice(idx, 1);
    btn.textContent = '🤍';
    btn.classList.remove('active');
    showToast('Removed from wishlist.', 'info');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
};

/* ── Render Grid ── */
function renderProducts(list) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const count = document.getElementById('productCount');
  if (count) count.textContent = `${list.length} Products`;
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🛍️</div><div class="empty-title">No products found</div><div class="empty-desc">Try adjusting your search or category.</div><button class="btn btn-primary" onclick="resetProductFilters()">Clear Filters</button></div>`;
    return;
  }
  grid.innerHTML = list.map(renderProductCard).join('');
  if (window.initScrollAnimations) initScrollAnimations();
}

/* ── Filter + Sort ── */
function applyFilters() {
  let list = [...PRODUCTS];
  if (activeCategory !== 'All') list = list.filter(p => p.category === activeCategory);
  if (productSearch) {
    const q = productSearch.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  if (sortBy === 'price-low') list.sort((a, b) => a.price - b.price);
  else if (sortBy === 'price-high') list.sort((a, b) => b.price - a.price);
  else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
  else if (sortBy === 'reviews') list.sort((a, b) => b.reviews - a.reviews);
  renderProducts(list);
}

window.resetProductFilters = function() {
  activeCategory = 'All';
  productSearch = '';
  sortBy = 'default';
  document.querySelectorAll('[data-cat]').forEach(c => c.classList.toggle('active', c.dataset.cat === 'All'));
  const inp = document.getElementById('productSearch');
  if (inp) inp.value = '';
  const sel = document.getElementById('sortSelect');
  if (sel) sel.value = 'default';
  applyFilters();
};

/* ── Category Chips ── */
function initCategoryFilter() {
  const bar = document.getElementById('categoryFilter');
  if (!bar) return;
  bar.innerHTML = CATEGORIES.map(c =>
    `<button class="filter-chip${c === 'All' ? ' active' : ''}" data-cat="${c}">${c}</button>`
  ).join('');
  bar.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      bar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.dataset.cat;
      applyFilters();
    });
  });
}

/* ── Search + Sort ── */
function initProductSearch() {
  const inp = document.getElementById('productSearch');
  if (inp) inp.addEventListener('input', () => { productSearch = inp.value.trim(); applyFilters(); });
  const sel = document.getElementById('sortSelect');
  if (sel) sel.addEventListener('change', () => { sortBy = sel.value; applyFilters(); });
}

/* ── Product Quick View Modal ── */
window.openProductModal = function(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const overlay = document.getElementById('productModal');
  if (!overlay) return;
  const disc = discount(p.price, p.originalPrice);
  const stars = '★'.repeat(Math.floor(p.rating));
  overlay.querySelector('.modal-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">
      <div style="background:var(--bg-secondary);border-radius:16px;display:flex;align-items:center;justify-content:center;min-height:200px;font-size:6rem;">${p.image}</div>
      <div>
        <span class="tag tag-blue" style="margin-bottom:8px;display:inline-block;">${p.category}</span>
        <h3 style="font-weight:700;font-size:1.2rem;margin-bottom:8px;">${p.name}</h3>
        <div class="rating" style="margin-bottom:16px;"><span class="stars">${stars}</span><span class="rating-score">${p.rating}</span><span class="rating-count">(${p.reviews.toLocaleString()})</span></div>
        <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:16px;">
          <span style="font-size:1.75rem;font-weight:800;color:var(--primary-blue);">₹${p.price.toLocaleString()}</span>
          <span style="text-decoration:line-through;color:var(--text-tertiary);">₹${p.originalPrice.toLocaleString()}</span>
          <span class="tag tag-success">${disc}% OFF</span>
        </div>
        <p style="font-size:.875rem;color:var(--text-secondary);line-height:1.7;margin-bottom:20px;">${p.description}</p>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary flex-1" onclick="addToCartFromGrid(${p.id});closeModal('productModal')">🛒 Add to Cart</button>
          <button class="btn btn-ghost btn-icon" onclick="toggleWishlist(${p.id},this)">🤍</button>
        </div>
      </div>
    </div>`;
  overlay.classList.add('active');
};

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initCategoryFilter();
  initProductSearch();
  applyFilters();

  document.querySelectorAll('.modal-overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('active'); });
  });

  const params = new URLSearchParams(window.location.search);
  const sq = params.get('search');
  if (sq) {
    productSearch = sq;
    const inp = document.getElementById('productSearch');
    if (inp) inp.value = sq;
    applyFilters();
  }
});
