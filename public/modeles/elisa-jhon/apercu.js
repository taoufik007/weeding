// Remplit toute la largeur du cadre et recentre l'enveloppe
(function () {
  if (!/[?&]apercu\b/.test(location.search)) return;
  var root = document.documentElement, stage = document.getElementById('stage');
  root.classList.add('apercu');
  function fit() {
    var k = window.innerWidth / 390;
    stage.style.setProperty('--k', k);
    root.style.setProperty('--crop', Math.max(0, (844 - window.innerHeight / k) / 2) + 'px');
  }
  window.addEventListener('resize', fit);
  fit();
})();
