/* =====================================================
   PayPal Integration — MediCare Pro
   =====================================================
   SETUP:
   1. Go to https://developer.paypal.com/dashboard/applications
   2. Create an app → copy your Sandbox Client ID
   3. Replace PAYPAL_CLIENT_ID below
   4. Switch to "live" client-id for production
   ===================================================== */

const PAYPAL_CLIENT_ID = 'YOUR_PAYPAL_SANDBOX_CLIENT_ID';
// ↑ Replace from https://developer.paypal.com/dashboard/applications

const PAYPAL_CURRENCY = 'USD'; // Change to 'INR' once PayPal enables it for your account
const INR_TO_USD_RATE = 0.012; // Approximate conversion for demo

let paypalRendered = false;

/* ── Load PayPal SDK dynamically ── */
function loadPayPalSDK() {
  return new Promise((resolve, reject) => {
    if (window.paypal) { resolve(); return; }

    const existingScript = document.getElementById('paypal-sdk');
    if (existingScript) { existingScript.addEventListener('load', resolve); return; }

    const script = document.createElement('script');
    script.id = 'paypal-sdk';
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=${PAYPAL_CURRENCY}&intent=capture&components=buttons,funding-eligibility&enable-funding=venmo,paylater`;
    script.async = true;
    script.setAttribute('data-sdk-integration-source', 'integrationbuilder_ac');
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

/* ── Get order amount ── */
function getOrderAmount() {
  const subtotal = window.getCartSubtotal ? getCartSubtotal() : 999;
  const shipping = subtotal >= 999 ? 0 : 99;
  const total    = subtotal + shipping;
  /* Convert INR → USD for PayPal (use your backend for real conversion) */
  return (total * INR_TO_USD_RATE).toFixed(2);
}

/* ── Render PayPal Smart Buttons ── */
function renderPayPalButtons() {
  if (paypalRendered) return;
  const container = document.getElementById('paypal-button-container');
  if (!container || !window.paypal) return;

  paypalRendered = true;
  container.innerHTML = ''; // Clear any loader

  paypal.Buttons({
    /* ── Styling ── */
    style: {
      layout:  'vertical',
      color:   'blue',
      shape:   'rect',
      label:   'pay',
      height:  50,
      tagline: false,
    },

    /* ── Funding sources to show ── */
    fundingSource: paypal.FUNDING.PAYPAL,

    /* ── Create Order ── */
    createOrder: (data, actions) => {
      const amount = getOrderAmount();
      showToast('Preparing your PayPal order...', 'info');

      return actions.order.create({
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id:  'MEDICAREPRO-' + Date.now(),
          description:   'MediCare Pro — Medical Products & Services',
          soft_descriptor: 'MEDICAREPRO',
          amount: {
            currency_code: PAYPAL_CURRENCY,
            value: amount,
            breakdown: {
              item_total: { currency_code: PAYPAL_CURRENCY, value: amount },
            },
          },
          items: buildPayPalItems(),
        }],
        application_context: {
          brand_name:          'MediCare Pro',
          landing_page:        'BILLING',
          shipping_preference: 'SET_PROVIDED_ADDRESS',
          user_action:         'PAY_NOW',
          return_url:          window.location.href + '?paypal=success',
          cancel_url:          window.location.href + '?paypal=cancelled',
        },
      });
    },

    /* ── Approve ── */
    onApprove: async (data, actions) => {
      showPayPalStatus('loading', 'Capturing your payment...');
      try {
        const order = await actions.order.capture();
        console.log('✅ PayPal Order captured:', order);
        onPayPalSuccess(order);
      } catch (err) {
        console.error('PayPal capture error:', err);
        showPayPalStatus('error', 'Payment capture failed. Please try again.');
        showToast('Payment failed during capture. Please retry.', 'error');
      }
    },

    /* ── Cancel ── */
    onCancel: (data) => {
      console.log('PayPal cancelled:', data);
      showPayPalStatus('idle', '');
      showToast('PayPal payment cancelled.', 'info');
    },

    /* ── Error ── */
    onError: (err) => {
      console.error('PayPal error:', err);
      showPayPalStatus('error', 'PayPal encountered an error. Please try another payment method.');
      showToast('PayPal error. Please use card or UPI instead.', 'error');
    },

    /* ── Shipping change ── */
    onShippingChange: (data, actions) => {
      /* Optionally recalculate shipping based on PayPal address */
      return actions.resolve();
    },
  }).render('#paypal-button-container');

  /* Also render Pay Later button if eligible */
  if (paypal.isFundingEligible(paypal.FUNDING.PAYLATER)) {
    paypal.Buttons({
      style: { layout: 'horizontal', color: 'gold', shape: 'rect', label: 'buynow', height: 45, tagline: false },
      fundingSource: paypal.FUNDING.PAYLATER,
      createOrder:  (d, a) => renderPayPalButtons._lastCreateOrder(d, a),
      onApprove:    (d, a) => renderPayPalButtons._lastOnApprove(d, a),
      onCancel:     (d)    => showToast('Pay Later cancelled.', 'info'),
      onError:      (e)    => showToast('Pay Later error.', 'error'),
    }).render('#paypal-paylater-container');
  }
}

/* ── Build PayPal line items from cart ── */
function buildPayPalItems() {
  const cart = window.getCart ? getCart() : [];
  if (!cart.length) {
    return [{
      name: 'MediCare Pro Order',
      unit_amount: { currency_code: PAYPAL_CURRENCY, value: getOrderAmount() },
      quantity: '1',
      category: 'PHYSICAL_GOODS',
    }];
  }
  return cart.map(item => ({
    name:         item.name.substring(0, 127),
    unit_amount:  { currency_code: PAYPAL_CURRENCY, value: (item.price * INR_TO_USD_RATE).toFixed(2) },
    quantity:     String(item.qty),
    category:     'PHYSICAL_GOODS',
    description:  item.name,
  }));
}

/* ── Success Handler ── */
function onPayPalSuccess(order) {
  showPayPalStatus('success', `Payment of $${order.purchase_units[0].amount.value} confirmed!`);
  showToast('🎉 PayPal payment successful!', 'success', 'Payment Confirmed', 5000);

  setTimeout(() => {
    if (window.clearCart) clearCart();
    const modal = document.getElementById('successModal');
    const orderId = document.getElementById('orderId');
    const methodEl = document.getElementById('successPayMethod');
    if (orderId) orderId.textContent = Math.floor(Math.random() * 900000 + 100000);
    if (methodEl) methodEl.textContent = `PayPal — ${order.payer?.email_address || 'Confirmed'}`;
    if (modal) modal.classList.add('active');
  }, 800);
}

/* ── Status display inside PayPal panel ── */
function showPayPalStatus(type, msg) {
  const el = document.getElementById('paypal-status');
  if (!el) return;
  el.style.display = msg ? 'flex' : 'none';
  el.className = 'paypal-status';
  if (type === 'loading') {
    el.innerHTML = `<span class="loader" style="width:20px;height:20px;border-width:3px;margin-right:10px;"></span>${msg}`;
  } else if (type === 'error') {
    el.style.color = 'var(--danger)';
    el.innerHTML = `⚠ ${msg}`;
  } else if (type === 'success') {
    el.style.color = 'var(--success)';
    el.innerHTML = `✅ ${msg}`;
  } else {
    el.innerHTML = '';
  }
}

/* ── Init PayPal when panel becomes visible ── */
window.initPayPalPanel = async function () {
  if (paypalRendered) return;
  const container = document.getElementById('paypal-button-container');
  if (!container) return;

  container.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:20px;gap:10px;color:var(--text-secondary);">
    <div class="loader" style="width:22px;height:22px;border-width:3px;"></div> Loading PayPal...
  </div>`;

  try {
    await loadPayPalSDK();
    renderPayPalButtons();
  } catch (err) {
    console.error('PayPal SDK failed to load:', err);
    container.innerHTML = `
      <div style="text-align:center;padding:20px;border:1px dashed var(--border-color);border-radius:12px;">
        <div style="font-size:1.5rem;margin-bottom:8px;">⚠️</div>
        <p style="font-size:.875rem;color:var(--text-secondary);">PayPal could not be loaded.<br>Please check your internet connection or use card payment.</p>
      </div>`;
  }
};

/* ── Auto-init if PayPal panel is already active ── */
document.addEventListener('DOMContentLoaded', () => {
  const paypalPanel = document.getElementById('paypal-panel');
  if (paypalPanel && !paypalPanel.classList.contains('hidden')) {
    initPayPalPanel();
  }
});
