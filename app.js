(function () {
  "use strict";

  var MAX_ENTRIES = 200;
  var STORE = "simple-wheel-entries";
  var DEFAULTS = ["Ava", "Ben", "Chloe", "David", "Emma", "Finn", "Grace", "Hugo"];
  var COLORS = [
    ["#c62828", "#fff"], ["#f9a825", "#111"], ["#2e7d32", "#fff"], ["#1565c0", "#fff"],
    ["#6a1b9a", "#fff"], ["#00838f", "#fff"], ["#ef6c00", "#111"]
  ];

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $("wheel"), box = $("entries"), result = $("result"), historyList = $("history");
  var spinButton = $("spin"), removeButton = $("remove"), duration = $("duration");
  var ctx = canvas.getContext("2d");
  var embed = new URLSearchParams(location.search).has("embed");
  var rotation = 0, spinning = false, lastWinner = -1;

  if (embed) document.body.classList.add("embed");

  function entries() {
    return box.value.split("\n").map(function (s) { return s.trim(); })
      .filter(Boolean).slice(0, MAX_ENTRIES);
  }

  function fromLink() {
    var m = location.hash.match(/^#names=(.*)$/);
    if (!m) return null;
    try { return decodeURIComponent(m[1]).slice(0, 10000); } catch (e) { return null; }
  }

  function load() {
    var shared = fromLink();
    if (shared) return shared;
    if (!embed) {
      try {
        var saved = localStorage.getItem(STORE);
        if (saved !== null) return saved;
      } catch (e) { /* storage blocked: use the defaults */ }
    }
    return DEFAULTS.join("\n");
  }

  function save() {
    if (embed) return;
    try { localStorage.setItem(STORE, box.value); } catch (e) { /* ignore */ }
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  }

  function colorFor(i, n) {
    // keep the last slice different from the first one next to it
    if (i === n - 1 && n > 1 && i % COLORS.length === 0) return COLORS[3];
    return COLORS[i % COLORS.length];
  }

  function draw() {
    var list = entries(), n = list.length;
    var size = canvas.clientWidth || 400, ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var c = size / 2, r = c - 6;
    ctx.clearRect(0, 0, size, size);

    if (!n) {
      ctx.fillStyle = "#cfd4dc";
      ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.fill();
    }

    var slice = Math.PI * 2 / (n || 1);
    var font = Math.max(8, Math.min(size / 18, (r * slice) * 0.55));
    for (var i = 0; i < n; i++) {
      var start = rotation + i * slice, color = colorFor(i, n);
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, start, start + slice); ctx.closePath();
      ctx.fillStyle = color[0]; ctx.fill();

      ctx.save();
      ctx.translate(c, c); ctx.rotate(start + slice / 2);
      ctx.fillStyle = color[1];
      ctx.font = "600 " + font + "px system-ui, sans-serif";
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      var label = list[i], room = r * 0.7;
      if (ctx.measureText(label).width > room) {
        while (label.length > 1 && ctx.measureText(label + "…").width > room) label = label.slice(0, -1);
        label += "…";
      }
      ctx.fillText(label, r - 12, 0);
      ctx.restore();
    }

    ctx.beginPath(); ctx.arc(c, c, size * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
  }

  function setBusy(busy) {
    spinning = busy;
    spinButton.disabled = busy;
    box.readOnly = busy;
    removeButton.disabled = busy || lastWinner < 0;
  }

  function spin() {
    if (spinning) return;
    var list = entries(), n = list.length;
    if (n < 2) { result.textContent = "Add at least two entries."; return; }

    // The winner is drawn first, then the wheel animates to it.
    var winner = Draw.randomIndex(n);
    var offset = 0.05 + 0.9 * (Draw.random32() / 4294967296);
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ms = reduced ? 400 : Number(duration.value) * 1000;
    var from = rotation;
    var to = Draw.stopRotation(from, winner, n, offset, reduced ? 1 : Math.round(ms / 900) + 2);
    var began = null;

    lastWinner = -1;
    result.textContent = "Spinning…";
    setBusy(true);

    function frame(now) {
      if (began === null) began = now;
      var t = Math.min(1, (now - began) / ms);
      rotation = from + (to - from) * (1 - Math.pow(1 - t, 4));
      draw();
      if (t < 1) return requestAnimationFrame(frame);
      lastWinner = winner;
      result.textContent = "Winner: " + list[winner];
      var li = document.createElement("li");
      li.textContent = list[winner];
      historyList.appendChild(li);
      setBusy(false);
    }
    requestAnimationFrame(frame);
  }

  function flash(button, text) {
    var old = button.textContent;
    button.textContent = text;
    setTimeout(function () { button.textContent = old; }, 1500);
  }

  box.value = load();
  box.addEventListener("input", function () { lastWinner = -1; removeButton.disabled = true; save(); draw(); });
  spinButton.addEventListener("click", spin);
  canvas.addEventListener("click", spin);

  removeButton.addEventListener("click", function () {
    var list = entries();
    if (lastWinner < 0 || lastWinner >= list.length) return;
    list.splice(lastWinner, 1);
    box.value = list.join("\n");
    lastWinner = -1;
    removeButton.disabled = true;
    result.textContent = list.length + " entries left.";
    save(); draw();
  });

  $("share").addEventListener("click", function () {
    var button = this;
    var url = location.origin + location.pathname + "#names=" + encodeURIComponent(entries().join("\n"));
    var fail = function () { window.location.hash = url.split("#")[1]; flash(button, "Copy the address bar"); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(url).then(function () { flash(button, "Link copied"); }, fail);
  });

  $("fullscreen").addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if ($("stage").requestFullscreen) $("stage").requestFullscreen();
  });

  $("clear").addEventListener("click", function () { historyList.textContent = ""; });

  window.addEventListener("resize", draw);
  document.addEventListener("fullscreenchange", draw);
  draw();

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline mode unavailable */ });
  }
})();
