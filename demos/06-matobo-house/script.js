// Matobo House — motion, availability handoff, nights, demo submit.

(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- motion -----------------------------------------------------------
  // GSAP is served from this folder, not a CDN, so the page still moves with no network.
  // If it is missing the .js flag comes off and the stylesheet's start state goes with
  // it: everything renders exactly as authored.
  //
  // A visitor who asked for reduced motion gets fades with no travel — the content still
  // settles in, but nothing slides, parallaxes, draws, or takes over the scroll. Append
  // ?motion=on to preview the full version on such a machine (Windows: Settings, then
  // Accessibility, then Visual effects, switches this system-wide).
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var calm = reduced && !/[?&]motion=on\b/.test(window.location.search);

  // Holds the smooth-scroll instance when one is running, so the rest of the page can ask
  // for a scroll without caring which mechanism is in charge.
  var lenis = null;

  if (!gsap || !ST) {
    root.classList.remove("js");
  } else {
    gsap.registerPlugin(ST);

    // Lenis takes over wheel and trackpad scrolling and eases the page toward its target
    // instead of letting it snap. Its loop runs on GSAP's ticker rather than its own, so
    // the smoothed scroll, the reveal triggers and the parallax all move on the same frame;
    // two independent loops would drift apart by a frame and the parallax would jitter.
    if (!calm && window.Lenis) {
      // The browser's own smooth scrolling would fight Lenis, so it is switched off here
      // and left in place for visitors who never get this far.
      root.style.scrollBehavior = "auto";

      lenis = new window.Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        // Lenis keeps its own copy of the reduced-motion preference and, when it is set,
        // flattens every scroll to an instant jump. This branch only runs after we have
        // already decided the visitor wants movement, so tell Lenis to stop re-deciding —
        // otherwise ?motion=on would appear to do nothing.
        respectReducedMotion: false
      });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // Duration and travel, shortened to nothing when the visitor asked for calm.
    var ms = function (v) { return calm ? v * 0.45 : v; };
    var px = function (v) { return calm ? 0 : v; };

    // Start states live in the stylesheet, so every tween below only has to move things
    // home: .from() would read the held value as its destination and animate nothing.
    gsap.set(".hero .eyebrow, .hero h1 .ln, .hero .lede, .hero .welcome, .hero .strip", { y: px(12) });
    gsap.set(".hero .rule", { scaleX: calm ? 1 : 0 });

    // The hero runs as one timeline in reading order, so the eye is led down the page
    // instead of everything arriving at once.
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(".hero .eyebrow", { y: 0, opacity: 1, duration: ms(.8) })
      .to(".hero h1 .ln", { y: 0, opacity: 1, duration: ms(1.15), stagger: px(.08) }, "-=.55")
      .to(".hero .rule", { scaleX: 1, opacity: 1, duration: ms(.9), ease: "power2.inOut" }, "-=.75")
      .to(".hero .lede", { y: 0, opacity: 1, duration: ms(.85) }, "-=.7")
      .to(".hero .welcome", { y: 0, opacity: 1, duration: ms(.8) }, "-=.65")
      .to(".hero .strip", { y: 0, opacity: 1, duration: ms(.9) }, "-=.6")
      .to(".hero .est", { opacity: .85, duration: ms(1.4) }, "-=.9");

    // Everything below the fold arrives on scroll, grouped, so three room cards read as
    // one gesture rather than three separate flickers.
    var inView = gsap.utils.toArray(".reveal").filter(function (el) {
      return !el.closest(".hero") && !el.classList.contains("arcade");
    });
    gsap.set(inView, { y: px(12) });
    ST.batch(inView, {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, duration: ms(.75), ease: "power2.out", stagger: px(.07), overwrite: true
        });
      }
    });

    // Numbers fill in the way a ledger does. The markup already holds the final value, so
    // a visitor who asked for calm simply reads it; nobody waits for a count to finish.
    if (!calm) {
      gsap.utils.toArray("[data-count]").forEach(function (el) {
        var to = parseFloat(el.getAttribute("data-count"));
        var places = parseInt(el.getAttribute("data-decimals"), 10) || 0;
        if (!(to > 0)) return;
        var proxy = { v: 0 };
        var write = function () { el.textContent = proxy.v.toFixed(places); };
        write();
        gsap.to(proxy, {
          v: to,
          duration: 1.7,
          ease: "power2.out",
          onUpdate: write,
          onComplete: write,
          scrollTrigger: { trigger: el, start: "top 92%", once: true }
        });
      });
    }

    if (calm) {
      gsap.to(".arcade", {
        opacity: 1, duration: .4,
        scrollTrigger: { trigger: ".arcade", start: "top 82%", once: true }
      });
    } else {
      // The arcade is drawn rather than faded: five strokes, in order, like a plan being
      // set down on the page.
      var arches = gsap.utils.toArray(".arcade svg path");
      arches.forEach(function (path) {
        var len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len + " " + len, strokeDashoffset: len });
      });
      gsap.timeline({ scrollTrigger: { trigger: ".arcade", start: "top 82%", once: true } })
        .to(".arcade", { opacity: 1, duration: .5 }, 0)
        .to(arches, { strokeDashoffset: 0, duration: 1.25, ease: "power2.inOut", stagger: .13 }, .1);

      // Depth, on wide screens only: the headline and the year marker move at slightly
      // different speeds from the page around them.
      gsap.matchMedia().add("(min-width: 901px)", function () {
        var hero = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero h1", { yPercent: -14, ease: "none", scrollTrigger: hero });
        gsap.to(".est", { yPercent: 24, ease: "none", scrollTrigger: hero });
      });

      // Anchors are handed to Lenis so a link eases into place the same way a wheel scroll
      // does. The skip link is left alone, because it has to jump.
      if (lenis) {
        document.querySelectorAll('a[href^="#"]').forEach(function (a) {
          if (a.classList.contains("skip")) return;
          a.addEventListener("click", function (event) {
            var id = a.getAttribute("href");
            var target = id && id.length > 1 ? document.querySelector(id) : null;
            if (!target) return;
            event.preventDefault();
            lenis.scrollTo(target, { duration: 1.1 });
            if (window.history && history.replaceState) history.replaceState(null, "", id);
          });
        });
      }
    }

    // ---- spotlight on the room cards ------------------------------------
    // After react-bits' SpotlightCard: the pointer drags a soft lamp across the cards. It
    // is pointing-device decoration only, so touch, keyboard and reduced motion never see
    // it, and nothing depends on it.
    var roomList = document.querySelector(".room-list");
    if (!calm && roomList && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var spots = [];
      roomList.querySelectorAll("li").forEach(function (li) {
        var spot = document.createElement("span");
        spot.className = "spot";
        spot.setAttribute("aria-hidden", "true");
        li.insertBefore(spot, li.firstChild);
        spots.push({ li: li, spot: spot, on: false });
      });
      roomList.addEventListener("pointermove", function (event) {
        spots.forEach(function (s) {
          var r = s.li.getBoundingClientRect();
          var x = event.clientX - r.left;
          var y = event.clientY - r.top;
          var inside = x > 0 && y > 0 && x < r.width && y < r.height;
          if (inside) {
            s.spot.style.background = "radial-gradient(260px circle at " + x + "px " + y +
              "px, rgba(194,135,78,.18), transparent 68%)";
            if (!s.on) { s.on = true; s.spot.style.opacity = "1"; }
          } else if (s.on) {
            s.on = false;
            s.spot.style.opacity = "0";
          }
        });
      });
      roomList.addEventListener("pointerleave", function () {
        spots.forEach(function (s) { s.on = false; s.spot.style.opacity = "0"; });
      });
    }

    // Web fonts change the height of every line of serif on the page, so the triggers are
    // measured again once they have landed.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ST.refresh(); });
    }
    window.addEventListener("load", function () { ST.refresh(); });
  }

  // ---- stipple field ----------------------------------------------------
  // Three.js is 600 KB, so it is fetched only when it will actually be seen: wide screen
  // and a visitor who wants movement. On a phone the download never happens. DOTS paints
  // on the GPU and stops rendering while the hero is off screen.
  var field = document.querySelector(".vanta-dots");

  function startField() {
    try {
      window.VANTA.DOTS({
        el: field,
        THREE: window.THREE,
        color: 0xB4743A,
        backgroundColor: 0xF2EDE4,
        size: 2.6,
        spacing: 20,
        showLines: false
      });
      field.classList.add("is-on");
    } catch (err) {
      field.style.display = "none";
    }
  }

  function loadScript(src, done) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = done;
    s.onerror = function () { field.style.display = "none"; };
    document.body.appendChild(s);
  }

  if (!calm && field && window.matchMedia("(min-width: 901px)").matches) {
    if (window.VANTA && window.VANTA.DOTS && window.THREE) {
      startField();
    } else if (window.THREE) {
      loadScript("vendor/vanta.dots.min.js", startField);
    } else {
      loadScript("vendor/three.r134.min.js", function () {
        loadScript("vendor/vanta.dots.min.js", startField);
      });
    }
  }

  // One way to move the page, whether Lenis, the browser's smooth scroll or a plain jump
  // is in charge. `centered` puts the element in the middle of the viewport instead of at
  // the top, which is what a short confirmation message wants.
  function scrollToEl(el, centered) {
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, {
        duration: 1.1,
        offset: centered ? -(window.innerHeight - el.offsetHeight) / 2 : 0
      });
      return;
    }
    el.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: centered ? "center" : "start"
    });
  }

  // ---- dates ------------------------------------------------------------
  var today = new Date();
  var iso = function (d) {
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  var tomorrow = new Date(today.getTime() + 86400000);

  ["in", "b-in"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.min = iso(today);
  });
  ["out", "b-out"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.min = iso(tomorrow);
  });

  function syncMin() {
    var a = document.getElementById("b-in");
    var b = document.getElementById("b-out");
    if (!a || !b) return;
    if (a.value) {
      var next = new Date(new Date(a.value).getTime() + 86400000);
      b.min = iso(next);
      if (b.value && b.value <= a.value) b.value = iso(next);
    }
  }
  var bin = document.getElementById("b-in");
  if (bin) bin.addEventListener("change", syncMin);

  // ---- availability strip hands the dates to the form -------------------
  var strip = document.getElementById("availability");
  if (strip) {
    strip.addEventListener("submit", function (event) {
      event.preventDefault();
      var from = document.getElementById("in").value;
      var to = document.getElementById("out").value;
      var pax = document.getElementById("pax").value;
      if (from) document.getElementById("b-in").value = from;
      if (to) document.getElementById("b-out").value = to;
      document.getElementById("b-pax").value = pax;
      syncMin();
      updateNights();
      scrollToEl(document.getElementById("booking"));
      var name = document.getElementById("b-name");
      if (name) window.setTimeout(function () { name.focus({ preventScroll: true }); }, reduced ? 0 : 600);
    });
  }

  // ---- nights + rate ----------------------------------------------------
  var nightsEl = document.getElementById("nights");
  var roomEl = document.getElementById("b-room");

  function updateNights() {
    if (!nightsEl) return;
    var a = document.getElementById("b-in").value;
    var b = document.getElementById("b-out").value;
    if (!a || !b) { nightsEl.textContent = ""; return; }
    var nights = Math.round((new Date(b) - new Date(a)) / 86400000);
    if (!(nights > 0)) { nightsEl.textContent = "Check-out must be after check-in."; return; }
    var rate = 0;
    if (roomEl) {
      var match = roomEl.value.match(/\$(\d+)/);
      rate = match ? parseInt(match[1], 10) : 0;
    }
    var total = rate * nights;
    nightsEl.textContent = nights + (nights === 1 ? " night" : " nights") +
      (total ? " · about $" + total + " before extras" : "");
  }

  ["b-in", "b-out"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", updateNights);
  });
  if (roomEl) roomEl.addEventListener("change", updateNights);

  // ---- demo submit ------------------------------------------------------
  var form = document.getElementById("enquiry");
  var status = document.getElementById("status");

  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var a = document.getElementById("b-in");
      var b = document.getElementById("b-out");
      var name = document.getElementById("b-name");
      var email = document.getElementById("b-email");

      if (!a.value || !b.value) {
        status.textContent = "Add both dates first.";
        status.classList.add("show");
        a.focus();
        return;
      }
      if (b.value <= a.value) {
        status.textContent = "Check-out has to be after check-in.";
        status.classList.add("show");
        b.focus();
        return;
      }
      if (!name.value.trim()) {
        status.textContent = "We need a name to reply to.";
        status.classList.add("show");
        name.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
        status.textContent = "That email address does not look right.";
        status.classList.add("show");
        email.focus();
        return;
      }

      status.textContent = "Noted. This is a demonstration, so nothing was sent and no dates are held.";
      status.classList.add("show");
      scrollToEl(status, true);
    });
  }

  updateNights();
})();
