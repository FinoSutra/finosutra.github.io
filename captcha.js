/* Finosutra — reCAPTCHA v2 for the Formspree forms (contact + "Notify me").
 *
 * Why: a spam bot posts straight to our Formspree endpoints, so the hidden
 * honeypot field never sees it. With a reCAPTCHA token required, Formspree
 * rejects any submission that has no valid `g-recaptcha-response`.
 *
 * Setup (both halves are needed):
 *   1. Put the reCAPTCHA v2 ("I'm not a robot" checkbox) SITE key below.
 *      The site key is public by design; the SECRET key never goes here.
 *   2. In Formspree, for each form: Settings -> CAPTCHA -> Adjust settings ->
 *      Custom reCAPTCHA -> paste the SECRET key.
 *
 * While SITE_KEY is empty this file does nothing and the forms work exactly
 * as before, so it is safe to deploy before the keys exist.
 *
 * Markup: put <div class="fs-captcha"></div> inside the <form>. The widget
 * renders into it and adds the hidden g-recaptcha-response field, which
 * FormData / Object.fromEntries(new FormData(form)) then sends along.
 * Handlers call fsCaptcha.check(form) before sending and fsCaptcha.reset(form)
 * afterwards (each token is single-use).
 */
(function () {
  var SITE_KEY = '6Ldhl0QuAAAAADnrwwjvCoUtNPfDL253iZ3sic2S'; // reCAPTCHA v2 checkbox, domain finosutra.com

  window.fsCaptchaOnload = function () {
    var els = document.querySelectorAll('.fs-captcha');
    for (var i = 0; i < els.length; i++) {
      try {
        els[i]._wid = window.grecaptcha.render(els[i], { sitekey: SITE_KEY });
        els[i].style.margin = '0 0 12px';
      } catch (e) { /* already rendered or blocked; Formspree still enforces */ }
    }
  };

  if (SITE_KEY) {
    var s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?onload=fsCaptchaOnload&render=explicit';
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  }

  function widget(form) { return form && form.querySelector('.fs-captcha'); }

  function message(form, text) {
    var w = widget(form);
    if (!w) return;
    var m = form.querySelector('.fs-captcha-msg');
    if (!m) {
      m = document.createElement('div');
      m.className = 'fs-captcha-msg';
      m.setAttribute('role', 'alert');
      m.style.cssText = 'color:#B91C1C;font-size:12px;margin:-4px 0 10px;';
      w.insertAdjacentElement('afterend', m);
    }
    m.textContent = text;
    m.style.display = text ? 'block' : 'none';
  }

  window.fsCaptcha = {
    // true = OK to send. Returns true when CAPTCHA is off or failed to load,
    // leaving the final say to Formspree.
    check: function (form) {
      var w = widget(form);
      if (!SITE_KEY || !w || !window.grecaptcha || w._wid === undefined) return true;
      if (window.grecaptcha.getResponse(w._wid)) { message(form, ''); return true; }
      message(form, 'Please tick "I\'m not a robot" before sending.');
      return false;
    },
    reset: function (form) {
      var w = widget(form);
      if (w && window.grecaptcha && w._wid !== undefined) {
        try { window.grecaptcha.reset(w._wid); } catch (e) {}
      }
      message(form, '');
    }
  };
})();
