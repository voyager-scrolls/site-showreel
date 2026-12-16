"use strict";

/*
  Cartel Constructions — v3 "Night Shift"
  ----------------------------------------
  Change CONFIG below before going live.
  Set demoMode to false after adding the real WhatsApp number, social links
  and (optionally) a newsletter endpoint.
*/

document.documentElement.classList.add("js");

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

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WA_DEMO_MESSAGE = "Demo build: add the crew’s real WhatsApp number in script.js to open WhatsApp.";

function showToast(message) {
  const toast = $("[data-toast]");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 5200);
}

function setMenu(open) {
  const toggle = $("[data-menu-toggle]");
  const label = $("[data-menu-label]");

  document.body.classList.toggle("nav-open", open);
  if (toggle) toggle.setAttribute("aria-expanded", String(open));
  if (label) label.textContent = open ? "Close" : "Menu";
}

/* --------------------------------------------------------------------------
   Contact + social links
   -------------------------------------------------------------------------- */

function initContactLinks() {
  const cleanPhone = CONFIG.phone.replace(/[^\d+]/g, "");

  $$("[data-phone]").forEach((link) => {
    link.setAttribute("href", `tel:${cleanPhone}`);
    if (!link.querySelector("svg, span") && /^\+?[\d\s()-]+$/.test(link.textContent.trim())) {
      link.textContent = CONFIG.phone;
    }
  });

  $$("[data-email]").forEach((link) => {
    link.setAttribute("href", `mailto:${CONFIG.email}`);
    link.textContent = CONFIG.email;
  });

  $$("[data-wa]").forEach((link) => {
    const message = link.dataset.waMessage || "Hi Cartel Constructions, I would like a quote.";
    link.setAttribute("href", `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`);

    if (link.dataset.social === "whatsapp") return;

    if (!link.hasAttribute("target")) link.setAttribute("target", "_blank");
    if (!link.hasAttribute("rel")) link.setAttribute("rel", "noopener");

    link.addEventListener("click", (event) => {
      if (CONFIG.demoMode) {
        event.preventDefault();
        showToast(WA_DEMO_MESSAGE);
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
    if (platform === "whatsapp") return;

    const url = (CONFIG.social && CONFIG.social[platform]) || "";
    const placeholder = !url || url === "#" || url.includes("your-");
    const blocked = CONFIG.demoMode || placeholder;
    const label = labels[platform] || platform;

    if (!blocked) {
      link.setAttribute("href", url);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }

    link.addEventListener("click", (event) => {
      if (blocked) {
        event.preventDefault();
        showToast(`Demo link: add the crew’s real ${label} page URL in script.js.`);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Header + mobile menu
   -------------------------------------------------------------------------- */

function initHeader() {
  const header = $("[data-header]");
  const toggle = $("[data-menu-toggle]");
  const nav = $("[data-nav]");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      setMenu(!document.body.classList.contains("nav-open"));
    });

    $$("a", nav).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("[data-open-quote]")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.matchMedia("(min-width: 1021px)").addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
}

function initHero() {
  const hero = $(".hero");
  const img = $("[data-hero-img]");
  if (!hero || !img || reduceMotion.matches) return;

  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    if (y <= hero.offsetHeight + 120) {
      img.style.setProperty("--hero-shift", `${(y * 0.14).toFixed(1)}px`);
    }
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* --------------------------------------------------------------------------
   Reveals
   -------------------------------------------------------------------------- */

function initReveals() {
  const elements = $$(".reveal");
  if (!elements.length) return;

  // Small, purposeful stagger inside grouped elements.
  $$(".steps .step").forEach((el, index) => el.style.setProperty("--d", `${index * 80}ms`));
  $$(".figures .figure").forEach((el, index) => el.style.setProperty("--d", `${index * 90}ms`));
  $$(".follow__grid .follow-card").forEach((el, index) => el.style.setProperty("--d", `${index * 55}ms`));

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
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

  elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   Capabilities accordion + image preview
   -------------------------------------------------------------------------- */

function initCapabilities() {
  const items = $$(".cap");
  if (!items.length) return;

  const layers = $$("[data-preview]");
  const previewIndexEl = $("[data-preview-index]");
  const previewNameEl = $("[data-preview-name]");
  const previewHint = $(".cap-preview__hint");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");

  let activeLayer = 0;
  let currentPreview = -1;

  const serviceName = (item) => item.dataset.service || $(".cap__name", item)?.textContent.trim() || "";

  const setItemOpen = (item, open) => {
    const head = $(".cap__head", item);
    const panel = $(".cap__panel", item);
    item.classList.toggle("is-open", open);
    if (head) head.setAttribute("aria-expanded", String(open));
    if (panel) panel.inert = !open;
  };

  const setPreview = (index) => {
    if (index === currentPreview) return;
    currentPreview = index;
    const item = items[index];

    if (layers.length === 2) {
      const next = layers[1 - activeLayer];
      next.src = item.dataset.image;
      layers[activeLayer].classList.remove("is-active");
      next.classList.add("is-active");
      activeLayer = 1 - activeLayer;
    }

    if (previewIndexEl) previewIndexEl.textContent = String(index + 1).padStart(2, "0");
    if (previewNameEl) previewNameEl.textContent = serviceName(item);

    if (previewHint) {
      previewHint.textContent = canHover.matches
        ? "Hover a trade to preview it. Click to open the details."
        : "Tap a trade to open its details.";
    }
  };

  // Sync the initial open/closed state with the markup.
  items.forEach((item) => {
    const isOpen = item.classList.contains("is-open");
    setItemOpen(item, isOpen);
  });

  items.forEach((item, index) => {
    const head = $(".cap__head", item);
    if (!head) return;

    head.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");

      if (willOpen) {
        items.forEach((other) => {
          if (other !== item && other.classList.contains("is-open")) setItemOpen(other, false);
        });
      }

      setItemOpen(item, willOpen);
      setPreview(index);
    });

    head.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") setPreview(index);
    });

    head.addEventListener("focus", () => setPreview(index));
  });

  setPreview(0);

  // Warm the preview images once the page is idle so swaps feel instant.
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      items.forEach((item) => {
        const img = new Image();
        img.src = item.dataset.image;
      });
    }, 900);
  });
}

/* --------------------------------------------------------------------------
   Dock scroll-spy
   -------------------------------------------------------------------------- */

function initDockSpy() {
  const links = $$("[data-dock-link]");
  if (!links.length || !("IntersectionObserver" in window)) return;

  const sections = links
    .map((link) => document.getElementById(link.dataset.dockLink))
    .filter(Boolean);

  if (!sections.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const on = link.dataset.dockLink === id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   Newsletter (The Site Brief)
   -------------------------------------------------------------------------- */

function initNewsletter() {
  const form = $("[data-newsletter-form]");
  if (!form) return;

  const wrap = form.closest(".brief__form-wrap") || form.parentElement;
  const success = $("[data-newsletter-success]", wrap);
  const successTitle = success ? $("[data-newsletter-title]", success) : null;
  const successMessage = success ? $("[data-newsletter-message]", success) : null;
  const resetButton = success ? $("[data-newsletter-reset]", success) : null;
  const emailInput = form.elements.email;
  const consentInput = form.elements.consent;
  const interestInput = form.elements.interest;
  const honeypot = form.elements.company;
  const emailError = $('[data-nl-error="email"]', wrap);
  const consentError = $('[data-nl-error="consent"]', wrap);
  const submitButton = $('button[type="submit"]', form);
  const submitLabel = submitButton ? submitButton.textContent : "";
  const liveMode = Boolean(CONFIG.newsletterEndpoint) && !CONFIG.demoMode;

  const clearError = (input, errorNode) => {
    if (input) input.removeAttribute("aria-invalid");
    if (errorNode) errorNode.textContent = "";
  };

  const setError = (input, errorNode, message) => {
    if (input) input.setAttribute("aria-invalid", "true");
    if (errorNode) errorNode.textContent = message;
  };

  const showSuccess = (live) => {
    if (successTitle) {
      successTitle.textContent = live ? "You’re on the list." : "Demo sign-up complete.";
      successTitle.setAttribute("tabindex", "-1");
    }
    if (successMessage) {
      successMessage.textContent = live
        ? "Your request has been received. If your email tool uses double opt-in, click the confirmation link in your inbox to finish."
        : "This preview did not send or store your email. Add your email tool or form endpoint in script.js to start collecting real sign-ups.";
    }
    form.hidden = true;
    if (success) {
      success.hidden = false;
      window.setTimeout(() => successTitle?.focus({ preventScroll: true }), 40);
    }
  };

  emailInput.addEventListener("input", () => clearError(emailInput, emailError));
  consentInput.addEventListener("change", () => clearError(consentInput, consentError));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    let valid = true;

    clearError(emailInput, emailError);
    clearError(consentInput, consentError);

    if (!EMAIL_RE.test(email)) {
      setError(emailInput, emailError, "Enter an email address like you@example.com.");
      valid = false;
    }

    if (!consentInput.checked) {
      setError(consentInput, consentError, "Tick the box so we know you’re happy to receive The Site Brief.");
      valid = false;
    }

    if (!valid) {
      const firstInvalid = $('[aria-invalid="true"]', form);
      firstInvalid?.focus();
      return;
    }

    // Honeypot: bots fill hidden fields; quietly ignore.
    if (honeypot && honeypot.value.trim()) {
      showSuccess(false);
      return;
    }

    const payload = {
      email,
      interest: interestInput ? interestInput.value : "",
      consent: true,
      source: "v3-site-brief",
      page: "/v3/",
      submittedAt: new Date().toISOString(),
    };

    if (CONFIG.newsletterAccessKey) payload.access_key = CONFIG.newsletterAccessKey;

    if (!liveMode) {
      showSuccess(false);
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Subscribing…";
    }

    try {
      const response = await fetch(CONFIG.newsletterEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Sign-up failed (${response.status})`);
      showSuccess(true);
    } catch (error) {
      showToast("Could not sign you up just now. Please try again or WhatsApp us.");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = submitLabel;
      }
    }
  });

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      if (success) success.hidden = true;
      form.hidden = false;
      form.reset();
      clearError(emailInput, emailError);
      clearError(consentInput, consentError);
      emailInput.focus();
    });
  }
}

/* --------------------------------------------------------------------------
   Quote drawer
   -------------------------------------------------------------------------- */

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
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  }
}

function initQuoteDrawer() {
  const dialog = $("#quote-drawer");
  if (!dialog) return;

  const form = $("[data-quote-form]", dialog);
  const result = $("[data-quote-result]", dialog);
  const resultTitle = $("[data-result-title]", dialog);
  const resultText = $("[data-result-text]", dialog);
  const resultNote = $("[data-result-note]", dialog);
  const resultWa = $("[data-result-wa]", dialog);
  const copyButton = $("[data-copy-result]", dialog);
  const editButton = $("[data-edit-quote]", dialog);
  const closeButton = $("[data-close-quote]", dialog);
  const drawerBody = $(".drawer__body", dialog);
  const serviceInputs = $$('input[name="services"]', form);

  let lastTrigger = null;
  let lastMessage = "";

  const errorFor = (key) => $(`[data-error-for="${key}"]`, form);

  const clearFieldError = (key) => {
    const input = form.elements[key];
    if (input) input.removeAttribute("aria-invalid");
    const error = errorFor(key);
    if (error) error.textContent = "";
  };

  const setFieldError = (key, message) => {
    const input = form.elements[key];
    if (input) input.setAttribute("aria-invalid", "true");
    const error = errorFor(key);
    if (error) error.textContent = message;
  };

  const clearAllErrors = () => {
    $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
    $$("[data-error-for]", form).forEach((el) => {
      el.textContent = "";
    });
  };

  const checkedServices = () => serviceInputs.filter((input) => input.checked).map((input) => input.value);

  const setSelectedServices = (names) => {
    serviceInputs.forEach((input) => {
      input.checked = names.includes(input.value);
    });
  };

  const showForm = () => {
    result.hidden = true;
    form.hidden = false;
    if (drawerBody) drawerBody.scrollTop = 0;
  };

  const validate = () => {
    let valid = true;
    clearAllErrors();

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const email = form.elements.email.value.trim();
    const area = form.elements.area.value.trim();

    if (!name) {
      setFieldError("name", "Tell us your name.");
      valid = false;
    }

    if (phone.replace(/\D/g, "").length < 7) {
      setFieldError("phone", "Enter a number we can reach you on.");
      valid = false;
    }

    if (email && !EMAIL_RE.test(email)) {
      setFieldError("email", "Enter an email address like you@example.com, or leave it blank.");
      valid = false;
    }

    if (!area) {
      setFieldError("area", "Tell us the suburb or area.");
      valid = false;
    }

    if (!checkedServices().length) {
      const error = errorFor("services");
      if (error) error.textContent = "Pick at least one trade, or choose “Something else”.";
      valid = false;
    }

    if (!valid) {
      const firstInvalid = $('[aria-invalid="true"]', form) || $('input[name="services"]', form);
      firstInvalid?.focus();
    }

    return valid;
  };

  const buildMessage = () => {
    const services = checkedServices();
    const lines = [
      "Hi Cartel Constructions, I would like a quote.",
      "",
      `Name: ${form.elements.name.value.trim()}`,
      `Phone: ${form.elements.phone.value.trim()}`,
    ];

    const email = form.elements.email.value.trim();
    if (email) lines.push(`Email: ${email}`);

    lines.push(
      `Area: ${form.elements.area.value.trim()}`,
      `Property: ${form.elements.property.value}`,
      `Work: ${services.join(", ")}`
    );

    const notes = form.elements.notes.value.trim();
    if (notes) lines.push(`Details: ${notes}`);

    return lines.join("\n");
  };

  const openDrawer = (trigger, services) => {
    lastTrigger = trigger || document.activeElement;
    setMenu(false);
    clearAllErrors();
    showForm();
    setSelectedServices(services);
    lastMessage = "";

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    document.body.classList.add("drawer-open");

    window.setTimeout(() => {
      const firstChecked = $('input[name="services"]:checked', form);
      const target = firstChecked || form.elements.name;
      target?.focus({ preventScroll: true });
      if (drawerBody) drawerBody.scrollTop = 0;
    }, 70);
  };

  const closeDrawer = () => {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    document.body.classList.remove("drawer-open");
  };

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-quote]");
    if (!trigger) return;
    event.preventDefault();

    let services = [];
    if (trigger.dataset.services) {
      services = trigger.dataset.services.split("|").map((item) => item.trim()).filter(Boolean);
    } else if (trigger.dataset.service) {
      services = [trigger.dataset.service];
    }

    openDrawer(trigger, services);
  });

  closeButton?.addEventListener("click", closeDrawer);

  // Clicking the backdrop (the dialog element itself) closes the drawer.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDrawer();
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("drawer-open");
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  // Clear errors as the user fixes fields.
  ["name", "phone", "email", "area", "property", "notes"].forEach((key) => {
    const input = form.elements[key];
    if (!input) return;
    const handler = () => clearFieldError(key);
    input.addEventListener("input", handler);
    input.addEventListener("change", handler);
  });

  serviceInputs.forEach((input) => {
    input.addEventListener("change", () => {
      const error = errorFor("services");
      if (error) error.textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;

    lastMessage = buildMessage();
    if (resultText) resultText.textContent = lastMessage;

    if (resultTitle) {
      resultTitle.textContent = "Ready to send.";
      resultTitle.setAttribute("tabindex", "-1");
    }

    if (resultNote) {
      resultNote.textContent = CONFIG.demoMode
        ? "Demo build: WhatsApp is not connected yet. Copy the message to test the flow, or add the crew’s number in script.js."
        : "WhatsApp should open in a new tab. If it does not, copy the message and send it manually.";
    }

    form.hidden = true;
    result.hidden = false;
    if (drawerBody) drawerBody.scrollTop = 0;

    if (!CONFIG.demoMode) {
      const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lastMessage)}`;
      window.open(url, "_blank", "noopener");
    }

    window.setTimeout(() => resultTitle?.focus({ preventScroll: true }), 80);
  });

  resultWa?.addEventListener("click", () => {
    if (CONFIG.demoMode) {
      showToast(WA_DEMO_MESSAGE);
      return;
    }
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lastMessage)}`;
    window.open(url, "_blank", "noopener");
  });

  copyButton?.addEventListener("click", async () => {
    if (!lastMessage) return;
    const copied = await copyText(lastMessage);
    showToast(copied ? "Job card copied. Paste it into WhatsApp." : "Could not copy. Select the message and copy it manually.");
  });

  editButton?.addEventListener("click", () => {
    result.hidden = true;
    form.hidden = false;
    if (drawerBody) drawerBody.scrollTop = 0;
    form.elements.name?.focus({ preventScroll: true });
  });
}

initContactLinks();
initSocialLinks();
initHeader();
initHero();
initReveals();
initCapabilities();
initDockSpy();
initNewsletter();
initQuoteDrawer();
