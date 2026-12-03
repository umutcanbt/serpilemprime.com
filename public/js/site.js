// Genel site davranışları: mobil menü ve referans fotoğrafı büyütme
(function () {
  'use strict';
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var dialog = document.getElementById('lightbox');
  if (dialog && dialog.showModal) {
    var img = dialog.querySelector('img');
    var cap = dialog.querySelector('figcaption');
    document.querySelectorAll('[data-lightbox]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        img.src = a.getAttribute('href');
        img.alt = a.dataset.title || '';
        cap.textContent = a.dataset.title || '';
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', function () { dialog.close(); });
  }
})();
