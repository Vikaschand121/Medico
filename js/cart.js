/* ===== Cart System ===== */

let cart = JSON.parse(localStorage.getItem('cart') || '[]');

/* ── Persist ── */
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
  renderCartSidebar();
}

/* ── Badge ── */
function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const total = cart.reduce((s, i) => s + i.qty, 0);
  badge.textContent = total;
  badge.style.display = total > 0 ? 'flex' : 'none';
}

/* ── Add to Cart ── */
window.addToCart = function(product, qty = 1) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  }
  saveCart();
  showToast(`${product.name} added to cart!`, 'success');

  // Pop open cart sidebar
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) { sidebar.classList.add('open'); }
  if (overlay) { overlay.classList.add('active'); }
};

/* ── Remove ── */
window.removeFromCart = function(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
};

/* ── Update Qty ── */
window.updateCartQty = function(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
};

/* ── Clear ── */
window.clearCart = function() {
  cart = [];
  saveCart();
};

/* ── Cart Subtotal ── */
function cartSubtotal() {
  return cart.reduce((s, i) => s + i.price * i.qty, 0);
}

/* ── Render Cart Sidebar ── */
function renderCartSidebar() {
  const body = document.getElementById('cartBody');
  const totalEl = document.getElementById('cartTotal');
  if (!body) return;

  if (!cart.length) {
    body.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <div class="empty-title">Cart is empty</div>
        <div class="empty-desc">Add some products to get started.</div>
      </div>`;
    if (totalEl) totalEl.textContent = '₹0';
    return;
  }

  body.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">${item.image}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString()}</div>
        <div class="qty-control" style="margin-top:6px;">
          <button class="qty-btn" onclick="updateCartQty(${item.id},-1)">−</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" onclick="updateCartQty(${item.id},1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Remove">🗑️</button>
    </div>`).join('');

  const sub = cartSubtotal();
  if (totalEl) totalEl.textContent = `₹${sub.toLocaleString()}`;
}

/* ── Inject Sidebar HTML ── */
function injectCartSidebar() {
  if (document.getElementById('cartSidebar')) return;
  const ROOT2 = window.location.pathname.includes('/pages/') ? '' : 'pages/';
  const html = `
<div class="cart-overlay" id="cartOverlay" onclick="closeCart()"></div>
<div class="cart-sidebar" id="cartSidebar">
  <div class="cart-sidebar-header">
    <h3 style="font-weight:700;font-size:1.2rem;">🛒 Your Cart</h3>
    <button class="modal-close" onclick="closeCart()">✕</button>
  </div>
  <div class="cart-sidebar-body" id="cartBody"></div>
  <div class="cart-sidebar-footer">
    <div class="cart-total-row">
      <span>Total</span>
      <span id="cartTotal">₹0</span>
    </div>
    <a href="${ROOT2}checkout.html" class="btn btn-primary btn-block" id="checkoutBtn">Proceed to Checkout →</a>
    <button class="btn btn-ghost btn-block" style="margin-top:8px;" onclick="clearCart()">🗑️ Clear Cart</button>
  </div>
</div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* ── Close Cart ── */
window.closeCart = function() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('active');
};

/* ── Get Cart (for checkout) ── */
window.getCart = function() { return cart; };
window.getCartSubtotal = function() { return cartSubtotal(); };

/* ── Populate Checkout Order Summary ── */
function populateCheckoutSummary() {
  const orderItems = document.getElementById('orderItems');
  const orderSubtotal = document.getElementById('orderSubtotal');
  const orderTotal = document.getElementById('orderTotal');
  if (!orderItems) return;

  if (!cart.length) {
    orderItems.innerHTML = `<div style="text-align:center;padding:20px;color:var(--text-secondary);">Cart is empty. <a href="products.html" style="color:var(--primary-blue);">Shop now →</a></div>`;
    return;
  }

  orderItems.innerHTML = cart.map(item => `
    <div class="order-item">
      <div class="oi-img">${item.image}</div>
      <div class="oi-info">
        <div class="oi-name">${item.name}</div>
        <div class="oi-qty">Qty: ${item.qty}</div>
      </div>
      <div class="oi-price">₹${(item.price * item.qty).toLocaleString()}</div>
    </div>`).join('');

  const sub = cartSubtotal();
  const shipping = sub > 0 ? (sub >= 999 ? 0 : 99) : 0;
  const total = sub + shipping;

  if (orderSubtotal) orderSubtotal.textContent = `₹${sub.toLocaleString()}`;
  if (orderTotal) orderTotal.textContent = `₹${total.toLocaleString()}`;

  const shippingEl = document.getElementById('orderShipping');
  if (shippingEl) shippingEl.textContent = shipping === 0 ? 'FREE' : `₹${shipping}`;
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  injectCartSidebar();
  updateCartBadge();
  renderCartSidebar();
  populateCheckoutSummary();
});
