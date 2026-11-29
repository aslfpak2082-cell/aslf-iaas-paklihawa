(function () {
  // gallery.html has its own menu (gallery.js)
  if (document.getElementById('menuToggle')) return;
  var header = document.querySelector('header');
  var nav = document.getElementById('navbar');
  if (!header || !nav) return;

  var btn = document.getElementById('menu-toggle');
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'menu-toggle';
    btn.className = 'menu-toggle';
    header.insertBefore(btn, nav);
  }
  btn.setAttribute('aria-label', 'Menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '\u2630';

  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('active');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '\u2715' : '\u2630';
  });

  // phone: tap on a dropdown title opens/closes its sub-menu
  document.querySelectorAll('.dropdown > a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (window.innerWidth <= 900) {
        e.preventDefault();
        a.parentElement.classList.toggle('open');
      }
    });
  });
})();
