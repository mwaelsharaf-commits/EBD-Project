// Email delivery runs only in the backend worker. Never expose the private key.
export async function sendDealEmail({ customer, business, slot, distance }) {
  const base = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const distanceLabel = distance < 0.1 ? 'Very close to your saved location' : `${distance.toFixed(1)} km from your saved location`;
  const params = {
    to_email: customer.email,
    customer_name: customer.name,
    business_name: business.businessName || business.name,
    service_name: slot.serviceName,
    original_price: slot.originalPrice,
    deal_price: slot.dealPrice,
    distance: distanceLabel,
    deal_url: base + '/notification-settings' + (slot._id ? '?deal=' + encodeURIComponent(String(slot._id)) : ''),
    settings_url: base + '/location-settings'
  };
  if (process.env.EMAIL_MODE === 'preview') {
    console.log('[PREVIEW ONLY — no email sent]', params);
    return 'previewed';
  }
  if (process.env.EMAIL_MODE !== 'emailjs') throw new Error('EMAIL_MODE must be preview or emailjs');
  const env = process.env;
  for (const key of ['EMAILJS_SERVICE_ID','EMAILJS_TEMPLATE_ID','EMAILJS_PUBLIC_KEY','EMAILJS_PRIVATE_KEY']) {
    if (!env[key]) throw new Error(`Missing ${key}`);
  }
  let response;
  try {
    response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        service_id: env.EMAILJS_SERVICE_ID,
        template_id: env.EMAILJS_TEMPLATE_ID,
        user_id: env.EMAILJS_PUBLIC_KEY,
        accessToken: env.EMAILJS_PRIVATE_KEY,
        template_params: params
      })
    });
  } finally {
    // EmailJS limits requests to one per second; this worker sends sequentially.
    await new Promise(resolve => setTimeout(resolve, 1100));
  }
  if (!response.ok) throw new Error(`EmailJS request failed: HTTP ${response.status}`);
  console.log('EmailJS accepted the email.');
  return 'accepted';
}
