/* ==========================================================================
   Cartel Constructions — v4 "Plot Twist"
   Vanilla JS + GSAP / ScrollTrigger / Lenis (all self-hosted)
   --------------------------------------------------------------------------
   BEFORE LAUNCH: set the real WhatsApp number, phone, email and social URLs
   in CONFIG below, then switch demoMode to false.
   ========================================================================== */

document.documentElement.classList.add("js");

(() => {
  "use strict";

  const CONFIG = {
    whatsapp: "263780000000", // digits only, country code first — e.g. 263771234567
    phone: "+263 78 000 0000",
    email: "hello@cartelconstructions.co.zw",
    demoMode: true,

    social: {
      facebook: "https://www.facebook.com/your-page",
      instagram: "https://www.instagram.com/your-handle",
      tiktok: "https://www.tiktok.com/@your-handle",
    },

    // Email collection: paste a MailerLite / Brevo / Formspree / Web3Forms endpoint here.
    // Leave blank to keep the built-in demo sign-up behaviour.
    newsletterEndpoint: "",
    newsletterAccessKey: "",
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  // Reduced-motion is respected by default. Add ?motion=1 to preview full motion
  // on a machine whose OS asks for reduced motion (demo / review only).
  const forceMotion = new URLSearchParams(window.location.search).get("motion") === "1";
  const reduceMotion = !forceMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  const DEMO_WA_MSG = "Demo build: add the real WhatsApp number in script.js to open WhatsApp.";
  const state = { lenis: null, toastTimer: null, twistIntro: null, menuOpen: false };

  /* ---------- Tiny helpers ---------- */
  const digits = (str) => String(str || "").replace(/\D/g, "");

  function waLink(message) {
    return `https://wa.me/${digits(CONFIG.whatsapp)}?text=${encodeURIComponent(message)}`;
  }

  function showToast(message, duration = 3800) {
    const toast = $("[data-toast]");
    if (!toast) return;
    window.clearTimeout(state.toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), duration);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fall through */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.left = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  /* ---------- Contact + social links ---------- */
  function initContactLinks() {
    const telHref = `tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`;
    const mailHref = `mailto:${CONFIG.email}`;

    $$("[data-phone]").forEach((el) => { el.setAttribute("href", telHref); });
    $$("[data-email]").forEach((el) => { el.setAttribute("href", mailHref); });

    $$("[data-wa]").forEach((el) => {
      const msg = el.dataset.waMessage || "Hi Cartel Constructions, I'd like to ask about a job.";
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
      if (CONFIG.demoMode) {
        el.setAttribute("href", "#");
        el.addEventListener("click", (e) => {
          e.preventDefault();
          showToast(DEMO_WA_MSG);
        });
      } else {
        el.setAttribute("href", waLink(msg));
      }
    });

    $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  }

  function initSocialLinks() {
    const labels = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };
    $$("[data-social]").forEach((el) => {
      const key = el.dataset.social;
      const url = CONFIG.social && CONFIG.social[key];
      const isPlaceholder = !url || /your-(page|handle)/i.test(url);
      if (CONFIG.demoMode || isPlaceholder) {
        el.setAttribute("href", "#");
        el.addEventListener("click", (e) => {
          e.preventDefault();
          showToast(`Demo link: add the real ${labels[key] || key} page URL in script.js.`);
        });
      } else {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
      }
    });
  }

  function initHeaderOnScroll() {
    const topbar = $("#topbar");
    if (!topbar) return;
    const sync = () => topbar.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  /* ---------- Smooth scroll (Lenis) ---------- */
  function initSmoothScroll() {
    if (reduceMotion || !hasLenis) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    state.lenis = lenis;

    if (hasScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }

    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = hash === "#top" ? document.body : document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (hash === "#top") {
        lenis.scrollTo(0, { duration: 1.1 });
        history.replaceState(null, "", location.pathname + location.search);
      } else {
        const topbarH = $(".topbar")?.offsetHeight || 76;
        lenis.scrollTo(target, { offset: -(topbarH + 12), duration: 1.15 });
        history.replaceState(null, "", hash);
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    const toggle = $("[data-menu-toggle]");
    const menu = $("[data-menu]");
    if (!toggle || !menu) return;

    const focusables = () => [toggle, ...$$("a, button", menu)];

    function setMenu(open, returnFocus = true) {
      state.menuOpen = open;
      // Close the quote drawer trigger side-effects if menu opens? (not needed)
      document.documentElement.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      if (state.lenis) { if (open) state.lenis.stop(); else state.lenis.start(); }
      if (open) {
        const first = $("a", menu);
        // wait a frame so the menu is painted visible before moving focus into it
        if (first) window.setTimeout(() => { if (state.menuOpen) first.focus({ preventScroll: true }); }, 60);
      } else if (returnFocus) {
        toggle.focus({ preventScroll: true });
      }
    }

    toggle.addEventListener("click", () => setMenu(!state.menuOpen));

    menu.addEventListener("click", (e) => {
      const link = e.target.closest("a[href^='#'], [data-open-quote]");
      if (link) setMenu(false, false);
    });

    document.addEventListener("keydown", (e) => {
      if (!state.menuOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setMenu(false, true);
        return;
      }
      if (e.key === "Tab") {
        const items = focusables().filter((el) => el.offsetParent !== null || el === toggle);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => {
      if (e.matches && state.menuOpen) setMenu(false, false);
    });

    setMenu(false, false);
  }

  /* ---------- Before / after slider ---------- */
  function initTwist() {
    const root = $("[data-twist]");
    if (!root) return null;
    const frame = $("[data-twist-frame]", root);
    const handle = $("[data-twist-handle]", root);
    if (!frame || !handle) return null;

    let pos = 56;
    let dragging = false;

    const clamp = (v) => Math.max(0, Math.min(100, v));

    function setPos(value) {
      pos = clamp(value);
      root.style.setProperty("--pos", `${pos.toFixed(2)}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(pos)));
      handle.setAttribute("aria-valuetext", `${Math.round(pos)}% before, ${100 - Math.round(pos)}% after`);
    }

    function fromEvent(e) {
      const rect = frame.getBoundingClientRect();
      if (!rect.width) return;
      setPos(((e.clientX - rect.left) / rect.width) * 100);
    }

    function stopIntro() {
      if (state.twistIntro) { state.twistIntro.kill(); state.twistIntro = null; }
    }

    function onMove(e) { if (dragging) fromEvent(e); }
    function onUp() {
      if (!dragging) return;
      dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    }

    frame.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      stopIntro();
      dragging = true;
      fromEvent(e);
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      e.preventDefault();
    });

    handle.addEventListener("keydown", (e) => {
      let next = null;
      const step = e.shiftKey ? 10 : 4;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = pos - step;
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = pos + step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 100;
      if (next === null) return;
      e.preventDefault();
      stopIntro();
      setPos(next);
    });

    setPos(56);
    return { setPos, getPos: () => pos, stopIntro };
  }

  /* ---------- Services accordion ---------- */
  function initServices() {
    const items = $$("[data-service-item]");
    if (!items.length) return;

    function setOpen(item, open) {
      const head = $(".service__head", item);
      const body = $(".service__body", item);
      item.classList.toggle("is-open", open);
      if (head) head.setAttribute("aria-expanded", String(open));
      if (body) body.inert = !open;
    }

    items.forEach((item) => {
      const head = $(".service__head", item);
      const body = $(".service__body", item);
      if (!head || !body) return;
      const open = item.classList.contains("is-open");
      setOpen(item, open);

      head.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        items.forEach((other) => setOpen(other, other === item ? willOpen : false));
        hideServicePreview();
        if (hasScrollTrigger && !reduceMotion) {
          window.setTimeout(() => ScrollTrigger.refresh(), 620);
        }
      });
    });
  }

  /* ---------- Service hover preview ---------- */
  let previewVisible = false;

  function hideServicePreview() {
    const preview = $("[data-service-preview]");
    if (!preview) return;
    preview.classList.remove("is-visible");
    previewVisible = false;
  }

  function initServicePreview() {
    const preview = $("[data-service-preview]");
    const list = $("[data-services-list]");
    if (!preview || !list || reduceMotion || !finePointer || !hasGSAP) return;

    const img = $("[data-preview-img]", preview);
    const label = $("[data-preview-label]", preview);
    const quickX = gsap.quickTo(preview, "x", { duration: 0.45, ease: "power3" });
    const quickY = gsap.quickTo(preview, "y", { duration: 0.45, ease: "power3" });
    let currentSrc = "";

    gsap.set(preview, { x: -999, y: -999 });

    function showFor(item, clientX, clientY) {
      const src = item.dataset.preview;
      const text = item.dataset.label || "";
      if (src && src !== currentSrc) { img.src = src; currentSrc = src; }
      if (label) label.textContent = text;
      if (!previewVisible) { preview.classList.add("is-visible"); previewVisible = true; }
      moveTo(clientX, clientY);
    }

    function moveTo(clientX, clientY) {
      const w = preview.offsetWidth || 300;
      const h = preview.offsetHeight || 280;
      let x = clientX + 30;
      let y = clientY - h * 0.55;
      if (x + w > window.innerWidth - 14) x = clientX - w - 30;
      x = Math.max(12, x);
      y = Math.max(12, Math.min(window.innerHeight - h - 14, y));
      quickX(x);
      quickY(y);
    }

    $$("[data-service-item]", list).forEach((item) => {
      const head = $(".service__head", item);
      if (!head) return;

      head.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        if (window.innerWidth < 1024) return;
        showFor(item, e.clientX, e.clientY);
      });
      head.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch" || !previewVisible || window.innerWidth < 1024) return;
        moveTo(e.clientX, e.clientY);
      });
      head.addEventListener("pointerleave", hideServicePreview);
      head.addEventListener("click", hideServicePreview);

      // keyboard users get a preview too, pinned near the row
      head.addEventListener("focus", () => {
        if (window.innerWidth < 1024) return;
        const rect = head.getBoundingClientRect();
        showFor(item, rect.left + rect.width * 0.58, rect.top + rect.height + 120);
        if (hasGSAP) {
          const w = preview.offsetWidth || 300;
          const h = preview.offsetHeight || 280;
          const x = Math.max(12, Math.min(window.innerWidth - w - 14, rect.right - w - 20));
          const y = Math.max(12, Math.min(window.innerHeight - h - 14, rect.top - h * 0.55));
          quickX(x); quickY(y);
        }
      });
      head.addEventListener("blur", hideServicePreview);
    });

    window.addEventListener("scroll", () => { if (previewVisible) hideServicePreview(); }, { passive: true });
  }

  /* ---------- Work: direct horizontal rail, drag, wheel and arrows ---------- */
  function initWork() {
    const viewport = $("[data-work-viewport]");
    const track = $("[data-work-track]");
    const progress = $("[data-work-progress]");
    const counter = $("[data-work-counter]");
    const prev = $("[data-work-prev]");
    const next = $("[data-work-next]");
    if (!viewport || !track) return;

    const projects = $$(".project", track);
    const pad = (n) => String(n).padStart(2, "0");
    if (!projects.length) return;

    const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);

    function setCounter(index) {
      if (!counter) return;
      const safe = Math.max(0, Math.min(projects.length - 1, index));
      counter.textContent = `${pad(safe + 1)} / ${pad(projects.length)}`;
    }

    function currentIndex() {
      const max = maxScroll();
      if (max <= 0) return 0;
      if (viewport.scrollLeft >= max - 4) return projects.length - 1;
      const anchor = viewport.scrollLeft + 12;
      let index = 0;
      projects.forEach((project, i) => {
        const left = project.getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft;
        if (left <= anchor) index = i;
      });
      return index;
    }

    function sync() {
      const max = maxScroll();
      const ratio = max > 0 ? Math.max(0, Math.min(1, viewport.scrollLeft / max)) : 0;
      if (progress) progress.style.transform = `scaleX(${ratio})`;
      setCounter(currentIndex());
      if (prev) prev.disabled = viewport.scrollLeft <= 2;
      if (next) next.disabled = max <= 2 || viewport.scrollLeft >= max - 2;
    }

    function scrollToProject(index) {
      const project = projects[Math.max(0, Math.min(projects.length - 1, index))];
      if (!project) return;
      const padding = parseFloat(getComputedStyle(viewport).scrollPaddingLeft) || 0;
      const left = project.getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft - padding;
      viewport.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? "auto" : "smooth" });
    }

    viewport.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("load", sync);
    sync();

    if (prev) prev.addEventListener("click", () => scrollToProject(currentIndex() - 1));
    if (next) next.addEventListener("click", () => scrollToProject(currentIndex() + 1));

    /* vertical wheel moves the rail, but only while it can still move */
    viewport.addEventListener("wheel", (event) => {
      if (!finePointer || event.ctrlKey) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const max = maxScroll();
      if (max <= 2) return;
      const atStart = viewport.scrollLeft <= 2;
      const atEnd = viewport.scrollLeft >= max - 2;
      if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) return;
      event.preventDefault();
      viewport.scrollLeft += event.deltaY;
    }, { passive: false });

    /* pointer drag on mouse/pen; touch keeps native scrolling */
    let drag = null;
    let suppressClick = false;
    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      if (maxScroll() <= 2) return;
      drag = { startX: event.clientX, startLeft: viewport.scrollLeft, moved: false };
      viewport.classList.add("is-dragging");
    });
    window.addEventListener("pointermove", (event) => {
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      if (Math.abs(dx) > 5) drag.moved = true;
      if (drag.moved) event.preventDefault();
      viewport.scrollLeft = drag.startLeft - dx;
    });
    const stopDrag = () => {
      if (drag && drag.moved) {
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 80);
      }
      drag = null;
      viewport.classList.remove("is-dragging");
    };
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
    viewport.addEventListener("click", (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);

    viewport.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToProject(currentIndex() - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToProject(currentIndex() + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        scrollToProject(0);
      } else if (event.key === "End") {
        event.preventDefault();
        scrollToProject(projects.length - 1);
      }
    });
  }

  /* ---------- FAQ: one open at a time ---------- */
  function initFaq() {
    const all = $$(".faq");
    all.forEach((d) => {
      d.addEventListener("toggle", () => {
        if (!d.open) return;
        all.forEach((other) => { if (other !== d && other.open) other.open = false; });
      });
    });
  }

  /* ---------- Quote drawer ---------- */
  function initQuoteDrawer() {
    const dialog = $("#quote-drawer");
    if (!dialog) return;

    const panel = $(".drawer__panel", dialog);
    const form = $("[data-quote-form]", dialog);
    const result = $("[data-quote-result]", dialog);
    const closeBtn = $("[data-close-quote]", dialog);
    const submitBtn = $('button[type="submit"]', form);
    const waBtn = $("[data-result-wa]", dialog);
    const copyBtn = $("[data-copy-result]", dialog);
    const editBtn = $("[data-edit-quote]", dialog);
    const resultTitle = $("[data-result-title]", dialog);
    const resultText = $("[data-result-text]", dialog);
    const resultNote = $("[data-result-note]", dialog);

    let lastTrigger = null;
    let lastMessage = "";

    const serviceInputs = $$('input[name="services"]', form);

    function setError(name, message) {
      const field = form.elements[name];
      const errorEl = $(`[data-error-for="${name}"]`, form);
      if (message) {
        if (field && field.setAttribute) field.setAttribute("aria-invalid", "true");
        if (errorEl) { errorEl.textContent = message; errorEl.hidden = false; }
      } else {
        if (field && field.removeAttribute) field.removeAttribute("aria-invalid");
        if (errorEl) { errorEl.hidden = true; errorEl.textContent = ""; }
      }
    }

    function clearErrors() {
      $$("[data-error-for]", form).forEach((el) => { el.hidden = true; el.textContent = ""; });
      $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
    }

    function resetForm() {
      form.reset();
      clearErrors();
      form.hidden = false;
      result.hidden = true;
      lastMessage = "";
    }

    function openDrawer(trigger, services) {
      lastTrigger = trigger || null;
      resetForm();
      (services || []).forEach((name) => {
        const input = serviceInputs.find((i) => i.value === name);
        if (input) input.checked = true;
      });

      if (typeof dialog.showModal === "function") {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
      document.documentElement.classList.add("drawer-open");
      if (state.lenis) state.lenis.stop();

      if (panel) panel.scrollTop = 0;
      const firstChecked = serviceInputs.find((i) => i.checked);
      window.setTimeout(() => (firstChecked || form.elements.name).focus({ preventScroll: true }), 60);
    }

    function closeDrawer() {
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      else dialog.removeAttribute("open");
      document.documentElement.classList.remove("drawer-open");
    }

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("drawer-open");
      if (state.lenis) state.lenis.start();
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });

    closeBtn.addEventListener("click", closeDrawer);

    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDrawer();
    });

    // open triggers (delegated, because buttons live all over the page)
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-quote]");
      if (!trigger) return;
      e.preventDefault();
      let list = [];
      if (trigger.dataset.services) list = trigger.dataset.services.split("|");
      else if (trigger.dataset.service) list = [trigger.dataset.service];
      openDrawer(trigger, list.map((s) => s.trim()).filter(Boolean));
    });

    // clear errors as the person types / picks
    form.addEventListener("input", (e) => {
      if (!e.target.name) return;
      if (e.target.name === "services") { setError("services", ""); return; }
      setError(e.target.name, "");
    });
    form.addEventListener("change", (e) => {
      if (e.target.name === "services") setError("services", "");
    });

    function validate() {
      let ok = true;
      let firstInvalid = null;
      const mark = (name, message) => {
        setError(name, message);
        if (!firstInvalid) firstInvalid = form.elements[name] || null;
        ok = false;
      };

      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const email = form.elements.email.value.trim();
      const area = form.elements.area.value.trim();
      const picked = serviceInputs.filter((i) => i.checked);

      if (!name) mark("name", "Add your name so we know who we're speaking to.");
      if (digits(phone).length < 7) mark("phone", "Add a phone or WhatsApp number we can reach you on.");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) mark("email", "That email doesn't look right. Check it, or leave it blank.");
      if (!area) mark("area", "Which suburb or area is the job in?");
      if (!picked.length) {
        setError("services", "Choose at least one service — or choose Something else.");
        ok = false;
      } else {
        setError("services", "");
      }

      if (!ok && firstInvalid && firstInvalid.focus) firstInvalid.focus({ preventScroll: false });
      return ok;
    }

    function buildMessage() {
      const name = form.elements.name.value.trim();
      const phone = form.elements.phone.value.trim();
      const email = form.elements.email.value.trim();
      const area = form.elements.area.value.trim();
      const property = form.elements.property.value;
      const notes = form.elements.notes.value.trim();
      const services = serviceInputs.filter((i) => i.checked).map((i) => i.value);

      const lines = [
        "Hi Cartel Constructions, I'd like a quote.",
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
      ];
      if (email) lines.push(`Email: ${email}`);
      lines.push(`Area: ${area}`, `Property: ${property}`, `Work: ${services.join(", ")}`);
      if (notes) lines.push(`Details: ${notes}`);
      return lines.join("\n");
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;
      lastMessage = buildMessage();

      resultText.textContent = lastMessage;
      resultTitle.textContent = CONFIG.demoMode ? "Your job card is ready." : "One tap and it's on its way.";
      resultNote.textContent = CONFIG.demoMode
        ? "Demo preview: this job card wasn't sent. Add the real WhatsApp number in script.js to open WhatsApp."
        : "Your job card is ready. Tap “Open WhatsApp” to send it — add photos in the chat too.";
      waBtn.setAttribute("href", CONFIG.demoMode ? "#" : waLink(lastMessage));
      waBtn.setAttribute("target", "_blank");
      waBtn.setAttribute("rel", "noopener");

      form.hidden = true;
      result.hidden = false;
      if (panel) panel.scrollTop = 0;
      resultTitle.focus({ preventScroll: true });
    });

    submitBtn.addEventListener("click", () => {
      // native validation is off (novalidate); the submit handler handles it.
    });

    waBtn.addEventListener("click", (e) => {
      if (CONFIG.demoMode) {
        e.preventDefault();
        showToast(DEMO_WA_MSG);
      }
    });

    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(lastMessage);
      showToast(ok ? "Job card copied. Paste it in WhatsApp." : "Could not copy. Select the message and copy it manually.");
    });

    editBtn.addEventListener("click", () => {
      result.hidden = true;
      form.hidden = false;
      if (panel) panel.scrollTop = 0;
      const target = serviceInputs.find((i) => i.checked) || form.elements.name;
      if (target) target.focus({ preventScroll: true });
    });
  }

  /* ---------- Site Notes sign-up ---------- */
  function initNewsletter() {
    const form = $("[data-newsletter-form]");
    if (!form) return;
    const success = $("[data-newsletter-success]");
    const email = form.elements.email;
    const interest = form.elements.interest;
    const consent = form.elements.consent;
    const honeypot = form.elements.company;

    function setError(name, message) {
      const field = form.elements[name];
      const errorEl = $(`[data-error-for="${name}"]`, form);
      if (message) {
        if (field && field.setAttribute) field.setAttribute("aria-invalid", "true");
        if (errorEl) { errorEl.textContent = message; errorEl.hidden = false; }
      } else {
        if (field && field.removeAttribute) field.removeAttribute("aria-invalid");
        if (errorEl) { errorEl.hidden = true; errorEl.textContent = ""; }
      }
    }

    function showSuccess(title, message) {
      const titleEl = $("[data-newsletter-title]", success);
      $("[data-newsletter-message]", success).textContent = message;
      titleEl.textContent = title;
      form.hidden = true;
      success.hidden = false;
      titleEl.focus({ preventScroll: true });
    }

    form.addEventListener("input", (e) => {
      if (e.target.name === "email") setError("email", "");
    });
    consent.addEventListener("change", () => setError("consent", ""));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (honeypot && honeypot.value.trim() !== "") {
        // silent bot trap
        return;
      }

      let ok = true;
      const emailVal = email.value.trim();
      if (!emailVal) {
        setError("email", "Add your email address.");
        ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        setError("email", "That email doesn't look right. Check it.");
        ok = false;
      } else {
        setError("email", "");
      }

      if (!consent.checked) {
        setError("consent", "Tick the box so we know you're happy to hear from us.");
        ok = false;
      } else {
        setError("consent", "");
      }

      if (!ok) {
        const first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }

      const payload = {
        email: emailVal,
        interest: interest.value,
        consent: true,
        source: "v4-site-notes",
        page: "/v4/",
        submittedAt: new Date().toISOString(),
      };

      const endpoint = String(CONFIG.newsletterEndpoint || "").trim();

      if (endpoint && !CONFIG.demoMode) {
        const btn = form.querySelector('button[type="submit"]');
        const original = btn.textContent;
        btn.disabled = true;
        btn.textContent = "Sending…";
        try {
          const body = CONFIG.newsletterAccessKey ? { ...payload, access_key: CONFIG.newsletterAccessKey } : payload;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(body),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          showSuccess("Check your inbox.", "We've sent a confirmation link. Click it to finish signing up for Site Notes. If it's not there in a minute, check spam.");
        } catch (_) {
          showToast("Couldn't sign you up just now. Please try again or message us on WhatsApp.");
        } finally {
          btn.disabled = false;
          btn.textContent = original;
        }
      } else {
        showSuccess("Demo sign-up complete.", "This preview didn't send or store your email. Add your email tool or form endpoint in script.js to start collecting real sign-ups.");
      }
    });

    const reset = $("[data-newsletter-reset]", success);
    if (reset) {
      reset.addEventListener("click", () => {
        form.reset();
        setError("email", "");
        setError("consent", "");
        success.hidden = true;
        form.hidden = false;
        email.focus({ preventScroll: true });
      });
    }
  }

  /* ---------- Scroll + reveal motion (GSAP / ScrollTrigger) ---------- */
  function initMotion(twist) {
    if (!hasGSAP || !hasScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    /* hero opening sequence */
    const heroLines = $$(".hero__title .line__in");
    gsap.set(heroLines, { yPercent: 112 });

    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.08 });
    heroTl
      .from(".topbar__inner", { y: -16, opacity: 0, duration: 0.65 })
      .from(".hero .kicker", { opacity: 0, y: 12, duration: 0.55 }, 0.08)
      .to(heroLines, { yPercent: 0, duration: 1.05, stagger: 0.085 }, 0.12)
      .from(".hero__aside [data-reveal]", { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, 0.38)
      .fromTo(".hero__stage", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut" }, 0.32)
      .from(".twist__frame", { scale: 1.035, duration: 1.6, ease: "power3.out" }, 0.4)
      .from(".twist__tag, .twist__badge, .twist__handle", { opacity: 0, y: 10, duration: 0.55, stagger: 0.05 }, 1.1)
      .from(".twist__caption, .hero__foot", { opacity: 0, y: 10, duration: 0.55, stagger: 0.05 }, 1.2);

    if (twist) {
      const proxy = { value: 12 };
      twist.setPos(12);
      state.twistIntro = gsap.to(proxy, {
        value: 56,
        duration: 1.7,
        delay: 0.55,
        ease: "power3.inOut",
        onUpdate: () => twist.setPos(proxy.value),
        onComplete: () => { twist.setPos(56); state.twistIntro = null; },
      });
    }

    /* reveal headings (line masks) — reverse cleanly when scrolling back up */
    $$("[data-reveal-heading]").forEach((heading) => {
      if (heading.closest(".hero")) return;
      const lines = $$(".line__in", heading);
      if (!lines.length) return;
      gsap.fromTo(lines, { yPercent: 112 }, {
        yPercent: 0,
        duration: 1.05,
        stagger: 0.085,
        ease: "power3.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });
    });

    /* soft reveals for blocks — in on the way down, out on the way back up */
    const revealEls = $$("[data-reveal]").filter((el) => !el.closest(".hero"));
    if (revealEls.length) {
      gsap.set(revealEls, { opacity: 0, y: 22 });
      ScrollTrigger.batch(revealEls, {
        start: "top 92%",
        onEnter: (batch) => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "power3.out", overwrite: true,
        }),
        onEnterBack: (batch) => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.65, stagger: 0.05, ease: "power3.out", overwrite: true,
        }),
        onLeaveBack: (batch) => gsap.to(batch, {
          opacity: 0, y: 22, duration: 0.4, stagger: 0.03, ease: "power2.in", overwrite: true,
        }),
      });
    }

    /* slow parallax on editorial images */
    $$("[data-parallax]").forEach((wrap) => {
      const img = $("img", wrap);
      if (!img) return;
      gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5,
        ease: "none",
        scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    /* refresh once fonts/images settle */
    window.addEventListener("load", () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  /* ---------- Hover interactions: magnetic buttons, tilt, cursor badge ---------- */
  function initHover() {
    if (reduceMotion || !hasGSAP || !finePointer) return;

    /* magnetic buttons */
    $$("[data-magnetic]").forEach((el) => {
      const strength = 7;
      const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
      el.addEventListener("pointerenter", (e) => { if (e.pointerType === "touch") return; });
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * strength * 2;
        const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * strength * 2;
        xTo(Math.max(-strength, Math.min(strength, dx)));
        yTo(Math.max(-strength, Math.min(strength, dy)));
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
      el.addEventListener("blur", () => { xTo(0); yTo(0); });
    });

    /* gentle tilt on cards that carry the data-tilt attribute */
    $$("[data-tilt]").forEach((el) => {
      const strength = 5;
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, "rotationX", { duration: 0.55, ease: "power3" });
      const ry = gsap.quickTo(el, "rotationY", { duration: 0.55, ease: "power3" });
      const ty = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * strength * 2);
        rx(-py * strength * 2);
        ty(-4);
      });
      el.addEventListener("pointerleave", () => { rx(0); ry(0); ty(0); });
    });

    /* trailing cursor badge on [data-cursor] */
    const cursorTargets = $$("[data-cursor]");
    if (cursorTargets.length) {
      const badge = document.createElement("div");
      badge.className = "cursor-badge";
      badge.textContent = "Drag";
      badge.setAttribute("aria-hidden", "true");
      document.body.appendChild(badge);
      const bx = gsap.quickTo(badge, "x", { duration: 0.28, ease: "power3" });
      const by = gsap.quickTo(badge, "y", { duration: 0.28, ease: "power3" });

      cursorTargets.forEach((target) => {
        target.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          badge.textContent = target.dataset.cursor || "View";
          badge.classList.add("is-visible");
        });
        target.addEventListener("pointermove", (e) => {
          if (e.pointerType === "touch") return;
          bx(e.clientX + 18);
          by(e.clientY + 18);
        });
        target.addEventListener("pointerleave", () => badge.classList.remove("is-visible"));
      });
    }
  }

  /* ---------- Boot ---------- */
  function boot() {
    initContactLinks();
    initSocialLinks();
    initHeaderOnScroll();
    initSmoothScroll();
    initMenu();
    initServices();
    initFaq();
    initQuoteDrawer();
    initNewsletter();

    const twist = initTwist();
    initServicePreview();
    initWork();
    initHover();
    initMotion(twist);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
