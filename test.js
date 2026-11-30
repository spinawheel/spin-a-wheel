// Run with: node test.js  (Node 19 or newer)
var assert = require("assert");
var Draw = require("./draw.js");

// 1. The wheel always stops on the slice that was drawn.
[2, 3, 7, 12, 50, 200].forEach(function (n) {
  var rotation = 0;
  for (var i = 0; i < 5000; i++) {
    var winner = Draw.randomIndex(n);
    var offset = 0.05 + 0.9 * (Draw.random32() / 4294967296);
    rotation = Draw.stopRotation(rotation % (Math.PI * 2), winner, n, offset, 5);
    assert.strictEqual(Draw.indexAt(rotation, n), winner);
  }
});

// 2. Values that would favour low numbers are rejected.
var queue = [4294967295, 5];
assert.strictEqual(Draw.randomIndex(10, function () { return queue.shift(); }), 5);

// 3. Frequencies stay close to an equal share.
var n = 12, draws = 600000, counts = new Array(n).fill(0);
for (var d = 0; d < draws; d++) counts[Draw.randomIndex(n)]++;
var shares = counts.map(function (c) { return c / (draws / n); });
console.log("share of each slice (1 = equal):", shares.map(function (s) { return s.toFixed(3); }).join(" "));
shares.forEach(function (s) { assert(Math.abs(s - 1) < 0.03); });

console.log("All tests passed.");
