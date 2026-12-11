/*
 * Smart-Recovery prototype logic (front-end only).
 * All customer data is fictional and held in sessionStorage for the demo.
 * No real authentication, payment processing or backend is involved.
 */
(function () {
  'use strict';

  var KEY = 'smartRecoverySession';
  var MAX_VERIFY_ATTEMPTS = 2; // To-Be: one retry, second failure creates a verification case
  var MAX_VALIDATION_ATTEMPTS = 2; // To-Be: invalid promise-to-pay can be corrected once

  // Fictional demo customers
  var ACCOUNTS = {
    'LT-100234': {
      postcode: 'AB12CD',
      name: 'Jordan Ellis',
      type: 'Personal credit account',
      balance: 482.5,
      status: 'Overdue',
      available: true,
      history: [
        { date: '2026-08-14', desc: 'Payment received', amount: 50.0 },
        { date: '2026-09-15', desc: 'Payment received', amount: 50.0 },
        { date: '2026-10-15', desc: 'Scheduled payment missed', amount: 0 }
      ]
    },
    'LT-100567': {
      postcode: 'CD34EF',
      name: 'Sam Rowe',
      type: 'Personal credit account',
      available: false // simulates a legacy database lookup failure
    }
  };

  // Fictional representative credential for the demo only
  var REP_KEY = 'smartRecoveryRep';
  var REP_USERS = { 'REP-001': { password: 'Recover#1', name: 'Alex Morgan' } };

  var REASONS = {
    verification: {
      title: 'We could not verify your identity',
      reason: 'Identity verification was unsuccessful after two attempts.',
      outcome: 'A case has been created for the Collections verification team. No account information has been shown or changed.',
      queue: 'Collections verification queue',
      steps: [
        'A Legacy Trust representative will review your case and contact you using the details we already hold.',
        'Keep your account reference and a form of identification to hand.',
        'You can also contact the Collections team using the contact details on your account letter.'
      ]
    },
    dispute: {
      title: 'Your balance will be reviewed by a representative',
      reason: 'You told us you do not agree with the balance shown.',
      outcome: 'Your promise-to-pay has not been submitted. The disputed balance has been referred for manual review before any commitment is made.',
      queue: 'Disputes review',
      steps: [
        'A representative will check your account and the balance shown.',
        'Please have any information that supports your concern ready.',
        'You do not need to make a payment commitment while the review is in progress.'
      ]
    },
    'payment-plan': {
      title: 'A representative will discuss a payment plan with you',
      reason: 'You asked for a payment-plan discussion.',
      outcome: 'Payment plans need to be reviewed by a person. No automated affordability or eligibility decision has been made.',
      queue: 'Collections representative (payment-plan request)',
      steps: [
        'A representative will review your request and contact you.',
        'They will talk through your circumstances with you before anything is agreed.',
        'Nothing has been agreed or recorded as a payment commitment yet.'
      ]
    },
    validation: {
      title: 'We need a representative to help with your promise-to-pay',
      reason: 'The promise-to-pay details could not be validated after two attempts.',
      outcome: 'No promise-to-pay has been created. The validation failure has been recorded and a support work item has been raised.',
      queue: 'Portal support work item',
      steps: [
        'A representative will review the details you tried to submit and contact you.',
        'You do not need to submit the form again.',
        'If you would like to start again, you can return to your account summary.'
      ]
    },
    data: {
      title: 'We could not retrieve your account information',
      reason: 'Your account information is unavailable or incomplete.',
      outcome: 'To avoid showing you incorrect figures, no balance is displayed and promise-to-pay is switched off. The problem has been recorded as a technical incident.',
      queue: 'Technical incident (legacy data unavailable)',
      steps: [
        'Please contact a Legacy Trust representative using the contact details on your account letter.',
        'You can try the portal again later.',
        'Nothing has been submitted or changed on your account.'
      ]
    },
    help: {
      title: 'A representative will help you',
      reason: 'You asked to speak to a representative.',
      outcome: 'Your request has been recorded with the stage of the journey you reached so you do not have to start again.',
      queue: 'Collections representative (general help)',
      steps: [
        'A representative will review your request and contact you.',
        'Tell them if you need any adjustments to help you communicate.',
        'You can also contact the Collections team using the contact details on your account letter.'
      ]
    }
  };

  /* ---------- Session helpers ---------- */

  function load() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }
  function save(s) { sessionStorage.setItem(KEY, JSON.stringify(s)); }
  function update(fn) { var s = load(); fn(s); save(s); return s; }
  function reset() { sessionStorage.removeItem(KEY); }

  function repLoad() {
    try {
      return JSON.parse(sessionStorage.getItem(REP_KEY)) || {};
    } catch (e) {
      return {};
    }
  }
  function repUpdate(fn) { var r = repLoad(); fn(r); sessionStorage.setItem(REP_KEY, JSON.stringify(r)); return r; }
  function repLog(text) {
    repUpdate(function (r) {
      r.log = r.log || [];
      r.log.push({ t: new Date().toLocaleTimeString('en-GB'), text: text });
    });
  }

  function logEvent(text) {
    update(function (s) {
      s.log = s.log || [];
      s.log.push({ t: new Date().toLocaleTimeString('en-GB'), text: text });
    });
  }

  function account() {
    var s = load();
    return s.verified && ACCOUNTS[s.ref] ? ACCOUNTS[s.ref] : null;
  }

  function money(n) { return '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function longDate(iso) {
    var p = iso.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function randomDigits(n) {
    var out = '';
    for (var i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
    return out;
  }
  function $(id) { return document.getElementById(id); }
  function go(url) { window.location.href = url; }

  /* ---------- Access guards (SR-01: no account access before verification) ---------- */

  function guard() {
    var need = document.body.getAttribute('data-requires');
    if (!need) return true;
    if (need === 'rep') {
      if (!repLoad().user) {
        window.location.replace('rep-login.html?notice=required');
        return false;
      }
      return true;
    }
    var s = load();
    if (!s.verified) {
      window.location.replace('verification.html?notice=required');
      return false;
    }
    if (need === 'committed' && !s.committed) {
      window.location.replace('payment-plan.html');
      return false;
    }
    var acc = account();
    if ((need === 'action' || need === 'committed') && acc && !acc.available) {
      window.location.replace('support.html?reason=data');
      return false;
    }
    return true;
  }

  /* ---------- Shared form helpers ---------- */

  function setError(input, message) {
    var err = $(input.id + '-error');
    if (err) err.textContent = message || '';
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function showSummary(box, messages) {
    var items = messages.map(function (m) {
      return '<li><a href="#' + m.id + '">' + m.text + '</a></li>';
    }).join('');
    box.innerHTML = '<h2>There is a problem</h2><ul>' + items + '</ul>';
    box.hidden = false;
    box.focus();
  }

  function wireErrorLinks(box) {
    box.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var target = $(a.getAttribute('href').slice(1));
      if (target) target.focus();
    });
  }

  /* ---------- Page: landing ---------- */

  function initIndex() {
    reset(); // a fresh visit starts a fresh demo session
    $('start-btn').addEventListener('click', function (e) {
      e.preventDefault();
      logEvent('Customer started the Smart-Recovery journey');
      go('verification.html');
    });
  }

  /* ---------- Page: verification (SR-01, SR-02) ---------- */

  function initVerification() {
    var s = load();
    if ((s.attempts || 0) >= MAX_VERIFY_ATTEMPTS) {
      window.location.replace('verification-failed.html');
      return;
    }
    if (new URLSearchParams(window.location.search).get('notice') === 'required') {
      $('notice').hidden = false;
    }
    var form = $('verify-form');
    var summary = $('error-summary');
    var refInput = $('account-ref');
    var pcInput = $('postcode');
    wireErrorLinks(summary);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ref = refInput.value.trim().toUpperCase();
      var pc = pcInput.value.trim().toUpperCase().replace(/\s+/g, '');
      var errors = [];
      setError(refInput, '');
      setError(pcInput, '');
      summary.hidden = true;

      if (!ref) {
        setError(refInput, 'Enter your account reference.');
        errors.push({ id: refInput.id, text: 'Enter your account reference' });
      } else if (!/^LT-\d{6}$/.test(ref)) {
        setError(refInput, 'Enter your account reference in the format LT-123456.');
        errors.push({ id: refInput.id, text: 'Enter your account reference in the format LT-123456' });
      }
      if (!pc) {
        setError(pcInput, 'Enter your postcode.');
        errors.push({ id: pcInput.id, text: 'Enter your postcode' });
      } else if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pc)) {
        setError(pcInput, 'Enter a valid UK postcode, for example AB1 2CD.');
        errors.push({ id: pcInput.id, text: 'Enter a valid UK postcode, for example AB1 2CD' });
      }
      if (errors.length) {
        showSummary(summary, errors);
        return;
      }

      var acc = ACCOUNTS[ref];
      if (acc && acc.postcode === pc) {
        update(function (st) { st.verified = true; st.ref = ref; st.attempts = 0; });
        logEvent('Identity verification succeeded for ' + ref);
        go('account-summary.html');
      } else {
        var st = update(function (x) { x.attempts = (x.attempts || 0) + 1; });
        logEvent('Identity verification failed (attempt ' + st.attempts + ')');
        go('verification-failed.html');
      }
    });
  }

  /* ---------- Page: failed verification (SR-03) ---------- */

  function initVerificationFailed() {
    var attempts = load().attempts || 1;
    var final = attempts >= MAX_VERIFY_ATTEMPTS;
    $('retry-block').hidden = final;
    $('final-block').hidden = !final;
    if (final) {
      var s = load();
      if (!s.verificationCaseLogged) {
        update(function (x) { x.verificationCaseLogged = true; });
        logEvent('Verification failed twice: case created for the Collections verification queue');
      }
    }
  }

  /* ---------- Page: account summary (SR-04, SR-05, SR-21) ---------- */

  function initAccountSummary() {
    var acc = account();
    var ref = load().ref;
    if (!acc.available) {
      $('summary-unavailable').hidden = false;
      $('summary-content').hidden = true;
      if (!load().dataErrorLogged) {
        update(function (x) { x.dataErrorLogged = true; });
        logEvent('Account lookup failed for ' + ref + ': technical incident recorded');
      }
      return;
    }
    $('summary-unavailable').hidden = true;
    $('summary-content').hidden = false;
    $('cust-name').textContent = acc.name;
    $('cust-ref').textContent = ref;
    $('cust-type').textContent = acc.type;
    $('cust-balance').textContent = money(acc.balance);
    $('cust-status').textContent = acc.status;
    $('position').textContent = 'Your account is overdue. The outstanding balance is ' + money(acc.balance) +
      '. Your last scheduled payment was missed on 15 October 2026. You can choose how you would like to resolve this on the next screen.';
    $('history-body').innerHTML = acc.history.map(function (h) {
      return '<tr><td>' + longDate(h.date) + '</td><td>' + h.desc + '</td><td>' + (h.amount ? money(h.amount) : '–') + '</td></tr>';
    }).join('');
    if (!load().summaryLogged) {
      update(function (x) { x.summaryLogged = true; });
      logEvent('Account summary viewed for ' + ref);
    }
  }

  /* ---------- Page: choose action (SR-06) ---------- */

  function initChooseAction() {
    var acc = account();
    $('cust-balance').textContent = money(acc.balance);
    var form = $('action-form');
    var err = $('action-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var choice = form.querySelector('input[name="action"]:checked');
      if (!choice) {
        err.textContent = 'Select one of the options to continue.';
        $('action-group').setAttribute('aria-invalid', 'true');
        $('action-group').focus();
        return;
      }
      err.textContent = '';
      logEvent('Customer chose next action: ' + choice.getAttribute('data-label'));
      go(choice.value);
    });
  }

  /* ---------- Page: promise to pay (SR-07, SR-08, SR-12, SR-11) ---------- */

  function validatePromise(amountInput, dateInput) {
    var errors = [];
    var raw = amountInput.value.trim();
    setError(amountInput, '');
    setError(dateInput, '');

    if (!raw) {
      errors.push({ id: amountInput.id, text: 'Enter the amount you intend to pay' });
      setError(amountInput, 'Enter the amount you intend to pay.');
    } else if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
      errors.push({ id: amountInput.id, text: 'Enter the amount as a number in pounds, for example 50 or 50.00' });
      setError(amountInput, 'Enter the amount as a number in pounds, for example 50 or 50.00.');
    } else if (parseFloat(raw) <= 0) {
      errors.push({ id: amountInput.id, text: 'The amount must be greater than £0.00' });
      setError(amountInput, 'The amount must be greater than £0.00.');
    }

    var d = dateInput.value;
    var parsed = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00') : null;
    if (!d) {
      errors.push({ id: dateInput.id, text: 'Enter the date you intend to pay' });
      setError(dateInput, 'Enter the date you intend to pay.');
    } else if (!parsed || isNaN(parsed.getTime())) {
      errors.push({ id: dateInput.id, text: 'Enter a real date' });
      setError(dateInput, 'Enter a real date.');
    } else if (d < todayIso()) {
      errors.push({ id: dateInput.id, text: 'The payment date cannot be in the past' });
      setError(dateInput, 'The payment date cannot be in the past. Choose today or a later date.');
    }
    return errors;
  }

  function initPaymentPlan() {
    var acc = account();
    var ref = load().ref;
    var form = $('ptp-form');
    var amountInput = $('amount');
    var dateInput = $('pay-date');
    var dispute = $('dispute');
    var summary = $('error-summary');
    var preview = $('arrangement-summary');
    var status = $('eligibility-status');
    wireErrorLinks(summary);

    $('cust-balance').textContent = money(acc.balance);
    $('cust-ref').textContent = ref;
    dateInput.min = todayIso();

    function refreshPreview() {
      var a = amountInput.value.trim();
      var d = dateInput.value;
      if (/^\d+(\.\d{1,2})?$/.test(a) && parseFloat(a) > 0 && d) {
        preview.textContent = 'You are promising to pay ' + money(a) + ' on ' + longDate(d) +
          ' against account ' + ref + '. This is a promise, not a payment: no money is taken through this portal.';
      } else {
        preview.textContent = 'Enter an amount and a date to see a summary of your promise-to-pay.';
      }
    }
    amountInput.addEventListener('input', refreshPreview);
    dateInput.addEventListener('input', refreshPreview);
    $('full-balance').addEventListener('click', function () {
      amountInput.value = acc.balance.toFixed(2);
      refreshPreview();
      amountInput.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      summary.hidden = true;
      status.hidden = true;

      // Eligibility rule 1: a disputed balance stops promise-to-pay (SR-12)
      if (dispute.checked) {
        showStatus(status, 'Checking your request… A disputed balance cannot be committed to online.');
        logEvent('Eligibility check: balance disputed, promise-to-pay stopped and referred for manual review');
        setTimeout(function () { go('support.html?reason=dispute'); }, 900);
        return;
      }

      // Validation (SR-08)
      var errors = validatePromise(amountInput, dateInput);
      if (errors.length) {
        var st = update(function (x) { x.ptpAttempts = (x.ptpAttempts || 0) + 1; });
        logEvent('Promise-to-pay validation failed (attempt ' + st.ptpAttempts + ')');
        // Eligibility rule 2: invalid twice is referred to support (To-Be workflow)
        if (st.ptpAttempts >= MAX_VALIDATION_ATTEMPTS) {
          update(function (x) { x.ptpAttempts = 0; });
          showStatus(status, 'Checking your request… We cannot validate these details online.');
          logEvent('Eligibility check: validation failed twice, support work item created');
          setTimeout(function () { go('support.html?reason=validation'); }, 900);
          return;
        }
        showSummary(summary, errors);
        var note = document.createElement('p');
        note.textContent = 'You can correct these details once. If they are still not valid, we will ask a representative to help.';
        summary.appendChild(note);
        return;
      }

      // Eligibility passed: simulate saving the commitment (SR-09)
      showStatus(status, 'Checking your request against the portal rules and recording your promise…');
      var amount = parseFloat(amountInput.value.trim());
      var date = dateInput.value;
      setTimeout(function () {
        var committedRef = 'PTP-2026-' + randomDigits(6);
        update(function (x) { x.committed = { amount: amount, date: date, id: committedRef }; x.ptpAttempts = 0; });
        logEvent('Promise-to-pay recorded: ' + money(amount) + ' on ' + longDate(date) + ' (' + committedRef + ')');
        go('confirmation.html');
      }, 900);
    });
  }

  function showStatus(el, text) {
    el.textContent = text;
    el.hidden = false;
  }

  /* ---------- Page: confirmation (SR-10) ---------- */

  function initConfirmation() {
    var s = load();
    $('conf-ref').textContent = s.committed.id;
    $('conf-amount').textContent = money(s.committed.amount);
    $('conf-date').textContent = longDate(s.committed.date);
    $('conf-account').textContent = s.ref;
    if (!s.confirmationLogged) {
      update(function (x) { x.confirmationLogged = true; });
      logEvent('Confirmation shown to customer for ' + s.committed.id);
    }
  }

  /* ---------- Page: support (SR-13, SR-18) ---------- */

  function initSupport() {
    var key = new URLSearchParams(window.location.search).get('reason');
    var r = REASONS[key] || REASONS.help;
    key = REASONS[key] ? key : 'help';
    var s = load();

    var refId = s.referral && s.referral.reason === key ? s.referral.id : 'REF-2026-' + randomDigits(6);
    if (!s.referral || s.referral.reason !== key) {
      update(function (x) { x.referral = { reason: key, id: refId }; });
      logEvent('Referral created (' + r.queue + '): ' + refId);
    }

    $('support-title').textContent = r.title;
    $('support-reason').textContent = r.reason;
    $('support-outcome').textContent = r.outcome;
    $('support-queue').textContent = r.queue;
    $('support-ref').textContent = refId;
    $('support-steps').innerHTML = r.steps.map(function (t) { return '<li>' + t + '</li>'; }).join('');

    // Account reference is retained only for verified customers (SR-13); never shown after failed verification
    var verified = s.verified && s.ref;
    $('support-account-label').hidden = !verified;
    $('support-account').hidden = !verified;
    if (verified) $('support-account').textContent = s.ref;

    $('back-link').href = verified && key !== 'verification' ? 'account-summary.html' : 'verification.html';
    $('back-link').textContent = verified && key !== 'verification' ? 'Back to account summary' : 'Back to identity verification';
    if (key === 'verification') $('back-link').hidden = true;
  }

  /* ---------- Page: representative sign-in (SR-20: operational information restricted to authorised roles) ---------- */

  function initRepLogin() {
    if (repLoad().user) { go('rep-account.html'); return; }
    if (new URLSearchParams(window.location.search).get('notice') === 'required') {
      $('notice').hidden = false;
    }
    var form = $('rep-login-form');
    var summary = $('error-summary');
    var idInput = $('staff-id');
    var pwInput = $('staff-password');
    wireErrorLinks(summary);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = idInput.value.trim().toUpperCase();
      var pw = pwInput.value;
      var errors = [];
      setError(idInput, '');
      setError(pwInput, '');
      summary.hidden = true;
      if (!id) {
        setError(idInput, 'Enter your staff ID.');
        errors.push({ id: idInput.id, text: 'Enter your staff ID' });
      }
      if (!pw) {
        setError(pwInput, 'Enter your password.');
        errors.push({ id: pwInput.id, text: 'Enter your password' });
      }
      if (errors.length) { showSummary(summary, errors); return; }

      var user = REP_USERS[id];
      if (user && user.password === pw) {
        repUpdate(function (r) { r.user = id; r.name = user.name; });
        repLog('Representative ' + id + ' signed in');
        go('rep-account.html');
      } else {
        repLog('Representative sign-in failed');
        summary.innerHTML = '<h2>We could not sign you in</h2><p>The staff ID or password is not correct. Check your details and try again.</p>';
        summary.hidden = false;
        summary.focus();
      }
    });
  }

  /* ---------- Page: representative client account view (SR-04, SR-05, SR-17, SR-20) ---------- */

  function initRepAccount() {
    var rep = repLoad();
    $('rep-name').textContent = rep.name + ' (' + rep.user + ')';
    var form = $('lookup-form');
    var input = $('client-ref');
    var summary = $('error-summary');
    wireErrorLinks(summary);

    $('signout').addEventListener('click', function (e) {
      e.preventDefault();
      repLog('Representative ' + rep.user + ' signed out');
      var log = repLoad().log;
      sessionStorage.removeItem(REP_KEY);
      sessionStorage.setItem(REP_KEY, JSON.stringify({ log: log }));
      go('rep-login.html');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ref = input.value.trim().toUpperCase();
      summary.hidden = true;
      setError(input, '');
      $('result').hidden = true;
      $('result-unavailable').hidden = true;
      $('result-notfound').hidden = true;

      if (!ref) {
        setError(input, 'Enter the client\'s account reference.');
        showSummary(summary, [{ id: input.id, text: 'Enter the client\'s account reference' }]);
        return;
      }
      if (!/^LT-\d{6}$/.test(ref)) {
        setError(input, 'Enter the account reference in the format LT-123456.');
        showSummary(summary, [{ id: input.id, text: 'Enter the account reference in the format LT-123456' }]);
        return;
      }

      var acc = ACCOUNTS[ref];
      if (!acc) {
        $('result-notfound').hidden = false;
        repLog('Account lookup for ' + ref + ': no matching account');
        return;
      }
      if (!acc.available) {
        $('result-unavailable').hidden = false;
        repLog('Account lookup for ' + ref + ': data unavailable, technical incident recorded');
        return;
      }
      $('r-name').textContent = acc.name;
      $('r-ref').textContent = ref;
      $('r-type').textContent = acc.type;
      $('r-balance').textContent = money(acc.balance);
      $('r-status').textContent = acc.status;
      $('r-history').innerHTML = acc.history.map(function (h) {
        return '<tr><td>' + longDate(h.date) + '</td><td>' + h.desc + '</td><td>' + (h.amount ? money(h.amount) : '–') + '</td></tr>';
      }).join('');
      $('result').hidden = false;
      repLog('Representative ' + rep.user + ' viewed account summary for ' + ref);
    });
  }

  /* ---------- Prototype audit panel (SR-17) ---------- */

  function renderAudit() {
    var page = document.body.getAttribute('data-page');
    if (page === 'index') return;
    var log = (page.indexOf('rep-') === 0 ? repLoad() : load()).log || [];
    var el = document.createElement('details');
    el.className = 'audit';
    el.innerHTML = '<summary>Prototype only: audit events recorded so far (SR-17)</summary>' +
      (log.length
        ? '<ol>' + log.map(function (l) { return '<li>' + l.t + ' – ' + l.text + '</li>'; }).join('') + '</ol>'
        : '<p>No events recorded yet.</p>');
    document.querySelector('main').appendChild(el);
  }

  /* ---------- Exit links (SR-16) ---------- */

  function wireExit() {
    var links = document.querySelectorAll('[data-exit]');
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener('click', function () {
        logEvent('Customer left the journey at: ' + document.title.split(' | ')[0] + ' (no commitment created unless confirmed)');
      });
    });
  }

  /* ---------- Boot ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    if (!guard()) return; // account content is filled in by JS only after this check passes
    var page = document.body.getAttribute('data-page');
    var inits = {
      index: initIndex,
      verification: initVerification,
      'verification-failed': initVerificationFailed,
      'account-summary': initAccountSummary,
      'choose-action': initChooseAction,
      'payment-plan': initPaymentPlan,
      confirmation: initConfirmation,
      support: initSupport,
      'rep-login': initRepLogin,
      'rep-account': initRepAccount
    };
    if (inits[page]) inits[page]();
    wireExit();
    renderAudit();
  });
})();
