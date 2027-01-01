/* Waitlist forms: <form data-join> with an email input; the message goes in the next element with [data-join-ok].
   Posts the email to the existing waitlist API (the same one the rest of the site uses). */
(function () {
  'use strict';
  function wire(f) {
    var ok = f.nextElementSibling; while (ok && !ok.hasAttribute('data-join-ok')) ok = ok.nextElementSibling;
    if (!ok) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = f.querySelector('input'), v = inp.value.trim().toLowerCase();
      function say(t, bad) { ok.style.display = 'block'; ok.style.color = bad ? '#F87171' : ''; ok.textContent = t; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { say('Please enter a valid email address.', true); return; }
      var b = f.querySelector('button'); b.disabled = true;
      fetch('https://app.testovex.com/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v }) })
        .then(function (r) { if (r.status === 409) return 'This email is already on the waitlist.'; if (!r.ok) throw 0; return "You're on the list! We'll review it and send your invite soon."; })
        .then(function (m) { f.style.display = 'none'; say(m, false); })
        .catch(function () { b.disabled = false; say('That did not go through. Please try again, or email hello@testovex.com.', true); });
    });
  }
  [].forEach.call(document.querySelectorAll('form[data-join]'), wire);
  var spots = document.getElementById('spots');
  if (spots) fetch('https://app.testovex.com/api/waitlist/count').then(function (r) { return r.json(); }).then(function (d) {
    if (d && typeof d.count === 'number' && typeof d.total === 'number' && d.total > 0) spots.textContent = 'First-phase beta: ' + Math.max(0, d.total - d.count) + ' of ' + d.total + ' spots left.';
  }).catch(function () {});
})();
