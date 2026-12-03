/* ==========================================================================
   data.js - loads the public website content (data/site-data.json)
   and exposes small helpers shared by every page script.
   ========================================================================== */
(function () {
  'use strict';

  var FioMUN = (window.FioMUN = window.FioMUN || {});
  document.documentElement.classList.add('js');

  // Published registration links. Values from the content sheet take precedence.
  var FORM_FALLBACKS = {
    staff: 'https://forms.gle/8aVeNfXji4sFVyvE6',
    individual: 'https://forms.gle/dfYfRpim7bXLJSUS8',
    school: 'https://forms.gle/65dGDGuxarWbPo4v9'
  };
  var FORM_PATTERN = /^https:\/\/(?:forms\.gle\/[A-Za-z0-9_-]+|docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform)(?:[?#][^\s<>"']*)?$/i;

  // Some sheet placeholders are replaced by the real public text.
  var PLACEHOLDERS = {
    'Committee names, levels and issues are loaded from separate Sheets tables.':
      'Explore the committees and the topics they will debate.',
    'The contact cards below are loaded from the 09_CONTACTS tab. Replace the example addresses before publication.':
      'Contact the FioMUN team using the details below.'
  };

  function get(object, path, fallback) {
    var value = String(path || '').split('.').reduce(function (current, key) {
      if (current == null || typeof current !== 'object') return undefined;
      return current[key];
    }, object);
    return value == null ? (fallback === undefined ? '' : fallback) : value;
  }

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  // Create an element with text (always textContent, never innerHTML).
  function el(tag, options, children) {
    var node = document.createElement(tag);
    options = options || {};
    if (options.className) node.className = options.className;
    if (options.text != null) node.textContent = options.text;
    if (options.attrs) {
      Object.keys(options.attrs).forEach(function (name) { node.setAttribute(name, options.attrs[name]); });
    }
    (children || []).forEach(function (child) { if (child) node.append(child); });
    return node;
  }

  // Replace "StOff" with an explained abbreviation.
  function withAbbreviations(text) {
    var fragment = document.createDocumentFragment();
    String(text).split(/(StOff)/).forEach(function (part) {
      if (part === 'StOff') fragment.append(el('abbr', { text: part, attrs: { title: 'Student Officer' } }));
      else if (part) fragment.append(document.createTextNode(part));
    });
    return fragment;
  }

  function loadFallbackScript() {
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'data/site-data.js';
      script.onload = function () {
        window.FIOMUN_DATA ? resolve(window.FIOMUN_DATA) : reject(new Error('No data'));
      };
      script.onerror = function () { reject(new Error('No data')); };
      document.head.append(script);
    });
  }

  function validate(data) {
    if (!data || !data.meta || !data.pages || !Array.isArray(data.menu) || !data.menu.length) {
      throw new Error('Website content is not ready for publication');
    }
    return data;
  }

  function showUnavailable() {
    document.body.classList.add('site-unavailable');
    var notice = document.getElementById('siteNotice');
    if (notice) {
      notice.textContent = 'FioMUN 2027: this website is being prepared. Please check back soon.';
      notice.hidden = false;
    }
  }

  var ready = fetch('data/site-data.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('Content file not available');
      return response.json();
    })
    .catch(loadFallbackScript) // e.g. when the files are opened directly from a folder
    .then(validate);

  ready.catch(showUnavailable);

  FioMUN.ready = ready;
  FioMUN.get = get;
  FioMUN.clean = clean;
  FioMUN.el = el;
  FioMUN.withAbbreviations = withAbbreviations;

  // Bind [data-bind="path.to.text"] elements to the page texts.
  FioMUN.bindText = function (data) {
    var pages = data.pages || {};
    document.querySelectorAll('[data-bind]').forEach(function (node) {
      var value = String(get(pages, node.dataset.bind, ''));
      if (Object.prototype.hasOwnProperty.call(PLACEHOLDERS, value)) value = PLACEHOLDERS[value];
      node.textContent = clean(value);
    });
  };

  FioMUN.registrationForms = function (data) {
    var configured = get(data, 'registration.forms', {}) || {};
    var forms = {};
    Object.keys(FORM_FALLBACKS).forEach(function (key) {
      forms[key] = configured[key] || FORM_FALLBACKS[key];
    });
    return forms;
  };
  FioMUN.isFormUrl = function (url) { return FORM_PATTERN.test(String(url || '')); };

  // "9, 10 and 11th of April 2027 " -> tidy text
  FioMUN.config = function (data, key, fallback) {
    return clean(get(data, 'config.' + key, fallback));
  };

  /* ---------- Committee helpers (used by the list and the committee page) ---------- */

  // Sheet text sometimes carries list dashes and trailing line breaks.
  FioMUN.tidyIssue = function (text) {
    return clean(text).replace(/^[-–—•]\s*/, '');
  };

  FioMUN.levelKey = function (level) {
    var key = clean(level).toLowerCase();
    return ['beginner', 'intermediate', 'advanced'].indexOf(key) >= 0 ? key : 'other';
  };

  FioMUN.committeeUrl = function (committee) {
    return 'committee.html?c=' + encodeURIComponent(clean(committee.code).toLowerCase());
  };

  // Builds the "Issue 1 / Issue 2 / Plenary" list for one committee.
  FioMUN.buildTopics = function (committee) {
    var list = el('ul', { className: 'topics' });
    (committee.issues || []).forEach(function (issue, i) {
      var title = FioMUN.tidyIssue(issue.title);
      var tba = /T\.?B\.?A/i.test(title) && /topic/i.test(title);
      var label = tba ? (/plenary/i.test(title) ? 'Plenary' : 'Topic') : 'Issue ' + (i + 1);
      list.append(el('li', { className: 'topic' + (tba ? ' is-tba' : '') }, [
        el('span', { text: label }),
        el('p', { text: title })
      ]));
    });
    return list;
  };

  // Study guide PDFs: data/guides.json (edited by hand, see README).
  FioMUN.loadGuides = function () {
    return fetch('data/guides.json', { cache: 'no-store' })
      .then(function (response) { return response.ok ? response.json() : {}; })
      .catch(function () { return {}; });
  };
})();
