/* =====================================================
   Stripe Integration — MediCare Pro
   =====================================================
   SETUP:
   1. Get your publishable key from https://dashboard.stripe.com/apikeys
   2. Replace STRIPE_PUBLISHABLE_KEY below
   3. Run the backend (backend/server.js) to create PaymentIntents
   ===================================================== */

const STRIPE_PUBLISHABLE_KEY = 'your_stripe_publishable_key_here';
// ↑ Replace with your key from https://dashboard.stripe.com/apikeys

let stripe = null;
let cardNumberEl = null;
let cardExpiryEl = null;
let cardCvcEl = null;
let stripeReady = false;

/* ── Dynamic theme style helper ── */
function getStripeStyle() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    base: {
      color: isDark ? '#f9fafb' : '#111827',
      fontFamily: '"Poppins", "Segoe UI", sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '15px',
      iconColor: '#0066cc',
      '::placeholder': { color: isDark ? '#6b7280' : '#9ca3af' },
      ':-webkit-autofill': { color: isDark ? '#f9fafb' : '#111827' },
    },
    invalid: { color: '#ef4444', iconColor: '#ef4444' },
    complete: { color: '#10b981', iconColor: '#10b981' },
  };
}

/* ── Mount Stripe Elements ── */
function mountStripeElements() {
  if (typeof Stripe === 'undefined') {
    document.getElementById('stripe-unavailable').style.display = 'flex';
    return;
  }

  stripe = Stripe(STRIPE_PUBLISHABLE_KEY);

  const elements = stripe.elements({
    fonts: [{
      cssSrc: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500&display=swap',
    }],
    locale: 'auto',
  });

  const style = getStripeStyle();

  /* Card Number */
  cardNumberEl = elements.create('cardNumber', {
    style,
    showIcon: true,
    placeholder: '1234 5678 9012 3456',
  });
  cardNumberEl.mount('#stripe-card-number');

  /* Expiry */
  cardExpiryEl = elements.create('cardExpiry', { style, placeholder: 'MM / YY' });
  cardExpiryEl.mount('#stripe-card-expiry');

  /* CVC */
  cardCvcEl = elements.create('cardCvc', { style, placeholder: '•••' });
  cardCvcEl.mount('#stripe-card-cvc');

  /* Error listeners */
  [cardNumberEl, cardExpiryEl, cardCvcEl].forEach(el => {
    el.on('change', ({ error, complete }) => {
      if (error) { showStripeError(error.message); }
      else { clearStripeError(); }

      /* Update pay button label on complete */
      const btn = document.getElementById('stripePayBtn');
      if (btn && complete) btn.querySelector('.btn-label') && (btn.querySelector('.btn-label').style.opacity = '1');
    });
    el.on('focus', () => el.closest('.stripe-field-wrap')?.classList.add('focused'));
    el.on('blur',  () => el.closest('.stripe-field-wrap')?.classList.remove('focused'));
  });

  stripeReady = true;
  document.getElementById('stripe-unavailable').style.display = 'none';
}

/* ── Handle Pay Button Click ── */
window.handleStripePayment = async function () {
  if (!stripeReady) {
    showToast('Payment system not ready. Please refresh and try again.', 'error');
    return;
  }

  /* Validate address form first */
  const requiredFields = ['billingFirst', 'billingLast', 'billingEmail', 'billingAddress', 'billingCity'];
  const missing = requiredFields.some(id => !document.getElementById(id)?.value?.trim());
  if (missing) {
    showToast('Please fill in your delivery address first.', 'warning');
    document.getElementById('billingFirst')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const cardName = document.getElementById('stripeCardName')?.value?.trim();
  if (!cardName) { showStripeError('Please enter the name on your card.'); return; }

  const btn = document.getElementById('stripePayBtn');
  btn.classList.add('loading');
  btn.disabled = true;
  clearStripeError();

  try {
    /* Step 1 — Create a PaymentMethod */
    const { paymentMethod, error: pmError } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardNumberEl,
      billing_details: {
        name: cardName,
        email: document.getElementById('billingEmail')?.value || '',
        address: {
          line1:       document.getElementById('billingAddress')?.value || '',
          city:        document.getElementById('billingCity')?.value    || '',
          postal_code: document.getElementById('billingPin')?.value     || '',
          country:     'IN',
        },
      },
    });

    if (pmError) {
      showStripeError(pmError.message);
      btn.classList.remove('loading');
      btn.disabled = false;
      return;
    }

    /* Step 2 — Send to backend to create + confirm PaymentIntent
       ─────────────────────────────────────────────────────────
       PRODUCTION — uncomment and replace with your backend URL:

       const amount = window.getCartSubtotal ? getCartSubtotal() : 99900; // paise

       const res = await fetch('http://localhost:4000/api/create-payment-intent', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ amount, paymentMethodId: paymentMethod.id, currency: 'inr' }),
       });
       const { clientSecret, error: serverError } = await res.json();
       if (serverError) { showStripeError(serverError); btn.disabled = false; return; }

       const { error: confirmError } = await stripe.confirmCardPayment(clientSecret);
       if (confirmError) { showStripeError(confirmError.message); btn.disabled = false; return; }
       ─────────────────────────────────────────────────────────
    */

    /* DEMO MODE — simulates success after 2 seconds */
    console.log('✅ PaymentMethod ID:', paymentMethod.id, '| Card brand:', paymentMethod.card.brand);
    await new Promise(r => setTimeout(r, 2000));
    onStripeSuccess(paymentMethod);

  } catch (err) {
    console.error('Stripe error:', err);
    showStripeError('An unexpected error occurred. Please try again.');
    btn.classList.remove('loading');
    btn.disabled = false;
  }
};

/* ── Success Handler ── */
function onStripeSuccess(paymentMethod) {
  showToast('Payment verified by Stripe! Placing your order...', 'success');
  setTimeout(() => {
    if (window.clearCart) clearCart();
    const modal = document.getElementById('successModal');
    const orderId = document.getElementById('orderId');
    if (orderId) orderId.textContent = Math.floor(Math.random() * 900000 + 100000);
    const methodEl = document.getElementById('successPayMethod');
    if (methodEl) methodEl.textContent = `${paymentMethod.card.brand.toUpperCase()} •••• ${paymentMethod.card.last4}`;
    if (modal) modal.classList.add('active');
  }, 600);
}

/* ── Error UI ── */
function showStripeError(msg) {
  const el = document.getElementById('stripe-error-msg');
  if (el) { el.textContent = '⚠ ' + msg; el.style.display = 'flex'; }
}
function clearStripeError() {
  const el = document.getElementById('stripe-error-msg');
  if (el) { el.textContent = ''; el.style.display = 'none'; }
}

/* ── Init on DOM ready ── */
document.addEventListener('DOMContentLoaded', () => {
  /* Stripe.js loads async from CDN, wait briefly */
  const tryMount = (attempts = 0) => {
    if (typeof Stripe !== 'undefined') {
      mountStripeElements();
    } else if (attempts < 10) {
      setTimeout(() => tryMount(attempts + 1), 500);
    } else {
      document.getElementById('stripe-unavailable').style.display = 'flex';
    }
  };
  tryMount();
});
