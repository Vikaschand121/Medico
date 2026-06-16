/* =====================================================
   MediCare Pro — Backend Server
   Node.js + Express | Stripe + PayPal
   =====================================================
   START:
     cd backend
     npm install
     node server.js
   ===================================================== */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const stripe     = require('stripe')(process.env.STRIPE_SECRET_KEY);
const paypal     = require('@paypal/checkout-server-sdk');

const app  = express();
const PORT = process.env.PORT || 4000;

/* ── Middleware ── */
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));

/* Raw body for Stripe webhooks — must come before express.json() */
app.use('/webhook/stripe', express.raw({ type: 'application/json' }));
app.use(express.json());

/* =====================================================
   PayPal SDK Environment Setup
   ===================================================== */
function getPayPalClient() {
  const clientId     = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const environment  = process.env.PAYPAL_MODE === 'live'
    ? new paypal.core.LiveEnvironment(clientId, clientSecret)
    : new paypal.core.SandboxEnvironment(clientId, clientSecret);
  return new paypal.core.PayPalHttpClient(environment);
}

/* =====================================================
   Health Check
   ===================================================== */
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MediCare Pro Payment Server',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

/* =====================================================
   STRIPE ROUTES
   ===================================================== */

/**
 * POST /api/create-payment-intent
 * Creates a Stripe PaymentIntent and returns the clientSecret.
 *
 * Body: { amount: number (in paise), currency: string, paymentMethodId?: string }
 */
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'inr', paymentMethodId, customerEmail } = req.body;

    if (!amount || amount < 50) {
      return res.status(400).json({ error: 'Amount must be at least ₹0.50 (50 paise).' });
    }

    const intentParams = {
      amount:               Math.round(amount),
      currency:             currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata: {
        source:  'medicarepro_checkout',
        orderId: `MC-${Date.now()}`,
      },
    };

    if (paymentMethodId) {
      intentParams.payment_method = paymentMethodId;
      intentParams.confirm        = true;
      intentParams.return_url     = `${process.env.FRONTEND_URL}/pages/checkout.html?stripe=success`;
    }

    if (customerEmail) intentParams.receipt_email = customerEmail;

    const paymentIntent = await stripe.paymentIntents.create(intentParams);

    res.json({
      clientSecret:    paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      status:          paymentIntent.status,
    });

  } catch (err) {
    console.error('Stripe create-payment-intent error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/confirm-payment
 * Confirms a PaymentIntent with a PaymentMethod.
 *
 * Body: { paymentIntentId: string, paymentMethodId: string }
 */
app.post('/api/confirm-payment', async (req, res) => {
  try {
    const { paymentIntentId, paymentMethodId } = req.body;

    const intent = await stripe.paymentIntents.confirm(paymentIntentId, {
      payment_method: paymentMethodId,
    });

    res.json({ status: intent.status, clientSecret: intent.client_secret });

  } catch (err) {
    console.error('Stripe confirm-payment error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /webhook/stripe
 * Handles Stripe webhook events.
 * Set your webhook URL in Stripe Dashboard → Webhooks.
 */
app.post('/webhook/stripe', (req, res) => {
  const sig     = req.headers['stripe-signature'];
  const secret  = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, secret);
  } catch (err) {
    console.error('Stripe webhook signature failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      const pi = event.data.object;
      console.log(`✅ Stripe Payment succeeded: ${pi.id} | ₹${pi.amount / 100}`);
      /* TODO: Fulfil order, send confirmation email */
      break;

    case 'payment_intent.payment_failed':
      const failed = event.data.object;
      console.log(`❌ Stripe Payment failed: ${failed.id} | ${failed.last_payment_error?.message}`);
      break;

    case 'charge.refunded':
      console.log(`🔄 Refund issued: ${event.data.object.id}`);
      break;

    default:
      console.log(`Unhandled Stripe event: ${event.type}`);
  }

  res.json({ received: true });
});

/* =====================================================
   PAYPAL ROUTES
   ===================================================== */

/**
 * POST /api/paypal/create-order
 * Creates a PayPal Order and returns the order ID.
 *
 * Body: { amount: string (USD), currency?: string, items?: array }
 */
app.post('/api/paypal/create-order', async (req, res) => {
  try {
    const { amount, currency = 'USD', items = [], description = 'MediCare Pro Order' } = req.body;

    const client  = getPayPalClient();
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');

    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id:  `MC-${Date.now()}`,
        description,
        amount: {
          currency_code: currency,
          value:         String(amount),
          breakdown: items.length ? {
            item_total: { currency_code: currency, value: String(amount) },
          } : undefined,
        },
        items: items.length ? items.map(i => ({
          name:         i.name.substring(0, 127),
          unit_amount:  { currency_code: currency, value: String(i.unit_amount) },
          quantity:     String(i.quantity),
          category:     'PHYSICAL_GOODS',
        })) : undefined,
      }],
      application_context: {
        brand_name:          'MediCare Pro',
        landing_page:        'BILLING',
        shipping_preference: 'NO_SHIPPING',
        user_action:         'PAY_NOW',
      },
    });

    const order = await client.execute(request);

    res.json({
      orderId:  order.result.id,
      status:   order.result.status,
      approveUrl: order.result.links.find(l => l.rel === 'approve')?.href,
    });

  } catch (err) {
    console.error('PayPal create-order error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/paypal/capture-order
 * Captures (charges) an approved PayPal Order.
 *
 * Body: { orderId: string }
 */
app.post('/api/paypal/capture-order', async (req, res) => {
  try {
    const { orderId } = req.body;

    const client  = getPayPalClient();
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const capture = await client.execute(request);
    const captureData = capture.result;

    console.log(`✅ PayPal Order captured: ${captureData.id} | Status: ${captureData.status}`);
    /* TODO: Fulfil order, send confirmation email */

    res.json({
      captureId: captureData.purchase_units[0].payments.captures[0].id,
      status:    captureData.status,
      payer:     captureData.payer,
      amount:    captureData.purchase_units[0].payments.captures[0].amount,
    });

  } catch (err) {
    console.error('PayPal capture-order error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /webhook/paypal
 * Handles PayPal IPN/Webhook notifications.
 * Register URL in PayPal Developer Dashboard → Webhooks.
 */
app.post('/webhook/paypal', async (req, res) => {
  const event = req.body;
  console.log(`PayPal webhook: ${event.event_type}`, event.resource?.id);

  switch (event.event_type) {
    case 'PAYMENT.CAPTURE.COMPLETED':
      console.log(`✅ PayPal capture completed: ${event.resource.id}`);
      /* TODO: Fulfil order */
      break;

    case 'PAYMENT.CAPTURE.DENIED':
      console.log(`❌ PayPal capture denied: ${event.resource.id}`);
      break;

    case 'PAYMENT.CAPTURE.REFUNDED':
      console.log(`🔄 PayPal refund issued: ${event.resource.id}`);
      break;

    default:
      console.log(`Unhandled PayPal event: ${event.event_type}`);
  }

  res.status(200).json({ received: true });
});

/* =====================================================
   Refund Endpoints
   ===================================================== */

/** POST /api/stripe/refund — Refund a Stripe charge */
app.post('/api/stripe/refund', async (req, res) => {
  try {
    const { paymentIntentId, amount } = req.body;
    const refundParams = { payment_intent: paymentIntentId };
    if (amount) refundParams.amount = Math.round(amount);

    const refund = await stripe.refunds.create(refundParams);
    res.json({ refundId: refund.id, status: refund.status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** POST /api/paypal/refund — Refund a PayPal capture */
app.post('/api/paypal/refund', async (req, res) => {
  try {
    const { captureId, amount, currency = 'USD', note = 'Refund from MediCare Pro' } = req.body;
    const client  = getPayPalClient();
    const request = new paypal.payments.CapturesRefundRequest(captureId);
    request.requestBody({
      amount:        amount ? { currency_code: currency, value: String(amount) } : undefined,
      note_to_payer: note,
    });
    const refund = await client.execute(request);
    res.json({ refundId: refund.result.id, status: refund.result.status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── Start Server ── */
app.listen(PORT, () => {
  console.log(`\n🏥 MediCare Pro Payment Server`);
  console.log(`   Running on  : http://localhost:${PORT}`);
  console.log(`   Stripe mode : ${process.env.STRIPE_SECRET_KEY?.startsWith('sk_live') ? '🟢 LIVE' : '🟡 TEST'}`);
  console.log(`   PayPal mode : ${process.env.PAYPAL_MODE === 'live' ? '🟢 LIVE' : '🟡 SANDBOX'}\n`);
});
