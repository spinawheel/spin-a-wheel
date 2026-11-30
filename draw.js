// The draw itself: no page code here, so it can be read and tested on its own.
(function (root) {
  "use strict";

  var TAU = Math.PI * 2;
  var POINTER = -Math.PI / 2; // the pointer sits at the top of the wheel
  var RANGE = 4294967296; // 2^32

  function random32() {
    var a = new Uint32Array(1);
    root.crypto.getRandomValues(a);
    return a[0];
  }

  // Whole number from 0 to n - 1, every value equally likely.
  // Values above the last full multiple of n are thrown away (no modulo bias).
  function randomIndex(n, source) {
    var next = source || random32;
    var limit = RANGE - (RANGE % n);
    var x = next();
    while (x >= limit) x = next();
    return x % n;
  }

  function mod(a) {
    return ((a % TAU) + TAU) % TAU;
  }

  // Rotation at which the wheel must stop so that `winner` is under the pointer.
  // `offset` (between 0 and 1) is the stopping place inside the slice.
  function stopRotation(current, winner, n, offset, turns) {
    var slice = TAU / n;
    var target = POINTER - (winner + offset) * slice;
    return current + turns * TAU + mod(target - current);
  }

  // Which slice is under the pointer at a given rotation.
  function indexAt(rotation, n) {
    return Math.floor(mod(POINTER - rotation) / (TAU / n)) % n;
  }

  var api = {
    random32: random32,
    randomIndex: randomIndex,
    stopRotation: stopRotation,
    indexAt: indexAt
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Draw = api;
})(typeof window !== "undefined" ? window : globalThis);
