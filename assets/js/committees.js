/* committees.js - one clickable row per committee, with a level filter */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  function buildRow(committee) {
    var level = FioMUN.clean(committee.level);
    var key = FioMUN.levelKey(level);

    var name = el('div', { className: 'committee-name' }, [el('h3', { text: FioMUN.clean(committee.name) })]);
    if (level) name.append(el('span', { className: 'level level-' + key, text: level }));
    if (FioMUN.clean(committee.description)) name.append(el('p', { className: 'committee-description', text: FioMUN.clean(committee.description) }));

    return el('a', { className: 'committee', attrs: { href: FioMUN.committeeUrl(committee), 'data-level': key } }, [
      el('div', { className: 'committee-code', text: FioMUN.clean(committee.code) }),
      name,
      FioMUN.buildTopics(committee),
      el('span', { className: 'committee-arrow', text: '→', attrs: { 'aria-hidden': 'true' } })
    ]);
  }

  FioMUN.ready.then(function (data) {
    var list = document.getElementById('committeesList');
    var filters = document.getElementById('levelFilters');
    var committees = data.committees || [];

    list.replaceChildren();
    committees.forEach(function (committee) { list.append(buildRow(committee)); });

    var present = ['beginner', 'intermediate', 'advanced'].filter(function (key) {
      return committees.some(function (c) { return FioMUN.levelKey(c.level) === key; });
    });
    filters.replaceChildren();
    if (present.length < 2) { filters.hidden = true; return; }

    [['all', 'All committees']].concat(present.map(function (key) {
      return [key, key.charAt(0).toUpperCase() + key.slice(1)];
    })).forEach(function (pair, i) {
      var button = el('button', { className: 'filter', text: pair[1], attrs: { type: 'button', 'aria-pressed': String(i === 0) } });
      button.addEventListener('click', function () {
        filters.querySelectorAll('.filter').forEach(function (other) { other.setAttribute('aria-pressed', String(other === button)); });
        list.querySelectorAll('.committee').forEach(function (row) { row.hidden = pair[0] !== 'all' && row.dataset.level !== pair[0]; });
      });
      filters.append(button);
    });
  }).catch(function () {});
})();
