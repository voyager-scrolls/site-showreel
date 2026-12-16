/* ==========================================================================
   Cartel Construction Agency — interactions
   Vanilla JS + GSAP ScrollTrigger + Lenis. No frameworks, no build step.
   ========================================================================== */
(() => {
  "use strict";

  const CONFIG = {
    // Replace these with the real details before launch.
    whatsapp: "263780000000",
    phone: "+263 78 000 0000",
    email: "hello@cartelconstructionagency.co.zw",
    demoMode: true,
    social: {
      facebook: "https://www.facebook.com/your-page",
      instagram: "https://www.instagram.com/your-handle",
      tiktok: "https://www.tiktok.com/@your-handle",
    },
    // The Site File email capture. Leave blank to keep the demo success state.
    newsletterEndpoint: "",
    newsletterAccessKey: "",
  };

  const root = document.documentElement;
  root.classList.add("js");

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const digits = (value) => (value || "").replace(/\D/g, "");
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test((value || "").trim());
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  let lenis = null;

  if (!hasGSAP || reducedMotion) {
    root.classList.add("no-motion");
  }

  /* ---------- Feedback helpers ---------- */
  let toastTimer = 0;
  function showToast(message) {
    const toast = $("[data-toast]");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-on");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 3600);
  }

  function copyText(text, onSuccess) {
    const finish = () => {
      if (typeof onSuccess === "function") onSuccess();
    };
    const fallback = () => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(area);
      if (ok) finish();
      else showToast("Could not copy automatically. Select the message and copy it manually.");
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(finish).catch(fallback);
    } else {
      fallback();
    }
  }

  function setError(key, message, fieldEl) {
    const target = $(`[data-error-for="${key}"]`);
    if (target) target.textContent = message || "";
    if (fieldEl) {
      if (message) fieldEl.setAttribute("aria-invalid", "true");
      else fieldEl.removeAttribute("aria-invalid");
    }
  }

  function clearError(key) {
    const target = $(`[data-error-for="${key}"]`);
    if (target) target.textContent = "";
  }

  function clearErrorsIn(container) {
    $$("[data-error-for]", container).forEach((el) => { el.textContent = ""; });
    $$("[aria-invalid]", container).forEach((el) => el.removeAttribute("aria-invalid"));
  }

  function waLink(text) {
    const number = digits(CONFIG.whatsapp);
    return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  }

  /* ---------- Contact, config & socials ---------- */
  function initContactLinks() {
    const telHref = `tel:${CONFIG.phone.replace(/[^\d+]/g, "")}`;
    const mailHref = `mailto:${CONFIG.email}`;
    $$("[data-phone]").forEach((el) => { el.setAttribute("href", telHref); });
    $$("[data-email]").forEach((el) => { el.setAttribute("href", mailHref); });
    $$("[data-phone-text]").forEach((el) => { el.textContent = CONFIG.phone; });
    $$("[data-email-text]").forEach((el) => { el.textContent = CONFIG.email; });
    $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

    $$("[data-wa]").forEach((el) => {
      el.setAttribute("href", waLink("Hi Cartel, I'd like to talk about a project."));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
      el.addEventListener("click", (event) => {
        if (CONFIG.demoMode) {
          event.preventDefault();
          showToast("Demo build: add the real WhatsApp number in script.js to open WhatsApp.");
        }
      });
    });

    $$("[data-social]").forEach((el) => {
      const platform = el.getAttribute("data-social");
      const url = CONFIG.social[platform];
      const isPlaceholder = !url || /your-(page|handle)/i.test(url);
      if (CONFIG.demoMode || isPlaceholder) {
        el.setAttribute("href", "#");
        el.addEventListener("click", (event) => {
          event.preventDefault();
          const pretty = platform.charAt(0).toUpperCase() + platform.slice(1);
          showToast(`Demo link: add the agency's real ${pretty} page URL in script.js.`);
        });
      } else {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  /* ---------- Smooth scroll ---------- */
  function scrollToTarget(target) {
    if (!target) return;
    const isTop = target === document.body || target.id === "top";
    if (lenis) {
      lenis.scrollTo(target, { offset: isTop ? 0 : -68, duration: 1.15 });
    } else {
      const top = isTop ? 0 : target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  function initSmoothScroll() {
    if (hasGSAP && hasScrollTrigger && !reducedMotion && typeof window.Lenis === "function") {
      lenis = new window.Lenis({
        lerp: 0.1,
        wheelMultiplier: 0.92,
        touchMultiplier: 1.3,
        smoothWheel: true,
      });
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    }

    // Smooth in-page anchors, with #top handled separately
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = href === "#top" ? document.body : document.getElementById(href.slice(1));
      if (!target) return;
      // Let dialog-internal placeholder anchors behave normally
      if (link.closest("dialog")) return;
      event.preventDefault();
      scrollToTarget(target);
      if (history.replaceState) history.replaceState(null, "", href === "#top" ? location.pathname : href);
    });
  }

  /* ---------- Header, menu & mobile dock ---------- */
  function initHeader() {
    const header = $("[data-header]");
    const toggle = $("[data-menu-toggle]");
    const mobileNav = $("[data-mobile-nav]");
    const dock = $("[data-mobile-dock]");
    const hero = $(".hero");
    let lastY = window.scrollY;
    let ticking = false;
    let menuOpen = false;

    function updateOnScroll() {
      const y = window.scrollY;
      const heroBottom = hero ? hero.offsetHeight : 300;
      const solid = y > heroBottom - 130;
      header.classList.toggle("is-solid", solid);

      const goingDown = y > lastY;
      const hide = goingDown && y > heroBottom + 180 && !menuOpen && !header.contains(document.activeElement);
      header.classList.toggle("is-hidden", hide);
      lastY = y;

      if (dock) {
        const showDock = y > heroBottom * 0.72 && !menuOpen;
        dock.classList.toggle("is-visible", showDock);
        dock.inert = !showDock;
        dock.setAttribute("aria-hidden", showDock ? "false" : "true");
      }
      ticking = false;
    }

    function requestScrollUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    window.addEventListener("resize", requestScrollUpdate);
    updateOnScroll();

    // Mobile menu
    if (!toggle || !mobileNav) return;

    const setMenu = (open, returnFocus = false) => {
      menuOpen = open;
      toggle.setAttribute("aria-expanded", String(open));
      const label = $(".menu-toggle__label", toggle);
      if (label) label.textContent = open ? "Close" : "Menu";
      mobileNav.classList.toggle("is-open", open);
      mobileNav.setAttribute("aria-hidden", String(!open));
      mobileNav.inert = !open;
      document.body.classList.toggle("menu-open", open);
      if (open) {
        if (dock) {
          dock.classList.remove("is-visible");
          dock.inert = true;
          dock.setAttribute("aria-hidden", "true");
        }
        const first = $("a, button", mobileNav);
        if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 80);
      } else if (returnFocus) {
        toggle.focus({ preventScroll: true });
        requestScrollUpdate();
      }
    };

    mobileNav.inert = true;
    mobileNav.setAttribute("aria-hidden", "true");

    toggle.addEventListener("click", () => setMenu(!menuOpen));
    $$("a", mobileNav).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (!menuOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false, true);
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = [toggle, ...$$("a, button", mobileNav)].filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const desktop = window.matchMedia("(min-width: 1081px)");
    const onBreakpoint = () => {
      if (desktop.matches && menuOpen) setMenu(false);
    };
    if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
    else desktop.addListener(onBreakpoint);
  }

  /* ---------- Hero load sequence ---------- */
  function initHeroMotion() {
    if (!hasGSAP || reducedMotion) return;
    const gsap = window.gsap;
    const lines = $$(".hero__line > span");
    const items = $$("[data-hero-item]");
    const figure = $(".hero__figure");
    const back = $(".hero__portal-back");
    const seal = $(".hero__seal");
    const img = $(".hero__img-wrap img");
    const tag = $(".hero__tag");
    const caption = $(".hero__caption");

    try {
      gsap.set(lines, { yPercent: 114, rotate: 2.2 });
      gsap.set(items, { y: 20, autoAlpha: 0 });
      gsap.set([back, seal, tag, caption], { autoAlpha: 0 });
      if (figure) gsap.set(figure, { clipPath: "inset(0 0 100% 0)" });
      if (img) gsap.set(img, { scale: 1.14 });

      const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.12 });
      tl.to(lines, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.1 })
        .to(items, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08 }, 0.28)
        .to(figure, { clipPath: "inset(0 0 0% 0)", duration: 1.1, ease: "power4.inOut" }, 0.35)
        .to(img, { scale: 1, duration: 1.7, ease: "power3.out" }, 0.45)
        .to(back, { autoAlpha: 1, duration: 0.5 }, 0.9)
        .to([tag, caption, seal], { autoAlpha: 1, duration: 0.5, stagger: 0.08 }, 0.95);
    } catch (error) {
      // Never leave hero content hidden if the animation fails
      gsap.set([...lines, ...items, back, seal, tag, caption], { clearProps: "all" });
      if (figure) gsap.set(figure, { clearProps: "all" });
      if (img) gsap.set(img, { clearProps: "all" });
    }
  }

  /* ---------- The Handover ---------- */
  function initHandover() {
    const section = $("[data-handover]");
    if (!section) return;
    const tabs = $$("[data-stage-tab]", section);
    const chapters = $$("[data-stage-chapter]", section);
    const frames = $$("[data-stage-media]", section);
    const annos = $$("[data-anno]", section);
    const current = $("[data-stage-current]", section);
    const hint = $("[data-handover-hint]", section);
    const media = $("[data-handover-media]", section);
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)");
    const totalStages = frames.length;
    let active = -1;
    let pinned = false;
    let raf = 0;

    function setStage(index, { animateTabs = true } = {}) {
      const next = clamp(index, 0, totalStages - 1);
      if (next === active) return;
      active = next;
      frames.forEach((frame, i) => frame.classList.toggle("is-active", i === next));
      annos.forEach((anno) => anno.classList.toggle("is-on", Number(anno.dataset.anno) === next));
      chapters.forEach((chapter, i) => {
        const on = i === next;
        chapter.hidden = !on;
        chapter.classList.toggle("is-active", on);
      });
      tabs.forEach((tab, i) => {
        const on = i === next;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });
      if (current) current.textContent = String(next + 1).padStart(2, "0");
      if (animateTabs) {
        // keep the active stage in view on narrow screens without moving the page
      }
    }

    function scrollToStage(index) {
      if (!pinned) return;
      const distance = section.offsetHeight - window.innerHeight;
      const targetY = section.offsetTop + ((index + 0.5) / totalStages) * distance;
      if (lenis) lenis.scrollTo(targetY, { duration: 0.85 });
      else window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
    }

    function activateStage(index, focusTab = false) {
      const next = clamp(index, 0, totalStages - 1);
      if (pinned) scrollToStage(next);
      setStage(next);
      if (focusTab && tabs[next]) tabs[next].focus({ preventScroll: true });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activateStage(i));
      tab.addEventListener("keydown", (event) => {
        let target = null;
        if (event.key === "ArrowRight") target = (i + 1) % totalStages;
        else if (event.key === "ArrowLeft") target = (i - 1 + totalStages) % totalStages;
        else if (event.key === "Home") target = 0;
        else if (event.key === "End") target = totalStages - 1;
        if (target === null) return;
        event.preventDefault();
        activateStage(target, true);
      });
    });

    function updateFromScroll() {
      const distance = section.offsetHeight - window.innerHeight;
      if (distance <= 0) {
        setStage(0);
        return;
      }
      const progress = clamp(-section.getBoundingClientRect().top / distance, 0, 0.9999);
      setStage(Math.floor(progress * totalStages));
    }

    function onScroll() {
      if (!pinned) return;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        updateFromScroll();
      });
    }

    function applyMode() {
      pinned = mq.matches;
      section.classList.toggle("is-pinned-mode", pinned);
      if (hint) hint.textContent = pinned
        ? "Keep scrolling. The house changes as you go."
        : "Tap a stage or swipe the image to move through the story.";
      if (pinned) updateFromScroll();
      else setStage(active < 0 ? 0 : active);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (mq.addEventListener) mq.addEventListener("change", applyMode);
    else mq.addListener(applyMode);

    // Touch swipe on the media (static mode)
    if (media) {
      let startX = 0;
      let startY = 0;
      let tracking = false;
      media.addEventListener("touchstart", (event) => {
        if (pinned || event.touches.length !== 1) return;
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
        tracking = true;
      }, { passive: true });
      media.addEventListener("touchend", (event) => {
        if (!tracking || pinned) return;
        tracking = false;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const next = dx < 0 ? active + 1 : active - 1;
          if (next >= 0 && next < totalStages) setStage(next);
        }
      }, { passive: true });
    }

    applyMode();
    setStage(pinned ? active : 0);
    if (pinned) updateFromScroll();
  }

  /* ---------- Ways to hire hover previews ---------- */
  function initWays() {
    const waysSection = $("[data-ways]");
    if (!waysSection) return;
    const inner = $(".ways__inner", waysSection);
    const preview = $("[data-ways-preview]", waysSection);
    const previewImg = $("[data-ways-preview-img]", waysSection);
    const previewLabel = $("[data-ways-preview-label]", waysSection);
    const rows = $$("[data-way]", waysSection);
    if (!inner || !preview || !previewImg || !rows.length) return;

    // Warm the preview images
    rows.forEach((row) => {
      const src = row.dataset.preview;
      if (src) { const image = new Image(); image.src = src; }
    });

    if (!finePointer || reducedMotion) return;

    let swapTimer = 0;
    let previewVisible = false;
    let currentPreview = "";

    function positionPreview(clientX, clientY) {
      const rect = inner.getBoundingClientRect();
      const w = preview.offsetWidth || 280;
      const h = preview.offsetHeight || 350;
      let x = clientX - rect.left + 28;
      let y = clientY - rect.top - h * 0.5;
      if (x + w > rect.width - 12) x = clientX - rect.left - w - 28;
      x = clamp(x, 8, Math.max(8, rect.width - w - 8));
      y = clamp(y, 8, Math.max(8, rect.height - h - 8));
      preview.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1) rotate(0deg)`;
    }

    function showPreviewFor(row, x, y) {
      const src = row.dataset.preview;
      const alt = row.dataset.previewAlt || "";
      const label = row.dataset.program || "";
      rows.forEach((r) => r.classList.toggle("is-active", r === row));
      if (src && src !== currentPreview) {
        currentPreview = src;
        window.clearTimeout(swapTimer);
        preview.classList.add("is-switching");
        swapTimer = window.setTimeout(() => {
          previewImg.src = src;
          previewImg.alt = alt;
          previewLabel.textContent = label;
          previewImg.onload = () => preview.classList.remove("is-switching");
          if (previewImg.complete) preview.classList.remove("is-switching");
        }, 140);
      } else {
        previewLabel.textContent = label;
        preview.classList.remove("is-switching");
      }
      if (!previewVisible) {
        previewVisible = true;
        preview.classList.add("is-on");
      }
      positionPreview(x, y);
    }

    function hidePreview() {
      previewVisible = false;
      preview.classList.remove("is-on");
      preview.classList.remove("is-switching");
      rows.forEach((r) => r.classList.remove("is-active"));
    }

    rows.forEach((row) => {
      row.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        showPreviewFor(row, event.clientX, event.clientY);
      });
      row.addEventListener("focus", () => {
        const rect = row.getBoundingClientRect();
        const parentRect = inner.getBoundingClientRect();
        showPreviewFor(row, parentRect.right - 70, rect.top + rect.height * 0.4);
      });
    });

    inner.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const hoveredRow = event.target.closest("[data-way]");
      if (hoveredRow) {
        showPreviewFor(hoveredRow, event.clientX, event.clientY);
      } else if (previewVisible) {
        positionPreview(event.clientX, event.clientY);
      }
    });

    inner.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "touch") return;
      if (!inner.contains(document.activeElement)) hidePreview();
    });

    inner.addEventListener("focusout", () => {
      window.setTimeout(() => {
        if (!inner.contains(document.activeElement)) hidePreview();
      }, 0);
    });
  }

  /* ---------- Work index + image swap ---------- */
  function initWork() {
    const work = $("[data-work]");
    if (!work) return;
    const items = $$("[data-work-item]", work);
    const stageImg = $("[data-work-stage-img]", work);
    const caption = $(".work__stage-cap [data-work-caption]", work);
    if (!items.length || !stageImg || !caption) return;

    items.forEach((item) => {
      const src = item.dataset.workPreview;
      if (src) { const image = new Image(); image.src = src; }
    });

    let activeIndex = 0;
    let swapTimer = 0;

    function activate(index, { instant = false } = {}) {
      const item = items[index];
      if (!item) return;
      const changed = index !== activeIndex;
      activeIndex = index;
      items.forEach((el, i) => el.classList.toggle("is-active", i === index));

      const nextSrc = item.dataset.workPreview;
      const nextCaption = item.dataset.workCaption || "";
      if (!changed && !instant) return;

      caption.textContent = nextCaption;
      if (nextSrc && stageImg.getAttribute("src") !== nextSrc) {
        const swap = () => {
          stageImg.src = nextSrc;
          const altBase = nextCaption.replace(/^Sample file \d+\.\s*/i, "").replace(/\.$/, "");
          stageImg.alt = `Sample image: ${altBase}`;
          stageImg.classList.remove("is-fading");
        };
        if (instant || reducedMotion) {
          swap();
        } else {
          stageImg.classList.add("is-fading");
          window.clearTimeout(swapTimer);
          swapTimer = window.setTimeout(swap, 180);
        }
      }
    }

    items.forEach((item, i) => {
      item.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        activate(i);
      });
      item.addEventListener("focus", () => activate(i));
    });

    activate(0, { instant: true });
  }

  /* ---------- Case dialogs ---------- */
  function initCaseDialogs() {
    const caseDialogs = $$(".case-dialog");
    if (!caseDialogs.length) return;
    const triggers = $$("[data-case-open]");

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const id = trigger.getAttribute("data-case-open");
        const dialog = document.getElementById(id);
        if (!dialog || typeof dialog.showModal !== "function") return;
        dialog._opener = trigger;
        dialog.showModal();
        const panel = $(".case-dialog__panel", dialog);
        if (panel) panel.scrollTop = 0;
      });
    });

    caseDialogs.forEach((dialog) => {
      $$("[data-close-case]", dialog).forEach((btn) => {
        btn.addEventListener("click", () => dialog.close());
      });
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => {
        const opener = dialog._opener;
        if (opener && typeof opener.focus === "function") {
          window.setTimeout(() => opener.focus({ preventScroll: true }), 30);
        }
      });
    });
  }

  /* ---------- Brief dialog (client-side wizard) ---------- */
  function initBriefDialog() {
    const dialog = $("#brief-dialog");
    if (!dialog) return;
    const form = $("[data-brief-form]", dialog);
    const steps = $$("[data-brief-step]", dialog);
    const stepCurrent = $("[data-step-current]", dialog);
    const stepName = $("[data-step-name]", dialog);
    const progressBar = $("[data-progress-bar]", dialog);
    const result = $("[data-brief-result]", dialog);
    const resultTitle = $("[data-brief-result-title]", dialog);
    const resultMessage = $("[data-brief-message]", dialog);
    const resultNote = $("[data-brief-result-note]", dialog);
    const resultWa = $("[data-brief-open-wa]", dialog);
    const copyBtn = $("[data-brief-copy]", dialog);
    const editBtn = $("[data-brief-edit]", dialog);
    const closeBtn = $("[data-close-brief]", dialog);
    const summary = $("[data-brief-summary]", dialog);
    const stepNames = [
      "What are you handing over?",
      "What kind of change is it?",
      "Where is it, and how do we reach you?",
    ];
    let step = 1;
    let lastTrigger = null;
    let currentMessage = "";

    function checkedValue(name) {
      const checked = $(`input[name="${name}"]:checked`, form);
      return checked ? checked.value : "";
    }

    function showStep(next) {
      step = clamp(next, 1, 3);
      steps.forEach((panel) => {
        panel.hidden = Number(panel.dataset.briefStep) !== step;
        panel.classList.toggle("is-active", Number(panel.dataset.briefStep) === step);
      });
      if (stepCurrent) stepCurrent.textContent = String(step);
      if (stepName) stepName.textContent = stepNames[step - 1];
      if (progressBar) progressBar.style.width = `${(step / 3) * 100}%`;
      if (step === 3 && summary) {
        const property = checkedValue("brief-property") || "Not selected";
        const program = checkedValue("brief-program") || "Not selected";
        summary.innerHTML = `Your brief: <b>${escapeHtml(property)}</b>, <b>${escapeHtml(program)}</b> lane.`;
      }
      const legend = $(`[data-brief-step="${step}"] .brief__legend`, dialog);
      if (legend) window.setTimeout(() => legend.focus({ preventScroll: true }), 40);
    }

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
      }[char]));
    }

    function validateStep(index) {
      let valid = true;
      let firstInvalid = null;

      if (index === 1) {
        if (!checkedValue("brief-property")) {
          setError("brief-property", "Choose what you're handing over.");
          valid = false;
          firstInvalid = $('input[name="brief-property"]', form);
        } else {
          clearError("brief-property");
        }
      }

      if (index === 2) {
        if (!checkedValue("brief-program")) {
          setError("brief-program", "Choose the lane that fits best, or 'Not sure yet'.");
          valid = false;
          firstInvalid = $('input[name="brief-program"]', form);
        } else {
          clearError("brief-program");
        }
      }

      if (index === 3) {
        const name = $("#b-name", form);
        const phone = $("#b-phone", form);
        const area = $("#b-area", form);
        const email = $("#b-email", form);

        const checks = [
          { el: name, key: "b-name", ok: name.value.trim().length >= 2, msg: "Enter your name." },
          { el: phone, key: "b-phone", ok: digits(phone.value).length >= 7, msg: "Enter a phone number with at least 7 digits." },
          { el: area, key: "b-area", ok: area.value.trim().length >= 2, msg: "Tell us the suburb or area." },
          { el: email, key: "b-email", ok: !email.value.trim() || isEmail(email.value), msg: "Enter a valid email address, or leave it blank." },
        ];
        checks.forEach(({ el, key, ok, msg }) => {
          if (!ok) {
            valid = false;
            setError(key, msg, el);
            if (!firstInvalid) firstInvalid = el;
          } else {
            setError(key, "", el);
          }
        });
      }

      if (!valid && firstInvalid) firstInvalid.focus({ preventScroll: false });
      return valid;
    }

    function buildMessage() {
      const property = checkedValue("brief-property");
      const program = checkedValue("brief-program");
      const name = $("#b-name", form).value.trim();
      const phone = $("#b-phone", form).value.trim();
      const area = $("#b-area", form).value.trim();
      const email = $("#b-email", form).value.trim();
      const notes = $("#b-notes", form).value.trim();
      const lines = [
        "Hi Cartel Construction Agency, I'd like to start a brief.",
        "",
        `Property: ${property}`,
        `Lane: ${program}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Area: ${area}`,
      ];
      if (email) lines.push(`Email: ${email}`);
      lines.push(`Details: ${notes || "I'll explain on WhatsApp."}`);
      return lines.join("\n");
    }

    function showResult(message) {
      currentMessage = message;
      resultMessage.textContent = message;
      resultWa.setAttribute("href", waLink(message));
      resultNote.textContent = CONFIG.demoMode
        ? "Demo mode: no chat opens and nothing is sent. Add the real WhatsApp number in script.js to go live."
        : "WhatsApp opens with your brief ready to send. Nothing is sent until you press send.";
      form.hidden = true;
      result.hidden = false;
      const progress = $(".brief__progress", dialog);
      const label = $(".brief__step-label", dialog);
      if (progress) progress.hidden = true;
      if (label) label.hidden = true;
      if (resultTitle) window.setTimeout(() => resultTitle.focus({ preventScroll: true }), 50);
      const panel = $(".brief-dialog__panel", dialog);
      if (panel) panel.scrollTop = 0;
    }

    function resetToForm(keepStep = 1) {
      result.hidden = true;
      form.hidden = false;
      const progress = $(".brief__progress", dialog);
      const label = $(".brief__step-label", dialog);
      if (progress) progress.hidden = false;
      if (label) label.hidden = false;
      showStep(keepStep);
    }

    function openDialog(trigger) {
      // If the trigger lives inside another dialog (a case file), close it first
      let focusReturn = trigger;
      const parentDialog = trigger.closest("dialog");
      if (parentDialog && parentDialog !== dialog) {
        focusReturn = parentDialog._opener || trigger;
        if (parentDialog.open) parentDialog.close();
      }
      lastTrigger = focusReturn || null;

      form.reset();
      clearErrorsIn(form);
      currentMessage = "";
      const program = trigger.getAttribute("data-program");
      if (program) {
        const preset = $$('input[name="brief-program"]', form).find((input) => input.value === program);
        if (preset) preset.checked = true;
      }
      result.hidden = true;
      form.hidden = false;
      const progress = $(".brief__progress", dialog);
      const label = $(".brief__step-label", dialog);
      if (progress) progress.hidden = false;
      if (label) label.hidden = false;
      showStep(1);
      if (typeof dialog.showModal === "function") dialog.showModal();
      else showToast("Your browser does not support this dialog. Please use a modern browser.");
      const firstOption = $('input[name="brief-property"]', form);
      if (firstOption) window.setTimeout(() => firstOption.focus({ preventScroll: true }), 120);
    }

    function closeDialog() {
      if (dialog.open) dialog.close();
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-brief]");
      if (!trigger) return;
      event.preventDefault();
      openDialog(trigger);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeDialog);

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("close", () => {
      if (lastTrigger && document.contains(lastTrigger) && typeof lastTrigger.focus === "function") {
        window.setTimeout(() => lastTrigger.focus({ preventScroll: true }), 30);
      }
    });

    form.addEventListener("click", (event) => {
      const nextBtn = event.target.closest("[data-brief-next]");
      const backBtn = event.target.closest("[data-brief-back]");
      if (nextBtn) {
        if (validateStep(step)) {
          clearErrorsIn(form);
          showStep(step + 1);
        }
      }
      if (backBtn) {
        clearErrorsIn(form);
        showStep(step - 1);
      }
    });

    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.name === "brief-property") clearError("brief-property");
      if (target.name === "brief-program") clearError("brief-program");
    });

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.id) setError(target.id, "", target.id.startsWith("b-") || target.id.startsWith("n-") || target.id.startsWith("r-") ? target : null);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (step < 3) {
        if (validateStep(step)) {
          clearErrorsIn(form);
          showStep(step + 1);
        }
        return;
      }
      if (!validateStep(3)) return;
      showResult(buildMessage());
    });

    resultWa.addEventListener("click", (event) => {
      if (CONFIG.demoMode) {
        event.preventDefault();
        showToast("Demo build: add the real WhatsApp number in script.js to open WhatsApp.");
      }
    });

    copyBtn.addEventListener("click", () => {
      if (!currentMessage) return;
      copyText(currentMessage, () => showToast("Brief copied."));
    });

    editBtn.addEventListener("click", () => {
      resetToForm(3);
      const name = $("#b-name", form);
      if (name) window.setTimeout(() => name.focus({ preventScroll: true }), 60);
    });
  }

  /* ---------- Roster dialog (backstage supply form) ---------- */
  function initRosterDialog() {
    const dialog = $("#roster-dialog");
    if (!dialog) return;
    const form = $("[data-roster-form]", dialog);
    const result = $("[data-roster-result]", dialog);
    const resultTitle = $("[data-roster-result-title]", dialog);
    const resultMessage = $("[data-roster-message]", dialog);
    const resultWa = $("[data-roster-open-wa]", dialog);
    const copyBtn = $("[data-roster-copy]", dialog);
    const editBtn = $("[data-roster-edit]", dialog);
    const closeBtn = $("[data-close-roster]", dialog);
    let lastTrigger = null;
    let currentMessage = "";

    function validate() {
      let valid = true;
      let firstInvalid = null;
      const checks = [
        { id: "r-name", key: "r-name", ok: $("#r-name", form).value.trim().length >= 2, msg: "Enter your name." },
        { id: "r-phone", key: "r-phone", ok: digits($("#r-phone", form).value).length >= 7, msg: "Enter a phone number with at least 7 digits." },
        { id: "r-trade", key: "r-trade", ok: $("#r-trade", form).value !== "", msg: "Choose your main trade." },
        { id: "r-area", key: "r-area", ok: $("#r-area", form).value.trim().length >= 2, msg: "Tell us the area you cover." },
      ];
      checks.forEach(({ id, key, ok, msg }) => {
        const field = $("#" + id, form);
        if (!ok) {
          valid = false;
          setError(key, msg, field);
          if (!firstInvalid) firstInvalid = field;
        } else {
          setError(key, "", field);
        }
      });
      if (!valid && firstInvalid) firstInvalid.focus();
      return valid;
    }

    function buildMessage() {
      const name = $("#r-name", form).value.trim();
      const phone = $("#r-phone", form).value.trim();
      const trade = $("#r-trade", form).value;
      const area = $("#r-area", form).value.trim();
      const type = $("#r-type", form).value;
      const availability = $("#r-availability", form).value;
      const notes = $("#r-notes", form).value.trim();
      const lines = [
        "Hi Cartel Construction Agency, I'd like to join the roster.",
        "",
        `Name: ${name}`,
        `I am: ${type}`,
        `Main trade: ${trade}`,
        `Area covered: ${area}`,
        `Availability: ${availability}`,
        `Phone: ${phone}`,
      ];
      if (notes) lines.push(`Experience: ${notes}`);
      return lines.join("\n");
    }

    function showResult(message) {
      currentMessage = message;
      resultMessage.textContent = message;
      resultWa.setAttribute("href", waLink(message));
      form.hidden = true;
      result.hidden = false;
      if (resultTitle) window.setTimeout(() => resultTitle.focus({ preventScroll: true }), 50);
      const panel = $(".brief-dialog__panel", dialog);
      if (panel) panel.scrollTop = 0;
    }

    function closeDialog() {
      if (dialog.open) dialog.close();
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-roster]");
      if (!trigger) return;
      event.preventDefault();
      lastTrigger = trigger;
      form.reset();
      clearErrorsIn(form);
      result.hidden = true;
      form.hidden = false;
      currentMessage = "";
      if (typeof dialog.showModal === "function") dialog.showModal();
      const first = $("#r-name", form);
      if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 120);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeDialog);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", () => {
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        window.setTimeout(() => lastTrigger.focus({ preventScroll: true }), 30);
      }
    });

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.id && target.id.startsWith("r-")) setError(target.id, "", target);
    });
    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.id && target.id.startsWith("r-")) setError(target.id, "", target);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validate()) return;
      showResult(buildMessage());
    });

    resultWa.addEventListener("click", (event) => {
      if (CONFIG.demoMode) {
        event.preventDefault();
        showToast("Demo build: add the real WhatsApp number in script.js to open WhatsApp.");
      }
    });

    copyBtn.addEventListener("click", () => {
      if (!currentMessage) return;
      copyText(currentMessage, () => showToast("Roster note copied."));
    });

    editBtn.addEventListener("click", () => {
      result.hidden = true;
      form.hidden = false;
      const name = $("#r-name", form);
      if (name) window.setTimeout(() => name.focus({ preventScroll: true }), 60);
    });
  }

  /* ---------- The Site File (email capture) ---------- */
  function initNewsletter() {
    const form = $("[data-newsletter-form]");
    if (!form) return;
    const card = $("[data-newsletter-card]");
    const success = $("[data-newsletter-success]", card);
    const successTitle = $("[data-newsletter-title]", success);
    const successMessage = $("[data-newsletter-message]", success);
    const resetBtn = $("[data-newsletter-reset]", success);
    const email = $("#n-email", form);
    const consent = $("#n-consent", form);
    const honeypot = $("#n-company", form);
    const interest = $("#n-interest", form);
    const submitBtn = $('button[type="submit"]', form);
    let submitting = false;

    function showSuccess(title, message) {
      successTitle.textContent = title;
      successMessage.textContent = message;
      form.hidden = true;
      success.hidden = false;
      window.setTimeout(() => successTitle.focus({ preventScroll: true }), 50);
    }

    function validate() {
      let valid = true;
      if (!isEmail(email.value)) {
        setError("n-email", "Enter a valid email address.", email);
        valid = false;
      } else {
        setError("n-email", "", email);
      }
      if (!consent.checked) {
        setError("n-consent", "Please tick the box so we know you're happy to receive the email.");
        valid = false;
      } else {
        setError("n-consent", "");
      }
      if (!valid) {
        const first = !isEmail(email.value) ? email : consent;
        first.focus();
      }
      return valid;
    }

    form.addEventListener("input", (event) => {
      if (event.target === email) setError("n-email", "", email);
    });
    consent.addEventListener("change", () => {
      if (consent.checked) setError("n-consent", "");
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting) return;

      // Honeypot: silently show success without sending or storing anything
      if (honeypot && honeypot.value.trim() !== "") {
        showSuccess("Demo sign-up complete.", "This preview did not send or store your email. Add your email tool endpoint in script.js to start collecting real sign-ups.");
        return;
      }
      if (!validate()) return;

      const payload = {
        email: email.value.trim(),
        interest: interest ? interest.value : "General",
        consent: true,
        source: "the-site-file",
        page: "/",
        submittedAt: new Date().toISOString(),
      };

      if (CONFIG.newsletterEndpoint && !CONFIG.demoMode) {
        submitting = true;
        if (submitBtn) submitBtn.disabled = true;
        try {
          const body = CONFIG.newsletterAccessKey
            ? { ...payload, access_key: CONFIG.newsletterAccessKey }
            : payload;
          const response = await fetch(CONFIG.newsletterEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(body),
          });
          if (!response.ok) throw new Error(`Request failed: ${response.status}`);
          showSuccess("You're on the list.", "Check your inbox to confirm your subscription. The next Site File will land when there's something worth saying.");
        } catch (error) {
          showToast("That didn't go through. Check your connection and try again.");
        } finally {
          submitting = false;
          if (submitBtn) submitBtn.disabled = false;
        }
      } else {
        showSuccess("Demo sign-up complete.", "This preview did not send or store your email. Add your email tool endpoint in script.js to start collecting real sign-ups.");
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        clearErrorsIn(form);
        success.hidden = true;
        form.hidden = false;
        window.setTimeout(() => email.focus({ preventScroll: true }), 50);
      });
    }
  }

  /* ---------- Scroll reveals ---------- */
  function initReveals() {
    if (!hasGSAP || !hasScrollTrigger || reducedMotion) {
      root.classList.add("no-gsap");
      return;
    }
    const gsap = window.gsap;
    const elements = $$("[data-reveal]");
    if (!elements.length) return;

    elements.forEach((el) => {
      gsap.fromTo(el, { opacity: 0, y: 24 }, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initContactLinks();
    initSmoothScroll();
    initHeader();
    initHeroMotion();
    initHandover();
    initWays();
    initWork();
    initCaseDialogs();
    initBriefDialog();
    initRosterDialog();
    initNewsletter();
    initReveals();

    if (hasScrollTrigger) {
      window.ScrollTrigger.config({ ignoreMobileResize: true });
      window.addEventListener("load", () => window.ScrollTrigger.refresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => window.ScrollTrigger.refresh());
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
