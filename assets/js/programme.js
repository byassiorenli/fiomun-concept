/* programme.js - four-day programme shown as a calendar */
(function () {
  'use strict';
  var FioMUN = window.FioMUN;
  var el = FioMUN.el;

  var DAYS = ['Thursday', 'Friday', 'Saturday', 'Sunday'];
  var SHORT = ['Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var ALIASES = {
    thursday: 0, thu: 0, thurs: 0, donderdag: 0, do: 0,
    friday: 1, fri: 1, vrijdag: 1, vr: 1,
    saturday: 2, sat: 2, zaterdag: 2, za: 2,
    sunday: 3, sun: 3, zondag: 3, zo: 3
  };
  var HOUR_H = 84;   // pixels per hour in the grid
  var MIN_H = 30;    // smallest event block

  function dayIndex(item) {
    var value = FioMUN.clean(item.day || item.weekday || item.date).toLowerCase();
    if (!value) return -1;
    var first = value.replace(/[.,]/g, '').split(/\s+/)[0];
    if (Object.prototype.hasOwnProperty.call(ALIASES, first)) return ALIASES[first];
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      var date = new Date(value + 'T12:00:00Z');
      var map = { 4: 0, 5: 1, 6: 2, 0: 3 };
      if (!isNaN(date.getTime()) && map.hasOwnProperty(date.getUTCDay())) return map[date.getUTCDay()];
    }
    return -1;
  }

  function pad(n) { return ('0' + n).slice(-2); }

  // "16.00-18.00" / "08:30-09:00" -> { label, start, end } in minutes, or null
  function parseTime(text) {
    var raw = FioMUN.clean(text);
    var m = raw.match(/(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})/);
    if (!m) return { label: raw, start: null, end: null };
    var start = +m[1] * 60 + +m[2], end = +m[3] * 60 + +m[4];
    if (end <= start) end = start + 30;
    return { label: pad(m[1]) + ':' + m[2] + ' – ' + pad(m[3]) + ':' + m[4], start: start, end: end };
  }

  // Derive calendar dates from the conference date text; Friday is the first day.
  function conferenceDates(data) {
    var text = FioMUN.config(data, 'conference_date', '');
    var month = -1, year = 0, days = [];
    MONTHS.forEach(function (name, i) { if (new RegExp(name, 'i').test(text)) month = i; });
    var y = text.match(/\b(20\d{2})\b/);
    if (y) year = +y[1];
    var nums = text.replace(/\b20\d{2}\b/, '').match(/\d{1,2}/g);
    if (nums) days = nums.map(Number);
    if (month < 0 || !year || !days.length) return null;
    var first = new Date(Date.UTC(year, month, days[0], 12));
    if (first.getUTCDay() !== 5) return null; // not a Friday: do not guess
    var dates = [];
    for (var i = 0; i < 4; i++) dates.push(new Date(Date.UTC(year, month, days[0] - 1 + i, 12)));
    return { dates: dates, year: year };
  }

  function isStOff(item) { return /stoff/i.test(FioMUN.clean(item.title) + ' ' + FioMUN.clean(item.text)); }

  function fillEvent(node, item, time) {
    var title = el('b');
    title.append(FioMUN.withAbbreviations(FioMUN.clean(item.title)));
    node.append(title, el('time', { text: time.label }));
    if (FioMUN.clean(item.text)) {
      var note = el('em');
      note.append(FioMUN.withAbbreviations(FioMUN.clean(item.text)));
      node.append(note);
    }
  }

  // Place overlapping events side by side
  function layout(events) {
    var sorted = events.slice().sort(function (a, b) { return a.t.start - b.t.start || a.t.end - b.t.end; });
    var cluster = [], clusterEnd = -1;
    function flush() {
      var cols = [];
      cluster.forEach(function (ev) {
        var c = 0;
        while (cols[c] !== undefined && cols[c] > ev.t.start) c++;
        cols[c] = ev.t.end; ev.col = c;
      });
      cluster.forEach(function (ev) { ev.cols = cols.length; });
      cluster = []; clusterEnd = -1;
    }
    sorted.forEach(function (ev) {
      if (cluster.length && ev.t.start >= clusterEnd) flush();
      cluster.push(ev); clusterEnd = Math.max(clusterEnd, ev.t.end);
    });
    if (cluster.length) flush();
    return sorted;
  }

  function buildGrid(items) {
    var events = items.map(function (item) { return { item: item, t: parseTime(item.time) }; });
    var timed = events.filter(function (e) { return e.t.start !== null; });
    var untimed = events.filter(function (e) { return e.t.start === null; });
    var wrap = el('div');

    if (timed.length) {
      var from = Math.floor(Math.min.apply(null, timed.map(function (e) { return e.t.start; })) / 60);
      var to = Math.ceil(Math.max.apply(null, timed.map(function (e) { return e.t.end; })) / 60);
      var height = (to - from) * HOUR_H;
      var axis = el('div', { className: 'cal-axis', attrs: { 'aria-hidden': 'true', style: 'height:' + height + 'px' } });
      var body = el('div', { className: 'cal-body', attrs: { style: 'height:' + height + 'px' } });
      for (var h = from; h <= to; h++) {
        var top = (h - from) * HOUR_H;
        if (h < to) axis.append(el('span', { className: 'cal-hour', text: pad(h) + ':00', attrs: { style: 'top:' + top + 'px' } }));
        body.append(el('span', { className: 'cal-line', attrs: { 'aria-hidden': 'true', style: 'top:' + top + 'px' } }));
        if (h < to) body.append(el('span', { className: 'cal-line half', attrs: { 'aria-hidden': 'true', style: 'top:' + (top + HOUR_H / 2) + 'px' } }));
      }
      layout(timed).forEach(function (ev) {
        var top = (ev.t.start - from * 60) / 60 * HOUR_H;
        var h = Math.max(MIN_H, (ev.t.end - ev.t.start) / 60 * HOUR_H - 3);
        var node = el('div', {
          className: 'cal-event' + (isStOff(ev.item) ? ' stoff' : '') + (h < 48 ? ' compact' : ''),
          attrs: { style: 'top:' + top + 'px;height:' + h + 'px;left:calc(' + (ev.col / ev.cols * 100) + '% + 2px);width:calc(' + (100 / ev.cols) + '% - 4px)' }
        });
        fillEvent(node, ev.item, ev.t);
        body.append(node);
      });
      wrap.append(el('div', { className: 'cal-grid' }, [axis, body]));
    }

    // Mobile list (shown instead of the grid on small screens)
    var agenda = el('ul', { className: 'agenda' });
    events.slice().sort(function (a, b) {
      return (a.t.start === null ? 9e9 : a.t.start) - (b.t.start === null ? 9e9 : b.t.start);
    }).forEach(function (ev) {
      var li = el('li', { className: isStOff(ev.item) ? 'stoff' : '' });
      fillEvent(li, ev.item, ev.t);
      agenda.append(li);
    });
    wrap.append(agenda);
    if (untimed.length && !timed.length) wrap.classList.add('agenda-only');
    return wrap;
  }

  FioMUN.ready.then(function (data) {
    var entries = Array.isArray(data.programme) ? data.programme : [];
    var groups = DAYS.map(function () { return []; });
    var undated = [];
    entries.forEach(function (item) {
      var i = dayIndex(item);
      if (i >= 0) groups[i].push(item); else undated.push(item);
    });

    var cal = conferenceDates(data);
    var monthEl = document.getElementById('calMonth');
    if (cal) {
      var d0 = cal.dates[0], d3 = cal.dates[3];
      monthEl.textContent = d0.getUTCMonth() === d3.getUTCMonth()
        ? MONTHS[d3.getUTCMonth()] + ' ' + cal.year
        : MONTHS[d0.getUTCMonth()] + ' – ' + MONTHS[d3.getUTCMonth()] + ' ' + cal.year;
    } else {
      monthEl.textContent = 'Programme';
    }

    var tabs = document.getElementById('dayTabs');
    var panel = document.getElementById('dayPanel');
    var extra = document.getElementById('undatedPanel');
    var hasDays = groups.some(function (g) { return g.length > 0; });
    var selected = Math.max(0, groups.findIndex(function (g) { return g.length > 0; }));
    var buttons = [];

    function show(index, focus) {
      selected = index;
      buttons.forEach(function (button, i) {
        var on = i === index;
        button.setAttribute('aria-selected', String(on));
        button.tabIndex = on ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', 'tab-' + index);
      panel.replaceChildren();
      if (!groups[index].length) {
        panel.append(el('p', { className: 'programme-empty', text: 'The programme for ' + DAYS[index] + ' is coming soon.' }));
      } else {
        var stoff = groups[index].some(isStOff);
        var legend = el('div', { className: 'cal-legend' }, [
          el('span', {}, [el('i', { className: 'sw' }), document.createTextNode('Programme for all')])
        ]);
        if (stoff) legend.append(el('span', {}, [el('i', { className: 'sw stoff' }), document.createTextNode('Student Officers (StOff)')]));
        panel.append(legend, buildGrid(groups[index]));
      }
      if (focus) buttons[index].focus();
    }

    if (hasDays) {
      tabs.replaceChildren();
      DAYS.forEach(function (day, i) {
        var date = cal ? String(cal.dates[i].getUTCDate()) : String(i + 1);
        var button = el('button', {
          className: 'day-tab',
          attrs: { type: 'button', role: 'tab', id: 'tab-' + i, 'aria-controls': 'dayPanel', 'aria-label': day + (cal ? ' ' + date + ' ' + MONTHS[cal.dates[i].getUTCMonth()] : '') + ', day ' + (i + 1) }
        }, [
          el('span', { className: 'tab-top', text: cal ? SHORT[i] : 'Day' }),
          el('span', { className: 'tab-date', text: date }),
          el('span', { className: 'tab-day', text: cal ? 'Day ' + (i + 1) : day })
        ]);
        button.addEventListener('click', function () { show(i, false); });
        button.addEventListener('keydown', function (event) {
          var next = null;
          if (event.key === 'ArrowRight') next = (i + 1) % DAYS.length;
          if (event.key === 'ArrowLeft') next = (i + DAYS.length - 1) % DAYS.length;
          if (event.key === 'Home') next = 0;
          if (event.key === 'End') next = DAYS.length - 1;
          if (next !== null) { event.preventDefault(); show(next, true); }
        });
        buttons.push(button);
        tabs.append(button);
      });
      show(selected, false);
    } else {
      tabs.hidden = true;
      panel.removeAttribute('role');
      panel.append(buildGrid(entries));
    }

    if (hasDays && undated.length) {
      extra.hidden = false;
      extra.replaceChildren(el('h3', { className: 'cal-month', text: 'Day to be confirmed' }), buildGrid(undated));
    }
  }).catch(function () {});
})();
