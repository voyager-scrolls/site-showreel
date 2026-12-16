// 72 seconds — the Wow! signal.
// Everything here is progressive: with no JavaScript the page still reads, and with no
// GSAP it renders as plain documents. Nothing depends on anything below succeeding.

(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var calm = reduced && !/[?&]motion=on\b/.test(window.location.search);

  // The record itself: six samples, twelve seconds apart.
  var SIG = [6, 14, 26, 30, 19, 5];
  var MARK = ["6", "E", "Q", "U", "J", "5"];
  var PEAK = 30;
  var CHANNELS = 36;
  var PEAK_CHANNEL = 15;
  var STEP = 12;

  // ---- the printout -----------------------------------------------------
  // A waterfall is the honest shape for this: channel down the side, time across, and one
  // channel lighting up while everything around it stays at the noise floor.
  var fall = document.getElementById("waterfall");
  var shown = SIG.length;

  function fit(cv, ratio) {
    var cssW = cv.parentElement ? cv.parentElement.clientWidth : cv.clientWidth;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!cssW) return null;
    var cssH = Math.round(cssW / ratio);
    cv.style.width = "100%";
    cv.style.height = cssH + "px";
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    var g = cv.getContext("2d");
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g: g, w: cssW, h: cssH };
  }

  function drawFall() {
    if (!fall) return;
    var m = fit(fall, 2.15);
    if (!m) return;
    var g = m.g, w = m.w, h = m.h;

    var padL = 46, padT = 24, padR = 6, padB = 8;
    var colW = (w - padL - padR) / SIG.length;
    var rowH = (h - padT - padB) / CHANNELS;

    g.clearRect(0, 0, w, h);

    // the frame of the chart
    g.strokeStyle = "rgba(237,234,226,.10)";
    g.lineWidth = 1;
    for (var r = 0; r <= CHANNELS; r += 1) {
      var y = Math.round(padT + r * rowH) + .5;
      g.beginPath(); g.moveTo(padL, y); g.lineTo(w - padR, y); g.stroke();
    }
    for (var c = 0; c <= SIG.length; c += 1) {
      var x = Math.round(padL + c * colW) + .5;
      g.beginPath(); g.moveTo(x, padT); g.lineTo(x, h - padB); g.stroke();
    }

    // time, across the top
    g.fillStyle = "rgba(237,234,226,.42)";
    g.font = "500 10px 'IBM Plex Mono', ui-monospace, monospace";
    g.textBaseline = "alphabetic";
    for (var t = 0; t < SIG.length; t += 1) {
      g.fillText(String(t * STEP).padStart(2, "0"), padL + t * colW + 4, padT - 9);
    }
    g.fillText("S", w - padR - 6, padT - 9);

    // the cells
    for (var s = 0; s < shown && s < SIG.length; s += 1) {
      var amp = SIG[s] / PEAK;
      for (var row = 0; row < CHANNELS; row += 1) {
        var d = row - PEAK_CHANNEL;
        var skirt = Math.exp(-(d * d) / 2.6);
        var a = amp * skirt;
        if (a < 0.02) continue;
        g.fillStyle = "rgba(123,227,159," + Math.min(.92, a * .95).toFixed(3) + ")";
        g.fillRect(
          padL + s * colW + 1,
          padT + row * rowH + 1,
          Math.max(1, colW - 2),
          Math.max(1, rowH - 2)
        );
      }

      // the letter for this sample, printed inside the lit cell
      var litTop = padT + (PEAK_CHANNEL - 1) * rowH;
      g.fillStyle = amp > .55 ? "#08090a" : "rgba(8,9,10,.75)";
      g.font = "600 " + Math.round(Math.min(colW * .62, rowH * 2.6)) + "px 'IBM Plex Mono', ui-monospace, monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(MARK[s], padL + s * colW + colW / 2, litTop + rowH);
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
    }

    // channel scale, left
    g.fillStyle = "rgba(237,234,226,.38)";
    g.font = "500 10px 'IBM Plex Mono', ui-monospace, monospace";
    for (var k = 0; k < CHANNELS; k += 6) {
      g.fillText(String(CHANNELS - k).padStart(2, "0"), 8, padT + k * rowH + 10);
    }
    g.fillStyle = "#7be39f";
    g.fillText("02", 8, padT + (PEAK_CHANNEL + 1) * rowH + 6);
    g.fillStyle = "rgba(237,234,226,.38)";
    g.fillText("ch", 8, padT - 9);
  }

  function setReadout(i) {
    var sec = document.getElementById("r-sec");
    var sig = document.getElementById("r-sig");
    var ch = document.getElementById("r-ch");
    if (!sec || !sig || !ch) return;
    var a = Math.max(0, Math.min(i, SIG.length - 1));
    sec.textContent = (a * STEP) + "–" + ((a + 1) * STEP) + " s";
    sig.textContent = SIG[a] + " σ";
    ch.textContent = "Channel 02";
  }

  drawFall();
  setReadout(calm ? 3 : shown - 1);

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(drawFall, 160);
  });

  // ---- the trace and the sound -----------------------------------------
  var trace = document.getElementById("trace");
  var playBtn = document.getElementById("play");
  var playLabel = playBtn ? playBtn.querySelector(".play-label") : null;
  var SECONDS = 10.2;            // six samples, 1.7 s apart
  var span = SECONDS / SIG.length;
  var audio = null;
  var voice = null;
  var playing = false;
  var t0 = 0;
  var frame = null;

  function drawTrace(progress) {
    if (!trace) return;
    var m = fit(trace, 6.4);
    if (!m) return;
    var g = m.g, w = m.w, h = m.h;
    var padX = 2, padY = 8;

    g.clearRect(0, 0, w, h);

    var pts = SIG.map(function (v, i) {
      return {
        x: padX + (i + .5) * ((w - padX * 2) / SIG.length),
        y: h - padY - (v / PEAK) * (h - padY * 2)
      };
    });

    // baseline
    g.strokeStyle = "rgba(237,234,226,.12)";
    g.beginPath();
    g.moveTo(padX, h - padY + .5);
    g.lineTo(w - padX, h - padY + .5);
    g.stroke();

    // the envelope, as an area
    g.beginPath();
    g.moveTo(pts[0].x, h - padY);
    pts.forEach(function (p) { g.lineTo(p.x, p.y); });
    g.lineTo(pts[pts.length - 1].x, h - padY);
    g.closePath();
    g.fillStyle = "rgba(123,227,159,.10)";
    g.fill();

    g.beginPath();
    pts.forEach(function (p, i) { i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); });
    g.strokeStyle = "rgba(123,227,159,.55)";
    g.lineWidth = 1.5;
    g.stroke();

    // what has been played, brighter
    if (progress > 0) {
      var upto = progress * (w - padX * 2) + padX;
      g.save();
      g.beginPath(); g.rect(padX, 0, upto - padX, h); g.clip();
      g.beginPath();
      pts.forEach(function (p, i) { i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); });
      g.strokeStyle = "#7be39f";
      g.lineWidth = 2;
      g.stroke();
      g.restore();

      g.fillStyle = "#7be39f";
      g.beginPath(); g.arc(Math.min(upto, w - padX), h / 2, 2.5, 0, Math.PI * 2); g.fill();
    }
  }

  function stopVoice() {
    if (!voice) return;
    var v = voice;
    voice = null;
    try {
      v.gain.gain.cancelScheduledValues(audio.currentTime);
      v.gain.gain.setTargetAtTime(0, audio.currentTime, .04);
      v.osc.forEach(function (o) { o.stop(audio.currentTime + .25); });
      v.noise.stop(audio.currentTime + .25);
    } catch (err) { /* already stopped */ }
  }

  function endPlayback() {
    playing = false;
    if (frame) { window.cancelAnimationFrame(frame); frame = null; }
    if (playBtn) playBtn.setAttribute("aria-pressed", "false");
    if (playLabel) playLabel.textContent = "Play the signal";
    drawTrace(0);
  }

  function tick() {
    if (!playing) return;
    var p = Math.min(1, (audio.currentTime - t0) / SECONDS);
    drawTrace(p);
    if (p >= 1) { stopVoice(); endPlayback(); return; }
    frame = window.requestAnimationFrame(tick);
  }

  function startVoice() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audio) audio = new AC();

    var t = audio.currentTime + .05;
    t0 = t;

    var gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);

    // Two carriers a hair apart, so the tone beats the way a real carrier drifts.
    var osc = [audio.createOscillator(), audio.createOscillator()];
    osc[0].type = "sine"; osc[0].frequency.value = 528;
    osc[1].type = "sine"; osc[1].frequency.value = 528 * 1.004;
    osc[1].detune.value = 6;

    // A band of noise under it, filtered so it reads as receiver hiss, not static.
    var len = Math.floor(audio.sampleRate * 2);
    var buffer = audio.createBuffer(1, len, audio.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * .5;
    var noise = audio.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    var band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1180;
    band.Q.value = .7;
    var noiseGain = audio.createGain();
    noiseGain.gain.value = .22;

    osc.forEach(function (o) { o.connect(gain); });
    noise.connect(band); band.connect(noiseGain); noiseGain.connect(gain);

    // The envelope is the signal itself: six steps, no smoothing beyond the ramps.
    gain.gain.setValueAtTime(0, t);
    for (var s = 0; s < SIG.length; s += 1) {
      var level = .06 + .5 * (SIG[s] / PEAK);
      gain.gain.setValueAtTime(s === 0 ? 0 : .06 + .5 * (SIG[s - 1] / PEAK), t + s * span);
      gain.gain.linearRampToValueAtTime(level, t + s * span + span * .28);
      gain.gain.linearRampToValueAtTime(.06 + .5 * (SIG[s] / PEAK) * .82, t + (s + 1) * span - .04);
    }
    gain.gain.linearRampToValueAtTime(0, t + SECONDS);

    osc.forEach(function (o) { o.start(t); });
    noise.start(t);
    osc.forEach(function (o) { o.stop(t + SECONDS + .1); });
    noise.stop(t + SECONDS + .1);

    voice = { gain: gain, osc: osc, noise: noise };
    return true;
  }

  if (playBtn && trace) {
    drawTrace(0);
    playBtn.addEventListener("click", function () {
      if (playing) { stopVoice(); endPlayback(); return; }
      if (audio && audio.state === "suspended") audio.resume();
      if (!startVoice()) {
        if (playLabel) playLabel.textContent = "Audio unavailable";
        return;
      }
      playing = true;
      playBtn.setAttribute("aria-pressed", "true");
      if (playLabel) playLabel.textContent = "Stop";
      frame = window.requestAnimationFrame(tick);
    });
  }

  // ---- motion -----------------------------------------------------------
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var lenis = null;

  if (!gsap || !ST) {
    root.classList.remove("js");
  } else {
    gsap.registerPlugin(ST);

    var ms = function (v) { return calm ? v * .4 : v; };
    var px = function (v) { return calm ? 0 : v; };

    if (!calm && window.Lenis) {
      root.style.scrollBehavior = "auto";
      lenis = new window.Lenis({
        duration: 1.1,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        // Lenis holds its own reduced-motion copy and would flatten every scroll to a
        // jump; this branch only runs once movement has been decided on.
        respectReducedMotion: false
      });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
      // A handle for later scripts, the console, and tooling: Lenis owns the scroll
      // position, so a plain window.scrollTo is undone on the next frame.
      window.lenis = lenis;
    }

    // Start states are set here rather than in CSS, so the tween below is always a move
    // home and never a move from the value it is already at.
    var heroBits = ".hero .eyebrow, .hero .ln, .hero .lede, .hero .stamp > div, .mark";
    gsap.set(heroBits, { opacity: 0, y: px(14) });

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(".mark", { opacity: 1, y: 0, duration: ms(.6) }, 0)
      .to(".hero .eyebrow", { opacity: 1, y: 0, duration: ms(.7) }, .15)
      .to(".hero .ln", { opacity: 1, y: 0, duration: ms(1.05), stagger: px(.09) }, "-=.5")
      .to(".hero .lede", { opacity: 1, y: 0, duration: ms(.8) }, "-=.7")
      .to(".hero .stamp > div", { opacity: 1, y: 0, duration: ms(.7), stagger: px(.05) }, "-=.65");

    var rest = gsap.utils.toArray(".reveal").filter(function (el) {
      return !el.closest(".hero");
    });
    gsap.set(rest, { y: px(16) });
    ST.batch(rest, {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, duration: ms(.7), ease: "power2.out",
          stagger: px(.06), overwrite: true
        });
      }
    });

    // Scrolling the printout fills it in sample by sample, and the readout names whatever
    // is currently known — the chart is the scrollbar.
    if (fall && !calm) {
      shown = 1;
      drawFall();
      setReadout(0);
      ST.create({
        trigger: ".figure",
        start: "top 72%",
        end: "bottom 45%",
        scrub: true,
        onUpdate: function (self) {
          var next = Math.max(1, Math.min(SIG.length, Math.ceil(self.progress * SIG.length)));
          if (next === shown) return;
          shown = next;
          drawFall();
          setReadout(next - 1);
        }
      });

      gsap.matchMedia().add("(min-width: 981px)", function () {
        var fig = { trigger: ".figure", start: "top bottom", end: "bottom top", scrub: true };
        gsap.to(".figure", { yPercent: -3, ease: "none", scrollTrigger: fig });
      });
    }

    // Numbers arrive the way a counter does, and stop where the markup already says.
    if (!calm) {
      gsap.utils.toArray("[data-count]").forEach(function (el) {
        var to = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        var places = parseInt(el.getAttribute("data-decimals"), 10) || 0;
        if (!(to > 0)) return;
        var proxy = { v: 0 };
        var write = function () {
          el.textContent = proxy.v.toFixed(places) + suffix;
        };
        write();
        gsap.to(proxy, {
          v: to, duration: 1.6, ease: "power2.out",
          onUpdate: write, onComplete: write,
          scrollTrigger: { trigger: el, start: "top 92%", once: true }
        });
      });
    }

    if (lenis) {
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        if (a.classList.contains("skip")) return;
        a.addEventListener("click", function (event) {
          var id = a.getAttribute("href");
          var target = id && id.length > 1 ? document.querySelector(id) : null;
          if (!target) return;
          event.preventDefault();
          lenis.scrollTo(target, { duration: 1.05 });
          if (window.history && history.replaceState) history.replaceState(null, "", id);
        });
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ST.refresh(); drawFall(); drawTrace(0); });
    }
    window.addEventListener("load", function () { ST.refresh(); drawFall(); });
  }
})();
