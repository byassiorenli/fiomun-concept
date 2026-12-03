/* contact.js - contact cards */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  var EMAIL = /[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/gi;

  FioMUN.ready.then(function (data) {
    var grid = document.getElementById('contactCards');
    grid.replaceChildren();

    (data.contacts || []).forEach(function (contact) {
      var card = el('article', { className: 'contact' }, [
        el('h3', { text: FioMUN.clean(contact.name) }),
        el('p', { className: 'role', text: FioMUN.clean(contact.role) })
      ]);

      // One cell may hold several addresses ("a@x.com or b@x.com"): one link each.
      (String(contact.email || '').match(EMAIL) || []).forEach(function (address) {
        card.append(el('a', { text: address, attrs: { href: 'mailto:' + address } }));
      });

      if (FioMUN.clean(contact.phone)) {
        card.append(el('p', { text: FioMUN.clean(contact.phone) }));
      }
      grid.append(card);
    });
  }).catch(function () {});
})();
