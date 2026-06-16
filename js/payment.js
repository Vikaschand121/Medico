/* ===== Payment UI & Validation ===== */

/* ── Card type detection ── */
function detectCardType(num) {
  const n = num.replace(/\s/g, '');
  if (/^4/.test(n)) return { name: 'Visa', icon: '💳' };
  if (/^5[1-5]/.test(n)) return { name: 'Mastercard', icon: '💳' };
  if (/^3[47]/.test(n)) return { name: 'Amex', icon: '💳' };
  if (/^6(?:011|5)/.test(n)) return { name: 'Discover', icon: '💳' };
  if (/^35/.test(n)) return { name: 'JCB', icon: '💳' };
  return { name: '', icon: '💳' };
}

/* ── Format card number ── */
function formatCardNumber(val) {
  const digits = val.replace(/\D/g, '').substring(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

/* ── Format expiry ── */
function formatExpiry(val) {
  const digits = val.replace(/\D/g, '').substring(0, 4);
  if (digits.length >= 2) return digits.substring(0, 2) + '/' + digits.substring(2);
  return digits;
}

/* ── Luhn check ── */
function luhnCheck(num) {
  const digits = num.replace(/\s/g, '');
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/* ── Init Card Input Formatters ── */
function initCardFormatters() {
  const cardNumEl = document.getElementById('cardNumber');
  const cardTypeEl = document.getElementById('cardTypeIcon');
  const expiryEl = document.getElementById('cardExpiry');
  const cvvEl = document.getElementById('cardCvv');

  if (cardNumEl) {
    cardNumEl.addEventListener('input', (e) => {
      const formatted = formatCardNumber(e.target.value);
      e.target.value = formatted;
      if (cardTypeEl) {
        const type = detectCardType(formatted);
        cardTypeEl.textContent = type.icon;
        cardTypeEl.title = type.name;
      }
    });
    cardNumEl.addEventListener('blur', (e) => {
      const val = e.target.value.replace(/\s/g, '');
      if (val.length === 16 && !luhnCheck(val)) {
        markInvalid(e.target, 'Invalid card number');
      } else if (val.length === 16) {
        markValid(e.target);
      }
    });
  }

  if (expiryEl) {
    expiryEl.addEventListener('input', (e) => {
      e.target.value = formatExpiry(e.target.value);
    });
    expiryEl.addEventListener('blur', (e) => {
      const [m, y] = e.target.value.split('/');
      const month = parseInt(m, 10);
      const year = parseInt(y, 10) + 2000;
      const now = new Date();
      if (!m || !y || month < 1 || month > 12) {
        markInvalid(e.target, 'Invalid date');
      } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        markInvalid(e.target, 'Card expired');
      } else {
        markValid(e.target);
      }
    });
  }

  if (cvvEl) {
    cvvEl.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
    });
    cvvEl.addEventListener('blur', (e) => {
      if (e.target.value.length < 3) markInvalid(e.target, 'CVV too short');
      else markValid(e.target);
    });
  }
}

/* ── Helpers ── */
function markInvalid(el, msg) {
  el.classList.add('is-invalid');
  el.classList.remove('is-valid');
  let hint = el.parentElement.querySelector('.form-error');
  if (!hint) { hint = document.createElement('div'); hint.className = 'form-error'; el.parentElement.appendChild(hint); }
  hint.textContent = '⚠ ' + msg;
}
function markValid(el) {
  el.classList.remove('is-invalid');
  el.classList.add('is-valid');
  const hint = el.parentElement.querySelector('.form-error');
  if (hint) hint.remove();
}

/* ── Payment Method Toggle ── */
function initPaymentMethodToggle() {
  const methods = document.querySelectorAll('.payment-method');
  const cardForm = document.getElementById('cardDetailsForm');
  methods.forEach(m => {
    m.addEventListener('click', () => {
      methods.forEach(x => x.classList.remove('selected'));
      m.classList.add('selected');
      const radio = m.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      if (cardForm) {
        cardForm.style.display = radio && radio.value === 'card' ? 'block' : 'none';
      }
    });
  });
}

/* ── Full Form Validation ── */
function validateCheckoutForm() {
  const required = document.querySelectorAll('[required]');
  let valid = true;
  required.forEach(el => {
    if (!el.value.trim()) {
      markInvalid(el, 'This field is required');
      valid = false;
    } else {
      markValid(el);
    }
  });

  // Email check
  const email = document.getElementById('billingEmail');
  if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    markInvalid(email, 'Invalid email address');
    valid = false;
  }

  // Phone check
  const phone = document.getElementById('billingPhone');
  if (phone && phone.value && !/^[+\d\s\-]{10,}$/.test(phone.value)) {
    markInvalid(phone, 'Invalid phone number');
    valid = false;
  }

  // Card if selected
  const selectedMethod = document.querySelector('.payment-method.selected input');
  if (selectedMethod && selectedMethod.value === 'card') {
    const cn = document.getElementById('cardNumber');
    if (cn && cn.value.replace(/\s/g, '').length < 16) {
      markInvalid(cn, 'Enter a valid 16-digit card number');
      valid = false;
    }
  }

  return valid;
}

/* ── Place Order ── */
function initPlaceOrder() {
  const btn = document.getElementById('placeOrderBtn');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (!validateCheckoutForm()) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    btn.classList.add('loading');
    btn.disabled = true;

    // Simulate API call
    setTimeout(() => {
      btn.classList.remove('loading');
      btn.disabled = false;
      showOrderSuccess();
    }, 2200);
  });
}

/* ── Order Success ── */
function showOrderSuccess() {
  const overlay = document.getElementById('successModal');
  if (overlay) {
    overlay.classList.add('active');
    if (window.clearCart) window.clearCart();
  } else {
    alert('Order placed successfully! Thank you for choosing MediCare Pro.');
    window.location.href = 'index.html';
  }
}

/* ── Razorpay-style button ── */
function initRazorpayUI() {
  const rzBtn = document.getElementById('razorpayBtn');
  if (!rzBtn) return;
  rzBtn.addEventListener('click', () => {
    rzBtn.classList.add('loading');
    rzBtn.disabled = true;
    setTimeout(() => {
      rzBtn.classList.remove('loading');
      rzBtn.disabled = false;
      showToast('Redirecting to Razorpay secure payment gateway...', 'info');
      setTimeout(() => showOrderSuccess(), 1500);
    }, 1500);
  });
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initCardFormatters();
  initPaymentMethodToggle();
  initPlaceOrder();
  initRazorpayUI();
});
