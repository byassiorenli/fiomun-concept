/* committee.js - one committee: topics, study guides (PDF) and previous/next links.
   The committee is chosen in the address: committee.html?c=sc */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  function wanted() {
    var value = new URLSearchParams(location.search).get('c') || '';
    return value.trim().toLowerCase();
  }

  function showMissing() {
    document.getElementById('committeeContent').hidden = true;
    document.getElementById('committeeMissing').hidden = false;
    document.title = 'Committee not found - FioMUN 2027';
    document.getElementById('committeeTitle').textContent = 'Committee not found';
  }

  // Guides can be given per committee code (any letter case) in data/guides.json:
  // { "SC": [ { "title": "...", "file": "assets/pdf/sc-issue-1.pdf", "issue": 1, "description": "..." } ] }
  function guidesFor(all, code) {
    var key = Object.keys(all || {}).filter(function (k) { return k.toLowerCase() === code.toLowerCase(); })[0];
    var list = key ? all[key] : [];
    return Array.isArray(list) ? list.filter(function (g) { return g && g.file && g.title; }) : [];
  }

  function safeFile(path) {
    // Only local files or https links; never javascript: or other schemes.
    return /^(assets\/|\.\/|https:\/\/)/i.test(String(path)) && !/\.\./.test(String(path)) ? String(path) : '';
  }

  function icon() {
    var wrap = el('span', { className: 'guide-icon', attrs: { 'aria-hidden': 'true' } });
    wrap.innerHTML = '<svg viewBox="0 0 32 40"><path d="M4 2h16l8 8v28H4z"/><path d="M20 2v8h8M9 22h14M9 28h14M9 16h6"/></svg>';
    return wrap;
  }

  function renderGuides(container, guides) {
    container.replaceChildren();
    if (!guides.length) {
      container.append(el('p', { className: 'guide-empty', text: 'Study guides for this committee will be published here.' }));
      return;
    }
    var list = el('ul', { className: 'guide-list' });
    guides.forEach(function (guide) {
      var href = safeFile(guide.file);
      if (!href) return;
      var sub = guide.issue ? 'Issue ' + guide.issue : '';
      if (FioMUN.clean(guide.description)) sub = (sub ? sub + ' · ' : '') + FioMUN.clean(guide.description);
      var text = el('div', { className: 'guide-text' }, [el('strong', { text: FioMUN.clean(guide.title) })]);
      if (sub) text.append(el('span', { text: sub }));
      var open = el('a', { className: 'button button-outline', text: 'Open PDF', attrs: { href: href, target: '_blank', rel: 'noopener' } });
      list.append(el('li', { className: 'guide' }, [
        icon(),
        text,
        open
      ]));
    });
    container.append(list);
  }

  Promise.all([FioMUN.ready, FioMUN.loadGuides()]).then(function (results) {
    var data = results[0];
    var committees = data.committees || [];
    var index = -1;
    committees.forEach(function (c, i) { if (FioMUN.clean(c.code).toLowerCase() === wanted()) index = i; });
    if (index < 0) { showMissing(); return; }

    var committee = committees[index];
    var code = FioMUN.clean(committee.code);
    var name = FioMUN.clean(committee.name);
    var level = FioMUN.clean(committee.level);

    document.title = code + ' - ' + name + ' - FioMUN 2027';
    document.getElementById('committeeTitle').textContent = name;

    var meta = document.getElementById('committeeMeta');
    meta.replaceChildren(el('span', { className: 'code', text: code }));
    if (level) meta.append(el('span', { className: 'level level-' + FioMUN.levelKey(level), text: level }));

    var description = document.getElementById('committeeDescription');
    if (FioMUN.clean(committee.description)) {
      description.textContent = FioMUN.clean(committee.description);
      description.hidden = false;
    }

    var topics = document.getElementById('committeeTopics');
    topics.replaceChildren(FioMUN.buildTopics(committee));

    renderGuides(document.getElementById('committeeGuides'), guidesFor(results[1], code));
  }).catch(function () {});
})();
