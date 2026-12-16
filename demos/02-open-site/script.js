"use strict";

document.documentElement.classList.add("js");

/*
  Cartel Constructions — Version 02 "Open Site"
  ------------------------------------------------------------
  ##### EDIT THIS BLOCK BEFORE GOING LIVE #####

  WhatsApp number: international format, digits only (no + or spaces).
  demoMode: true intercepts WhatsApp, social and email actions so you can
  preview the whole flow without sending anything. Set to false when live.
  social: paste your real page URLs. Empty = link stays disabled.
  newsletterEndpoint: Formspree / Web3Forms / your own handler URL.
    - Formspree: https://formspree.io/f/yourFormId
    - Web3Forms: https://api.web3forms.com/submit + newsletterAccessKey
  Prefer a dedicated email tool (MailerLite, Brevo, Mailchimp): connect its
  embedded form or automation, or point newsletterEndpoint at a handler that
  subscribes the address and triggers double opt-in.
*/

const CONFIG = {
  whatsapp: "263780000000",
  phone: "+263 78 000 0000",
  email: "hello@cartelconstructions.co.zw",
  demoMode: true,
  social: {
    facebook: "https://www.facebook.com/your-page",
    instagram: "https://www.instagram.com/your-handle",
    tiktok: "https://www.tiktok.com/@your-handle",
  },
  newsletterEndpoint: "",
  newsletterAccessKey: "",
};

const DEFAULT_WA_MESSAGE = "Hi Cartel Constructions, I would like a quote.";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const scrollBehavior = () => (reducedMotion.matches ? "auto" : "smooth");

/* ---------- Feedback ---------- */

function showToast(message) {
  const toast = $("[data-toast]");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 5400);
}

/* ---------- Contact links, social links, year ---------- */

function initContactLinks() {
  const cleanPhone = CONFIG.phone.replace(/[^\d+]/g, "");

  $$("[data-phone]").forEach((link) => {
    link.setAttribute("href", `tel:${cleanPhone}`);
  });

  $$("[data-email]").forEach((link) => {
    link.setAttribute("href", `mailto:${CONFIG.email}`);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(link.textContent.trim())) {
      link.textContent = CONFIG.email;
    }
  });

  $$("[data-wa]").forEach((link) => {
    const message = link.dataset.waMessage || DEFAULT_WA_MESSAGE;
    link.setAttribute("href", `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`);
    if (!link.hasAttribute("target")) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
    }

    link.addEventListener("click", (event) => {
      if (CONFIG.demoMode) {
        event.preventDefault();
        showToast("Demo build: add the crew’s real WhatsApp number in script.js to open WhatsApp.");
      }
    });
  });

  $$("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
}

function initSocialLinks() {
  const labels = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };

  $$("[data-social]").forEach((link) => {
    const platform = link.dataset.social;
    const url = CONFIG.social[platform];

    if (url) {
      link.setAttribute("href", url);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
    }

    link.addEventListener("click", (event) => {
      if (CONFIG.demoMode || !url) {
        event.preventDefault();
        showToast(`Demo link: add the crew’s real ${labels[platform] || "social"} page URL in script.js.`);
      }
    });
  });
}

/* ---------- Header & mobile menu ---------- */

function initMenu() {
  const header = $("[data-header]");
  const toggle = $("[data-menu-toggle]");
  const nav = $("[data-nav]");
  const label = $("[data-menu-label]");
  const desktop = window.matchMedia("(min-width: 1001px)");

  if (!toggle || !nav) return;

  const closeMenu = () => {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
    if (label) label.textContent = "Menu";
  };

  toggle.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (label) label.textContent = isOpen ? "Close" : "Menu";
  });

  $$("a", nav).forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
      closeMenu();
      toggle.focus();
    }
  });

  desktop.addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
}

/* ---------- Hero photo collage: gentle pointer parallax ---------- */

