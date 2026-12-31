/**
 * NEXA STUDIO — CONTACT & QUOTE ESTIMATOR JAVASCRIPT
 * Handles package query strings, live cost estimates, WhatsApp formatting, and validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initUrlParams();
  initQuoteEstimator();
  initContactForm();
  initWhatsAppDirectButton();
});

/* Read URL parameters (e.g. ?plan=business or ?plan=starter or ?plan=premium) */
function initUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan');
  const typeSelect = document.getElementById('websiteType');
  const budgetSelect = document.getElementById('budgetRange');

  if (plan && typeSelect) {
    if (plan.toLowerCase() === 'starter') {
      typeSelect.value = 'starter';
      if (budgetSelect) budgetSelect.value = '3000-5000';
    } else if (plan.toLowerCase() === 'business') {
      typeSelect.value = 'business';
      if (budgetSelect) budgetSelect.value = '5000-10000';
    } else if (plan.toLowerCase() === 'premium') {
      typeSelect.value = 'premium';
      if (budgetSelect) budgetSelect.value = '10000-20000';
    }
    updateEstimatePreview();
  }
}

/* Update Real-time Quote Estimator Badge */
function initQuoteEstimator() {
  const typeSelect = document.getElementById('websiteType');
  if (typeSelect) {
    typeSelect.addEventListener('change', updateEstimatePreview);
  }
}

function updateEstimatePreview() {
  const typeSelect = document.getElementById('websiteType');
  const estimateBadge = document.getElementById('estimateBadge');
  if (!typeSelect || !estimateBadge) return;

  const value = typeSelect.value;
  let text = 'Starting from ₹3,999';

  switch (value) {
    case 'starter':
      text = 'Estimated: ₹3,999 (Starter Plan)';
      break;
    case 'business':
      text = 'Estimated: ₹6,999 (Business Plan - Most Popular)';
      break;
    case 'premium':
      text = 'Estimated: ₹9,999+ (Custom Premium Plan)';
      break;
    case 'redesign':
      text = 'Estimated: ₹4,999 - ₹8,999 (Website Redesign)';
      break;
    default:
      text = 'Starting from ₹3,999';
  }

  estimateBadge.textContent = text;
}

/* Format WhatsApp Message Link */
function generateWhatsAppMessage() {
  const name = document.getElementById('fullName')?.value.trim() || 'Not specified';
  const business = document.getElementById('businessName')?.value.trim() || 'Not specified';
  const businessType = document.getElementById('businessType')?.value || 'Not specified';
  const websiteType = document.getElementById('websiteType')?.value || 'Not specified';
  const budget = document.getElementById('budgetRange')?.value || 'Not specified';
  const timeline = document.getElementById('projectTimeline')?.value || 'Not specified';
  const estimate = Number(new URLSearchParams(window.location.search).get('estimate'));
  let details = document.getElementById('projectDetails')?.value.trim() || 'No additional details provided.';
  details += `\n*Timeline:* ${timeline}`;
  if (estimate) details += `\n*Calculator estimate:* ₹${estimate}`;
  details += `\n*Phone:* ${document.getElementById('phoneNumber').value.trim()}\n*Email:* ${document.getElementById('emailAddress').value.trim()}`;

  const message = `Hello Nexa Studio! 👋\nI would like to discuss a website project for my business.\n\n*Name:* ${name}\n*Business:* ${business}\n*Industry:* ${businessType}\n*Website Scope:* ${websiteType}\n*Budget Range:* ${budget}\n*Project Notes:* ${details}`;
  return encodeURIComponent(message);
}

/* Direct WhatsApp Button */
function initWhatsAppDirectButton() {
  document.getElementById('sendWhatsAppBtn')?.addEventListener('click', () => { if (isValid()) openWhatsApp(); });
}

/* Contact form: validate, then really deliver the inquiry */
function initContactForm() {
  const form = document.getElementById('projectInquiryForm');
  const modal = document.getElementById('successModal');
  if (!form || !modal) return;
  const val = id => document.getElementById(id).value.trim();
  const show = (title, text) => {
    modal.querySelector('h3').textContent = title;
    document.getElementById('modalSummaryText').textContent = text;
    modal.classList.add('open');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isValid()) return;
    const key = window.SITE.web3formsKey;
    if (!key) {
      openWhatsApp();
      show('One more step', 'Press send in WhatsApp to deliver your inquiry. If WhatsApp did not open, use the "Send via WhatsApp" button or email ' + window.SITE.email + '.');
      return;
    }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key, subject: 'New website inquiry', name: val('fullName'),
          email: val('emailAddress'), phone: val('phoneNumber'),
          message: decodeURIComponent(generateWhatsAppMessage())
        })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      show('Inquiry sent', 'Thank you! Your inquiry has been sent. We will reply soon.');
      form.reset();
      updateEstimatePreview();
    } catch (err) {
      show('Not sent', 'Something went wrong. Your details are still in the form, so please use "Send via WhatsApp".');
    } finally {
      button.disabled = false;
    }
  });

  const close = () => modal.classList.remove('open');
  ['modalCloseBtn', 'modalCloseIcon'].forEach(id => document.getElementById(id)?.addEventListener('click', close));
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
}

function isValid() {
  const get = id => document.getElementById(id);
  const phone = get('phoneNumber');
  const digits = phone.value.replace(/\D/g, '').length;
  phone.setCustomValidity(digits >= 10 && digits <= 15 ? '' : 'Enter a valid phone number (10 to 15 digits).');
  phone.oninput = () => phone.setCustomValidity('');
  return get('projectInquiryForm').reportValidity();
}

function openWhatsApp() {
  window.open(`https://wa.me/${window.SITE.whatsapp}?text=${generateWhatsAppMessage()}`, '_blank');
}
