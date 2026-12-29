  window.CUES = [];
  T.total = D.total;
  window.TIMES = T;
  window.renderAt = function (t) { renderPosters(t); };
  window.READY = document.fonts.ready.then(() => true);
})();
