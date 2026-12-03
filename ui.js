/* ==========================================================================
   ui.js - behaviour shared by all pages: mobile menu, header shadow,
   and footer text.
   ========================================================================== */
(function () {
  'use strict';

  var FioMUN = window.FioMUN;

  function initMenu() {
    var button = document.querySelector('.menu-button');
    var nav = document.getElementById('mainNav');
    if (!button || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    button.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); button.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1040) setOpen(false); });
  }

  function initHeader() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function update() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // Page scripts call this after they have rendered new content.
  FioMUN.refreshReveal = function () {}; // kept so page scripts can call it

  initMenu();
  initHeader();

  FioMUN.ready.then(function (data) {
    FioMUN.bindText(data);
  }).catch(function () { /* notice is shown by data.js */ });

})();
