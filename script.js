/* ==========================================================
   Vineyard Family Medicine – script.js
   1) Mobile menu   2) Appointment form (validation + confirmation)
   ========================================================== */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- 1) Mobile menu ---------- */
(function menu() {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }));
})();

/* ---------- 2) Appointment form ----------
   HOW TO CONNECT THE FORM LATER (email or CRM):
   1. Sign up for a form service (for example Formspree, Basin, or Netlify Forms),
      or use your CRM's "web form / webhook" URL.
   2. Paste that URL between the quotes below.
   3. Test it with a fake name before going live.
   The form sends JSON with: name, phone, language, service, when, notes.
   While FORM_ENDPOINT is empty, NOTHING is sent anywhere.

   PRIVACY: a normal form service is not built for protected health information.
   Ask the clinic/Revere Health which system they approve before collecting patient details. */
const FORM_ENDPOINT = ''; // example: 'https://formspree.io/f/your-id'

(function form() {
  const f = document.getElementById('apptForm');
  const box = document.getElementById('confirm');
  const text = document.getElementById('confirmText');
  const title = document.getElementById('confirmTitle');

  const rules = {
    name:     v => v.trim().length >= 2 || 'Please enter your full name.',
    phone:    v => v.replace(/\D/g, '').length >= 10 || 'Please enter a 10-digit phone number.',
    language: v => !!v || 'Please choose English or Spanish.',
    service:  v => !!v || 'Please choose a service.',
    when:     v => v.trim().length >= 3 || 'Please tell us a day or time that works.'
  };

  function check(input) {
    const rule = rules[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    input.closest('.field').classList.toggle('bad', result !== true);
    document.getElementById('e-' + input.name).textContent = result === true ? '' : result;
    input.setAttribute('aria-invalid', result === true ? 'false' : 'true');
    return result === true;
  }

  f.querySelectorAll('input,select').forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('bad')) check(el); });
  });

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const invalid = [...f.elements].filter(el => el.name && !check(el));
    if (invalid.length) { invalid[0].focus(); return; }

    const data = Object.fromEntries(new FormData(f));
    const first = data.name.trim().split(' ')[0];

    if (FORM_ENDPOINT) {
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } catch (err) {
        document.getElementById('e-when').textContent = 'We could not send your request. Please call 801-812-5494.';
        return;
      }
      title.textContent = 'Request received';
      box.classList.remove('preview');
      text.textContent = `Thank you, ${first}. We received your ${data.service} request for "${data.when}" (${data.language}). Our team will call you at ${data.phone}.`;
    } else {
      // Preview mode: nothing was sent, so we do not promise a callback.
      title.textContent = 'Please call to book';
      box.classList.add('preview');
      text.textContent = `Thanks, ${first}. Online requests are not available yet, so your details were not sent. Please call 801-812-5494 to book your appointment.`;
    }
    f.hidden = true;
    box.hidden = false;
    box.focus();
  });

  document.getElementById('againBtn').addEventListener('click', () => {
    f.reset();
    f.hidden = false;
    box.hidden = true;
  });
})();
