/* registrations.js - the three Google Form registration options */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  var CHOICES = [
    { name: 'Student Officer', key: 'staff', description: 'For students applying to become FioMUN student officers.' },
    { name: 'Individual', key: 'individual', description: 'For individual delegates registering for FioMUN.' },
    { name: 'School', key: 'school', description: 'For schools registering a delegation.' }
  ];

  FioMUN.ready.then(function (data) {
    var forms = FioMUN.registrationForms(data);
    var grid = document.getElementById('registrationLinks');
    grid.replaceChildren();

    CHOICES.forEach(function (choice) {
      var card = el('article', { className: 'reg-item' }, [
        el('h3', { text: choice.name }),
        el('p', { text: choice.description })
      ]);

      var url = String(forms[choice.key] || '');
      if (FioMUN.isFormUrl(url)) {
        var link = el('a', { className: 'button button-primary', attrs: { href: url, target: '_blank', rel: 'noopener noreferrer' } });
        link.append(document.createTextNode('Open Google Form '), el('span', { className: 'arrow', text: '↗', attrs: { 'aria-hidden': 'true' } }));
        card.append(link);
      } else {
        card.append(el('p', { className: 'soon', text: 'Registration link coming soon.' }));
      }
      grid.append(card);
    });

    // Fee from the conference details, when available
    var fee = (data.details || []).filter(function (d) { return /fee/i.test(d.label); })[0];
    var strip = document.getElementById('feeStrip');
    if (fee && strip) {
      strip.replaceChildren(
        el('dt', { text: FioMUN.clean(fee.label) }),
        el('dd', { text: FioMUN.clean(fee.value) })
      );
      strip.hidden = false;
    }
  }).catch(function () {});
})();
