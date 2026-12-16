/* Site Showreel — small progressive enhancements, no dependencies. */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------------------------------------------------------------------
     Header background once the page leaves the top
     --------------------------------------------------------------------- */
  const header = $("[data-top]");
  let headerRaf = null;

  function updateHeader() {
    headerRaf = null;
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  if (header) {
    updateHeader();
    window.addEventListener(
      "scroll",
      () => {
        if (!headerRaf) headerRaf = requestAnimationFrame(updateHeader);
      },
      { passive: true }
    );
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------------------------------------------------------------------
     Scroll reveals — content is only hidden once this script is running
     --------------------------------------------------------------------- */
  const revealEls = $$(".reveal");

  function revealAll() {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealAll();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", (event) => {
      if (event.matches) revealAll();
    });
  }

  /* ---------------------------------------------------------------------
     Hero stack — gentle pointer parallax on a fine pointer, motion allowed
     --------------------------------------------------------------------- */
  const stack = $("[data-stack]");

  if (stack && finePointer.matches && !reduceMotion.matches) {
    let raf = null;
    let tx = 0;
    let ty = 0;

    const paint = () => {
      raf = null;
      stack.style.setProperty("--px", tx.toFixed(3));
      stack.style.setProperty("--py", ty.toFixed(3));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        const r = stack.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        ty = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        schedule();
      },
      { passive: true }
    );

    const reset = () => {
      tx = 0;
      ty = 0;
      schedule();
    };

    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
  }

  /* ---------------------------------------------------------------------
     Card cursor badge — follows the pointer over each demo thumbnail
     --------------------------------------------------------------------- */
  const cards = $$(".card");

  cards.forEach((card) => {
    const media = $(".card__media", card);
    if (!media) return;

    const moveBadge = (event) => {
      if (!finePointer.matches) return;
      const r = media.getBoundingClientRect();
      media.style.setProperty("--cx", `${event.clientX - r.left}px`);
      media.style.setProperty("--cy", `${event.clientY - r.top}px`);
      card.classList.add("is-pointer");
    };

    card.addEventListener("pointermove", moveBadge);
    card.addEventListener("pointerenter", moveBadge);
    card.addEventListener("pointerleave", () => card.classList.remove("is-pointer"));
    card.addEventListener("pointercancel", () => card.classList.remove("is-pointer"));
    card.addEventListener("blur", () => card.classList.remove("is-pointer"));
  });

  window.addEventListener(
    "scroll",
    () => {
      cards.forEach((card) => card.classList.remove("is-pointer"));
    },
    { passive: true }
  );
})();
