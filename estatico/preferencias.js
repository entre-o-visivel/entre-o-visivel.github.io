// Aplica os ajustes de tela antes de a página aparecer, para não piscar.
(function () {
  var r = document.documentElement;
  r.classList.add('tem-script');
  try {
    var p = JSON.parse(localStorage.getItem('evi:ajustes') || '{}');
    ['texto', 'cores', 'espaco', 'foco'].forEach(function (k) { if (p[k]) r.setAttribute('data-' + k, p[k]); });
  } catch (e) { /* sem armazenamento: usa o padrão */ }
})();