function initCollage() {
  const stage = $("[data-collage]");
  const cards = $$("[data-float]", stage);
  if (!stage || !cards.length || reducedMotion.matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  let frame = null;
  let targetX = 0;
  let targetY = 0;

  const apply = () => {
    frame = null;
    cards.forEach((card) => {
      const factor = Number(card.dataset.float) || 1;
      card.style.setProperty("--float-x", `${(targetX * 16 * factor).toFixed(2)}px`);
      card.style.setProperty("--float-y", `${(targetY * 12 * factor).toFixed(2)}px`);
    });
  };

  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width - 0.5;
    targetY = (event.clientY - rect.top) / rect.height - 0.5;
    if (!frame) frame = window.requestAnimationFrame(apply);
  });

  stage.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
    if (!frame) frame = window.requestAnimationFrame(apply);
  });
}

/* ---------- Scroll reveals (used sparingly) ---------- */

function initReveals() {
  const items = $$(".reveal");
  if (!items.length) return;

  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  items.forEach((item) => observer.observe(item));
}

/* ---------- Services accordion ---------- */

function initAccordion() {
  const items = $$("[data-service-item]");
  if (!items.length) return;

  const setState = (item, open) => {
    const trigger = $(".service__trigger", item);
    const panel = $(".service__panel", item);
    item.classList.toggle("is-open", open);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
    if (panel) panel.inert = !open;
  };

  items.forEach((item) => {
    setState(item, item.classList.contains("is-open"));
  });

  items.forEach((item) => {
    const trigger = $(".service__trigger", item);
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      items.forEach((other) => {
        if (other !== item) setState(other, false);
      });
      setState(item, willOpen);
    });
  });
}

/* ---------- Work rail: scroll, buttons, drag, counter ---------- */

