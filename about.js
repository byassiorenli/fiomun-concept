/* about.js - the three short statements as plain rows */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  FioMUN.ready.then(function (data) {
    var rows = document.getElementById('aboutValueCards');
    rows.replaceChildren();
    (FioMUN.get(data, 'cards.about_values', []) || []).forEach(function (card) {
      rows.append(el('div', { className: 'row' }, [
        el('h3', { text: FioMUN.clean(card.title) }),
        el('p', { text: FioMUN.clean(card.text) })
      ]));
    });
  }).catch(function () {});
})();
