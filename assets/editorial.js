/* Gallery-only presentation state. No tool logic is changed. */
(function () {
  'use strict';
  var bench = document.getElementById('playground');
  function update() {
    var frog = document.getElementById('frogHopper');
    if (frog && bench) {
      var b = bench.getBoundingClientRect();
      var hidden = b.top < window.innerHeight * .65 && b.bottom > window.innerHeight * .35;
      // Hide the moving mascot in the work area, unless it is focused or active.
      frog.classList.toggle('editorial-hidden', hidden && document.activeElement !== frog && !frog.classList.contains('is-playing'));
    }
  }
  var pending = false;
  function onScroll() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; update(); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  addEventListener('load', update, { once: true });
  update();
})();
