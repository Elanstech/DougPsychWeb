/* Short consultation form on the coaching ad landing pages (/executive-coaching-nyc/, /career-coaching-nyc/).
   Delivery: FormSubmit, the same inbox as the coaching self-assessment (js/coaching.js).
   On a successful send it fires the Google Ads conversion "MECC quiz lead" once. No personal data goes to Google. */
(function () {
  var form = document.getElementById('lpForm');
  if (!form) return;
  var ENDPOINT = 'https://formsubmit.co/ajax/duhlig2004@yahoo.com';
  var LEAD_LABEL = 'AW-16789894941/FF-DCOu9_rcdEJ3uhcY-';
  var btn = document.getElementById('lpSend');
  var err = document.getElementById('lpError');
  var done = document.getElementById('lpDone');
  var sent = false;

  function showError(msg) { err.textContent = msg; err.hidden = !msg; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sent) return;
    var name = form.elements['Name'], contact = form.elements['Phone or email'], msg = form.elements['Wants to work on'];
    var c = contact.value.trim();
    if (!name.value.trim()) { showError('Please enter your name.'); name.focus(); return; }
    var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
    var isPhone = (c.replace(/\D/g, '').length >= 10);
    if (!isEmail && !isPhone) { showError('Please enter a phone number or an email address so Dr. Uhlig can reach you.'); contact.focus(); return; }
    if (form.elements['_honey'].value) return;            /* bots fill the hidden field */

    showError('');
    btn.disabled = true; btn.textContent = 'Sending…';
    var body = {
      _subject: 'MECC free consultation request: ' + name.value.trim(),
      _template: 'table',
      _captcha: 'false',
      'Name': name.value.trim(),
      'Phone or email': c,
      'Wants to work on': msg.value.trim() || 'No answer',
      'Page': form.getAttribute('data-page') || location.pathname
    };
    if (isEmail) body._replyto = c;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    })
    .then(function (res) { return res.json().then(function (b) { return { ok: res.ok, body: b }; }); })
    .then(function (r) {
      if (!r.ok || String(r.body.success) === 'false') throw new Error(r.body.message || 'Send failed');
      sent = true;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { form_name: 'mecc_consultation_short' });
        window.gtag('event', 'conversion', { send_to: LEAD_LABEL });
      }
      form.hidden = true;
      var intro = document.getElementById('lpCardIntro'); if (intro) intro.hidden = true;
      done.hidden = false; done.focus();
    })
    .catch(function () {
      showError('Your request could not be sent. Please try again, or call (212) 419-4884.');
      btn.disabled = false; btn.textContent = 'Request My Free Consultation';
    });
  });
})();