function initWorkRail() {
  const rail = $("[data-work-rail]");
  if (!rail) return;

  const prev = $("[data-work-prev]");
  const next = $("[data-work-next]");
  const current = $("[data-work-current]");
  const projects = $$(".project", rail);
  const count = projects.length;
  if (!count) return;

  const step = () => {
    if (projects.length > 1) {
      return projects[1].offsetLeft - projects[0].offsetLeft;
    }
    return projects[0].offsetWidth;
  };

  const sync = () => {
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const x = Math.max(0, Math.min(rail.scrollLeft, max));
    const gap = step();
    let index = gap > 0 ? Math.round(x / gap) : 0;

    if (max > 0 && x >= max - 4) index = count - 1;
    index = Math.max(0, Math.min(index, count - 1));

    if (current) current.textContent = String(index + 1).padStart(2, "0");
    if (prev) prev.disabled = x <= 2;
    if (next) next.disabled = x >= max - 2;
  };

  const scrollByStep = (direction) => {
    rail.scrollBy({ left: direction * step(), behavior: scrollBehavior() });
  };

  if (prev) prev.addEventListener("click", () => scrollByStep(-1));
  if (next) next.addEventListener("click", () => scrollByStep(1));

  let ticking = false;
  rail.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        sync();
        ticking = false;
      });
    },
    { passive: true }
  );

  // Keyboard arrows when the rail is focused
  rail.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByStep(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByStep(-1);
    }
  });

  // Mouse drag-to-scroll (touch devices scroll natively)
  let pointerDown = false;
  let dragged = false;
  let startX = 0;
  let startLeft = 0;

  rail.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    pointerDown = true;
    dragged = false;
    startX = event.clientX;
    startLeft = rail.scrollLeft;
  });

  rail.addEventListener("pointermove", (event) => {
    if (!pointerDown) return;
    const delta = event.clientX - startX;
    if (!dragged && Math.abs(delta) < 6) return;
    if (!dragged) {
      dragged = true;
      rail.classList.add("is-dragging");
    }
    rail.scrollLeft = startLeft - delta;
  });

  const endDrag = () => {
    if (!pointerDown) return;
    pointerDown = false;
    rail.classList.remove("is-dragging");
    if (dragged) {
      rail.dataset.justDragged = "true";
      window.setTimeout(() => {
        delete rail.dataset.justDragged;
      }, 60);
    }
  };

  rail.addEventListener("pointerup", endDrag);
  rail.addEventListener("pointercancel", endDrag);
  rail.addEventListener("pointerleave", endDrag);

  rail.addEventListener(
    "click",
    (event) => {
      if (rail.dataset.justDragged === "true") {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );

  window.addEventListener("resize", sync);
  rail.scrollLeft = 0;
  sync();
}

/* ---------- Quote drawer ---------- */

function initQuoteDrawer() {
  const drawer = $("#quote-drawer");
  const form = $("[data-quote-form]");
  if (!drawer || !form || typeof drawer.showModal !== "function") return;

  const result = $("[data-quote-result]");
  const resultTitle = $("[data-result-title]");
  const resultText = $("[data-result-text]");
  const resultNote = $("[data-result-note]");
  const resultWa = $("[data-result-wa]");
  const copyButton = $("[data-copy-result]");
  const editButton = $("[data-edit-quote]");
  const closeButton = $("[data-close-quote]");
  const title = $("#drawer-title");

  let lastTrigger = null;
  let currentMessage = "";

  const serviceInputs = () => $$('input[name="services"]', form);

  const clearFieldError = (field) => {
    if (field.name === "services") {
      const error = $('[data-error-for="services"]', form);
      if (error) error.textContent = "";
      return;
    }
    field.removeAttribute("aria-invalid");
    const error = $(`[data-error-for="${field.name}"]`, form);
    if (error) error.textContent = "";
  };

  const setFieldError = (field, message) => {
    field.setAttribute("aria-invalid", "true");
    const error = $(`[data-error-for="${field.name}"]`, form);
    if (error) error.textContent = message;
  };

  const clearAllErrors = () => {
    $$("input, select, textarea", form).forEach((field) => {
      if (field.name !== "services") {
        field.removeAttribute("aria-invalid");
        const error = $(`[data-error-for="${field.name}"]`, form);
        if (error) error.textContent = "";
      }
    });
    const serviceError = $('[data-error-for="services"]', form);
    if (serviceError) serviceError.textContent = "";
  };

  const showForm = () => {
    if (result) result.hidden = true;
    form.hidden = false;
  };

  const selectTriggerServices = (trigger) => {
    const single = trigger.dataset.service;
    const multiple = trigger.dataset.services;
    if (!single && !multiple) return;

    const wanted = (multiple ? multiple.split("|") : [single]).map((item) => item.trim());
    serviceInputs().forEach((input) => {
      input.checked = wanted.includes(input.value);
    });
    clearFieldError(serviceInputs()[0] || form);
  };

  const openDrawer = (trigger) => {
    lastTrigger = trigger || document.activeElement;
    selectTriggerServices(trigger || { dataset: {} });
    clearAllErrors();
    showForm();
    if (!drawer.open) drawer.showModal();

    window.setTimeout(() => {
      const firstChecked = $('input[name="services"]:checked', form);
      const firstService = serviceInputs()[0];
      const target = firstChecked || firstService || $("#q-name", form);
      if (target) target.focus({ preventScroll: false });
    }, 80);
  };

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-quote]");
    if (!trigger) return;
    event.preventDefault();
    openDrawer(trigger);
  });

  if (closeButton) {
    closeButton.addEventListener("click", () => drawer.close());
  }

  drawer.addEventListener("click", (event) => {
    if (event.target === drawer) drawer.close();
  });

  drawer.addEventListener("close", () => {
    if (lastTrigger && typeof lastTrigger.focus === "function" && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  // Clear a field's error as soon as the person edits it
  $$("input, select, textarea", form).forEach((field) => {
    const handler = () => clearFieldError(field);
    field.addEventListener("input", handler);
    field.addEventListener("change", handler);
  });

  const validate = () => {
    let valid = true;
    clearAllErrors();

    const name = $("#q-name", form);
    const phone = $("#q-phone", form);
    const area = $("#q-area", form);
    const email = $("#q-email", form);
    const services = $$('input[name="services"]:checked', form);

    if (!name.value.trim()) {
      setFieldError(name, "Tell us your name.");
      valid = false;
    }

    if (phone.value.replace(/\D/g, "").length < 7) {
      setFieldError(phone, "Enter a number we can reach you on.");
      valid = false;
    }

    if (!area.value.trim()) {
      setFieldError(area, "Tell us the suburb or area.");
      valid = false;
    }

    const emailValue = email.value.trim();
    if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setFieldError(email, "Check the email address, or leave it blank.");
      valid = false;
    }

    if (!services.length) {
      const error = $('[data-error-for="services"]', form);
      if (error) error.textContent = "Pick at least one trade, or choose “Something else”.";
      valid = false;
    }

    if (!valid) {
      const firstInvalid = $('[aria-invalid="true"]', form) || serviceInputs()[0];
      if (firstInvalid) firstInvalid.focus();
    }

    return valid;
  };

  const buildMessage = () => {
    const services = $$('input[name="services"]:checked', form).map((input) => input.value);
    const lines = [
      "Hi Cartel Constructions, I would like a quote.",
      "",
      `Name: ${$("#q-name", form).value.trim()}`,
      `Phone: ${$("#q-phone", form).value.trim()}`,
    ];

    const email = $("#q-email", form).value.trim();
    if (email) lines.push(`Email: ${email}`);

    lines.push(
      `Area: ${$("#q-area", form).value.trim()}`,
      `Property: ${$("#q-property", form).value}`,
      `Work: ${services.join(", ")}`
    );

    const notes = $("#q-notes", form).value.trim();
    if (notes) lines.push(`Details: ${notes}`);

    return lines.join("\n");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;

    currentMessage = buildMessage();
    if (resultText) resultText.textContent = currentMessage;
    if (resultTitle) {
      resultTitle.textContent = "Your job card is ready.";
      resultTitle.setAttribute("tabindex", "-1");
    }

    if (result && resultNote) {
      if (CONFIG.demoMode) {
        resultNote.textContent =
          "Demo build: WhatsApp is not connected yet. Copy the message to test the flow, or add the crew’s number in script.js.";
      } else {
        resultNote.textContent =
          "Check the message, then open WhatsApp to send it. If nothing opens, copy the message and send it manually.";
      }
      form.hidden = true;
      result.hidden = false;
      window.setTimeout(() => resultTitle?.focus({ preventScroll: true }), reducedMotion.matches ? 0 : 80);
    }
  });

  if (resultWa) {
    resultWa.addEventListener("click", () => {
      if (CONFIG.demoMode) {
        showToast("Demo build: add the crew’s real WhatsApp number in script.js to open WhatsApp.");
        return;
      }
      const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(currentMessage)}`;
      window.open(url, "_blank", "noopener");
    });
  }

  if (copyButton && resultText) {
    copyButton.addEventListener("click", async () => {
      const copied = await copyText(resultText.textContent);
      showToast(
        copied
          ? "Job card copied. Paste it into WhatsApp."
          : "Could not copy. Select the message and copy it manually."
      );
    });
  }

  if (editButton) {
    editButton.addEventListener("click", () => {
      showForm();
      const name = $("#q-name", form);
      if (name) name.focus();
    });
  }

  // If a browser doesn't support <dialog>, send people to the contact section instead
  void title;
}

function initQuoteFallback() {
  const drawer = $("#quote-drawer");
  const supported = drawer && typeof drawer.showModal === "function";
  if (supported) return;

  if (drawer) drawer.remove();
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-quote]");
    if (!trigger) return;
    event.preventDefault();
    const wa = $("[data-wa]");
    if (wa) wa.click();
  });
}

/* ---------- Site Notes newsletter ---------- */

function initNewsletter() {
  const form = $("[data-newsletter-form]");
  if (!form) return;

  const wrap = $("[data-news-form-wrap]");
  const success = $("[data-newsletter-success]");
  const successTitle = $("[data-newsletter-title]");
  const successMessage = $("[data-newsletter-message]");
  const reset = $("[data-newsletter-reset]");
  const submit = $('button[type="submit"]', form);

  const email = $("#notes-email", form);
  const consent = $('input[name="consent"]', form);

  const setError = (field, message) => {
    field.setAttribute("aria-invalid", "true");
    const error = $(`[data-error-for="${field.name}"]`, form);
    if (error) error.textContent = message;
  };

  const clearError = (field) => {
    field.removeAttribute("aria-invalid");
    const error = $(`[data-error-for="${field.name}"]`, form);
    if (error) error.textContent = "";
  };

  [email, consent].forEach((field) => {
    field.addEventListener("input", () => clearError(field));
    field.addEventListener("change", () => clearError(field));
  });

  const validate = () => {
    let valid = true;
    clearError(email);
    clearError(consent);

    const value = email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError(email, "Enter an email address like you@example.com.");
      valid = false;
    }

    if (!consent.checked) {
      setError(consent, "Tick the box so we know you’re happy to receive Site Notes.");
      valid = false;
    }

    if (!valid) {
      const first = $('[aria-invalid="true"]', form);
      if (first) first.focus();
    }

    return valid;
  };

  const showSuccess = (isDemo, titleText, messageText) => {
    if (!wrap || !success) return;
    if (successTitle) successTitle.textContent = titleText;
    if (successMessage) successMessage.textContent = messageText;
    success.dataset.demo = isDemo ? "true" : "false";
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: false });
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validate()) return;

    // Honeypot: silently accept bots without sending anything
    const honeypot = $('input[name="company"]', form);
    if (honeypot && honeypot.value.trim()) {
      showSuccess(true, "You’re on the list.", "Look out for the next issue of Site Notes.");
      return;
    }

    const payload = {
      email: email.value.trim(),
      interest: $("#notes-interest", form).value,
      consent: true,
      source: "v2-site-notes",
      page: "/v2/",
      submittedAt: new Date().toISOString(),
    };

    const endpoint = CONFIG.newsletterEndpoint.trim();
    const useLiveEndpoint = Boolean(endpoint) && !CONFIG.demoMode;

    if (!useLiveEndpoint) {
      showSuccess(
        true,
        "Demo sign-up complete.",
        "This preview did not send or store your email. Add your email tool or form endpoint in script.js to start collecting real sign-ups."
      );
      return;
    }

    if (CONFIG.newsletterAccessKey) {
      payload.access_key = CONFIG.newsletterAccessKey;
    }

    const originalLabel = submit ? submit.textContent : "";
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending…";
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`Request failed with ${response.status}`);

      showSuccess(
        false,
        "Almost there.",
        "Check your inbox to confirm your Site Notes subscription. If it doesn’t arrive in a few minutes, look in spam or message us on WhatsApp."
      );
    } catch (error) {
      showToast("We couldn’t save that just now. Check your connection and try again.");
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.textContent = originalLabel;
      }
    }
  });

  if (reset) {
    reset.addEventListener("click", () => {
      if (!success || !wrap) return;
      success.hidden = true;
      form.hidden = false;
      email.value = "";
      consent.checked = false;
      clearError(email);
      clearError(consent);
      email.focus();
    });
  }
}

/* ---------- Clipboard helper ---------- */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (copyError) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }
}

/* ---------- Boot ---------- */

initContactLinks();
initSocialLinks();
initMenu();
initCollage();
initReveals();
initAccordion();
initWorkRail();
initNewsletter();
if ($("#quote-drawer") && typeof $("#quote-drawer").showModal === "function") {
  initQuoteDrawer();
} else {
  initQuoteFallback();
}
