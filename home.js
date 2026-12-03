/* home.js - renders the home page from the public content */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  function renderHeroTitle(data) {
    var title = FioMUN.clean(FioMUN.get(data.pages, 'home.hero.title', 'FioMUN 2027'));
    var target = document.getElementById('homeTitle');
    target.replaceChildren();
    var match = title.match(/^(.*?)(\bHERE!?)$/); // colour the closing word
    if (match) target.append(document.createTextNode(match[1]), el('em', { text: match[2] }));
    else target.textContent = title;
  }

  function renderActions(data) {
    var actions = document.getElementById('heroActions');
    actions.replaceChildren();
    var routes = { registrations: 'registrations.html', about: 'about.html', committees: 'committees.html', contact: 'contact.html', home: 'index.html' };
    var hero = FioMUN.get(data.pages, 'home.hero', {});
    actions.append(
      el('a', { className: 'button button-bright', text: FioMUN.clean(hero.primary_label || 'Register'), attrs: { href: routes[hero.primary_route] || 'registrations.html' } }),
      el('a', { className: 'button button-outline-light', text: FioMUN.clean(hero.secondary_label || 'About FioMUN'), attrs: { href: routes[hero.secondary_route] || 'about.html' } })
    );
  }

  function renderMeta(data) {
    var meta = document.getElementById('homeMeta');
    meta.replaceChildren();
    [
      ['Date', FioMUN.config(data, 'conference_date', 'To be announced')],
      ['Location', FioMUN.config(data, 'conference_location', 'Fioretti College Lisse')],
      ['Fee', FioMUN.config(data, 'conference_fee', 'To be confirmed')]
    ].forEach(function (pair) {
      meta.append(el('div', { className: 'fact' }, [el('dt', { text: pair[0] }), el('dd', { text: pair[1] })]));
    });
  }

  function renderSummary(data) {
    var grid = document.getElementById('homeSummaryCards');
    grid.replaceChildren();
    (FioMUN.get(data, 'cards.home_summary', []) || []).forEach(function (card) {
      grid.append(el('article', { className: 'column' }, [
        el('h3', { text: FioMUN.clean(card.title) }),
        el('p', { text: FioMUN.clean(card.text) })
      ]));
    });
  }

  function renderDetails(data) {
    var list = document.getElementById('conferenceDetails');
    list.replaceChildren();
    (data.details || []).forEach(function (item) {
      list.append(el('div', {}, [el('dt', { text: FioMUN.clean(item.label) }), el('dd', { text: FioMUN.clean(item.value) })]));
    });
  }

  function renderCommittees(data) {
    var nav = document.getElementById('committeeChips');
    nav.replaceChildren();
    (data.committees || []).forEach(function (committee) {
      nav.append(el('a', { attrs: { href: FioMUN.committeeUrl(committee) } }, [
        el('span', { className: 'code', text: FioMUN.clean(committee.code) }),
        el('span', { className: 'name', text: FioMUN.clean(committee.name) })
      ]));
    });
  }

  FioMUN.ready.then(function (data) {
    renderHeroTitle(data); renderActions(data); renderMeta(data);
    renderSummary(data); renderDetails(data); renderCommittees(data);
  }).catch(function () {});
})();
