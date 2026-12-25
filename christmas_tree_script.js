(function () {
  var NS = "http://www.w3.org/2000/svg";
  var COLORS = ["#ff4d6d", "#ffd166", "#4cc9f0", "#8aff80", "#ff9e4a"];
  var halos = document.getElementById("halos");
  var bulbs = document.getElementById("bulbs");
  var N = 84, lights = [], pts = [];

  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // spiral of lights winding down the cone
  for (var i = 0; i < N; i++) {
    var t = i / (N - 1);
    var y = 118 + t * 340;
    var w = (y - 88) * 0.4;
    var x = 200 + w * Math.sin(t * Math.PI * 8.5);
    pts.push([x, y]);
    var c = COLORS[i % COLORS.length];
    var h = el("circle", { cx: x, cy: y, r: 9, fill: c, opacity: 0 });
    var b = el("circle", { cx: x, cy: y, r: 3.4, fill: c, stroke: "#fff", "stroke-opacity": .5, "stroke-width": .6 });
    halos.appendChild(h); bulbs.appendChild(b);
    lights.push({ h: h, b: b, seed: Math.random() * 6.28 });
  }
  // garland wire through the lights
  var d = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L");
  document.getElementById("garland").setAttribute("d", d);
  document.getElementById("garland").setAttribute("stroke", "#1a1a1a");
  document.getElementById("garland").setAttribute("stroke-width", "1");

  // glass ornaments
  var balls = document.getElementById("balls");
  [[150,225,8,"#ff4d6d"],[252,222,8,"#4cc9f0"],[200,262,9,"#ffd166"],[128,320,9,"#ffd166"],[274,318,9,"#ff4d6d"],
   [178,345,8,"#4cc9f0"],[228,352,8,"#ff9e4a"],[92,420,10,"#4cc9f0"],[310,420,10,"#ffd166"],[150,435,9,"#ff4d6d"],
   [250,438,9,"#8aff80"],[200,418,10,"#ff4d6d"],[178,160,7,"#ffd166"],[222,165,7,"#ff4d6d"]].forEach(function (o) {
    var g = el("g", {});
    g.appendChild(el("rect", { x: o[0]-1.5, y: o[1]-o[2]-3, width: 3, height: 3, fill: "#c9a227" }));
    g.appendChild(el("circle", { cx: o[0], cy: o[1], r: o[2], fill: o[3] }));
    g.appendChild(el("circle", { cx: o[0], cy: o[1], r: o[2], fill: "url(#ball)" }));
    balls.appendChild(g);
  });

  // light patterns: return brightness 0..1
  var mode = "twinkle";
  var patterns = {
    twinkle: function (i, t, L) { return 0.5 + 0.5 * Math.sin(t * 2.4 + L.seed * 3); },
    chase:   function (i, t) { var p = (i - t * 22) % 12; if (p < 0) p += 12; return p < 4 ? 1 - p / 4 : 0.12; },
    wave:    function (i, t) { return 0.5 + 0.5 * Math.sin(i * 0.28 - t * 3.2); },
    glow:    function (i, t) { return 0.75 + 0.25 * Math.sin(t * 1.4); }
  };
  document.querySelectorAll(".modes button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mode = btn.dataset.m;
      document.querySelectorAll(".modes button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === btn ? "true" : "false");
      });
    });
  });

   // music: local mp3, starts on click (browsers block autoplay with sound)
  var audio = new Audio("Wham! - Last Christmas (Lyrics).mp3");   // <-- your mp3 file name
  audio.loop = true;

  var musicBtn = document.getElementById("musicBtn");
  if (!musicBtn) {
    musicBtn = document.createElement("button");
    musicBtn.id = "musicBtn";
    musicBtn.type = "button";
    musicBtn.textContent = "♪ Play music";
    var wrap = document.createElement("div");
    wrap.className = "music";
    wrap.appendChild(musicBtn);
    document.body.appendChild(wrap);
  }

  function syncButton() {
    var on = !audio.paused;
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.textContent = on ? "♪ Pause music" : "♪ Play music";
  }
  audio.addEventListener("play", syncButton);
  audio.addEventListener("pause", syncButton);
  audio.addEventListener("error", function () {
    musicBtn.textContent = "⚠ mp3 not found";
    console.log("Could not load:", audio.src);
  });
  musicBtn.addEventListener("click", function () {
    if (audio.paused) {
      audio.play().catch(function (err) {
        musicBtn.textContent = "⚠ " + err.name;
        console.log("Audio error:", err);
      });
    } else {
      audio.pause();
    }
  });

  var star = document.getElementById("star");
  var starHalo = document.getElementById("starHalo");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function frame(ms) {
    var t = ms / 1000, f = patterns[mode];
    for (var i = 0; i < N; i++) {
      var L = lights[i], v = reduce ? 0.8 : f(i, t, L);
      L.h.setAttribute("opacity", (v * 0.85).toFixed(2));
      L.h.setAttribute("r", (6 + v * 6).toFixed(1));
      L.b.setAttribute("opacity", (0.3 + v * 0.7).toFixed(2));
    }
    var s = 1 + 0.06 * Math.sin(t * 2);
    star.setAttribute("transform", "translate(200 76) scale(" + s.toFixed(3) + ") rotate(" + (Math.sin(t * 0.8) * 4).toFixed(2) + ")");
    starHalo.setAttribute("opacity", (0.6 + 0.4 * Math.sin(t * 2)).toFixed(2));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // snow: three depth layers
  var cv = document.getElementById("snow"), ctx = cv.getContext("2d");
  var W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); window.addEventListener("resize", size);
  var flakes = [];
  for (var k = 0; k < 450; k++) {
    var z = Math.random();
    flakes.push({ x: Math.random() * W, y: Math.random() * H, z: z, r: 0.8 + z * 3, v: 0.4 + z * 1.6, ph: Math.random() * 6.28 });
  }
  function snow() {
    ctx.clearRect(0, 0, W, H);
    for (var j = 0; j < flakes.length; j++) {
      var f = flakes[j];
      f.ph += 0.01 + f.z * 0.01;
      f.y += reduce ? 0 : f.v;
      f.x += Math.sin(f.ph) * 0.5 * (0.5 + f.z) + Math.sin(Date.now() / 3500) * 0.7 * (0.3 + f.z);
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (f.x > W + 5) f.x = -5; if (f.x < -5) f.x = W + 5;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = "rgba(255,255,255," + (0.3 + f.z * 0.6).toFixed(2) + ")";
      ctx.fill();
    }
    requestAnimationFrame(snow);
  }
  snow();
})();
