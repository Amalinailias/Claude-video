  // no sound effects in this design (her call on the casual + elegant versions: 'tak perlu ada bunyi'); the song only
  window.CUES = [];
  T.total = TOTAL;
  // song (music12.py, BPM=128 ANTHEM=1: the sporty anthem): muffled under the hook, DROP on the first HALF MARATHON, a crash into
  // each route, breakdown under 'But…' (the watch pauses), back in on MARATHONER
  const DROPT = R[0].hm;
  T.hk = +DROPT.toFixed(3); T.ex = [DROPT, LS('d1'), LS('o1'), LS('k1')].map(x => +(x - 0.05).toFixed(3));
  T.p1 = T.ex[0]; T.p2 = +(LS('o1') - 0.05).toFixed(3);
  T.end = +(LS('b0') - 0.05).toFixed(3); T.cta = +(MAR - 0.03).toFixed(3);
  window.TIMES = T;

  window.renderAt = function (t) {
    renderHook(t);
    renderBody(t);
  };
  window.READY = document.fonts.ready.then(() => true);
})();
