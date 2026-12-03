// Admin paneli: silme onayı, görsel ön izleme, mobil menü, renk kutusu eşitleme
(function () {
  'use strict';
  // data-confirm="..." olan formlar gönderilmeden önce onay ister
  document.querySelectorAll('form[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!window.confirm(form.dataset.confirm)) e.preventDefault();
    });
  });

  // Dosya seçilince ön izleme göster
  document.querySelectorAll('input[type="file"][data-preview]').forEach(function (input) {
    input.addEventListener('change', function () {
      var target = document.getElementById(input.dataset.preview);
      if (target && input.files[0]) {
        target.src = URL.createObjectURL(input.files[0]);
        target.hidden = false;
      }
    });
  });

  // Renk seçici ile hex metin kutusunu eşitle
  document.querySelectorAll('[data-color-sync]').forEach(function (picker) {
    var text = document.getElementById(picker.dataset.colorSync);
    if (!text) return;
    picker.addEventListener('input', function () { text.value = picker.value.toUpperCase(); });
    text.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value; });
  });

  var toggle = document.querySelector('.admin-menu-toggle');
  var side = document.querySelector('.admin-side');
  if (toggle && side) toggle.addEventListener('click', function () { side.classList.toggle('is-open'); });
})();
