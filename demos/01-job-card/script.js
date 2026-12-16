"use strict";

/*
  Cartel Constructions sample site
  ---------------------------------
  Change CONTACT below before going live.
  Set demoMode to false after adding the real WhatsApp number.
*/

const CONTACT = {
  whatsapp: "263780000000",
  phone: "+263 78 000 0000",
  email: "hello@cartelconstructions.co.zw",
  demoMode: true,
};

const DEFAULT_WA_MESSAGE = "Hi Cartel Constructions, I would like a quote.";
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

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

function initContactLinks() {
  const cleanPhone = CONTACT.phone.replace(/[^\d+]/g, "");

  $$("[data-phone]").forEach((link) => {
    link.setAttribute("href", `tel:${cleanPhone}`);
    if (!link.querySelector("svg, span") && /^\+?[\d\s()-]+$/.test(link.textContent.trim())) {
      link.textContent = CONTACT.phone;
    }
  });

  $$("[data-email]").forEach((link) => {
    link.setAttribute("href", `mailto:${CONTACT.email}`);
    link.textContent = CONTACT.email;
  });

  $$("[data-wa]").forEach((link) => {
    const message = link.dataset.waMessage || DEFAULT_WA_MESSAGE;
    link.setAttribute("href", `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`);
    if (!link.hasAttribute("target")) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
    }

    link.addEventListener("click", (event) => {
      if (CONTACT.demoMode) {
        event.preventDefault();
        showToast("Demo build: add the crew’s real WhatsApp number in script.js to open WhatsApp.");
      }
    });
  });
}

function initMenu() {
  const header = $("[data-header]");
  const toggle = $("[data-menu-toggle]");
  const nav = $("[data-nav]");
  const label = $("[data-menu-label]");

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

  document.addEventListener("click", (event) => {
    if (
      document.body.classList.contains("nav-open") &&
      !nav.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  window.matchMedia("(min-width: 801px)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }
}

function syncPick(input) {
  const label = input.closest(".pick");
  if (label) label.classList.toggle("is-checked", input.checked);
}

function updateSelectedCount() {
  const count = $$('input[name="services"]:checked').length;
  $$("[data-selected-count]").forEach((node) => {
    node.textContent = String(count);
  });
}

function scrollToQuote(focusTarget) {
  const quote = $("#quote");
  if (!quote) return;

  quote.scrollIntoView({
    behavior: prefersReducedMotion.matches ? "auto" : "smooth",
    block: "start",
  });

  if (focusTarget) {
    if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
    window.setTimeout(
      () => focusTarget.focus({ preventScroll: true }),
      prefersReducedMotion.matches ? 0 : 520
    );
  }
}

function checkFormService(value) {
  const input = $$('input[name="services"]').find((item) => item.value === value);
  if (!input) return;
  input.checked = true;
  syncPick(input);
  updateSelectedCount();
}

function initServiceLinks() {
  $$("[data-service-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      checkFormService(link.dataset.serviceLink);
      const quoteTitle = $("#quote h2");
      scrollToQuote(quoteTitle);
    });
  });

  $$("[data-quick-pick]").forEach((button) => {
    button.addEventListener("click", () => {
      const picked = $$("[data-quick-service]:checked").map((input) => input.value);

      if (!picked.length) {
        showToast("Pick a trade first, or write it in the job notes below.");
        scrollToQuote($("#quote h2"));
        return;
      }

      picked.forEach(checkFormService);
      updateSelectedCount();
      scrollToQuote($("#name"));
    });
  });
}

function initPicks() {
  $$(".pick input").forEach((input) => {
    syncPick(input);
    input.addEventListener("change", () => {
      syncPick(input);
      if (input.name === "services") {
        updateSelectedCount();
        clearServiceError();
      }
    });
  });
  updateSelectedCount();
}

function setFieldError(input, message) {
  input.setAttribute("aria-invalid", "true");
  const error = $(`[data-error-for="${input.name}"]`);
  if (error) error.textContent = message;
}

function clearFieldError(input) {
  input.removeAttribute("aria-invalid");
  const error = $(`[data-error-for="${input.name}"]`);
  if (error) error.textContent = "";
}

function clearServiceError() {
  const error = $('[data-error-for="services"]');
  if (error) error.textContent = "";
}

function validateForm(form) {
  let valid = true;
  const name = $("#name", form);
  const phone = $("#phone", form);
  const area = $("#area", form);
  const services = $$('input[name="services"]:checked', form);

  [name, phone, area].forEach((input) => {
    if (input) clearFieldError(input);
  });
  clearServiceError();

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

  if (!services.length) {
    const error = $('[data-error-for="services"]');
    if (error) error.textContent = "Pick at least one trade, or choose “Something else”.";
    valid = false;
  }

  if (!valid) {
    const firstInvalid = $('[aria-invalid="true"]', form) || $('input[name="services"]', form);
    if (firstInvalid) firstInvalid.focus();
  }

  return valid;
}

function buildMessage(form) {
  const services = $$('input[name="services"]:checked', form).map((input) => input.value);
  const lines = [
    "Hi Cartel Constructions, I would like a quote.",
    "",
    `Name: ${$("#name", form).value.trim()}`,
    `Phone: ${$("#phone", form).value.trim()}`,
    `Area: ${$("#area", form).value.trim()}`,
    `Property: ${$("#property", form).value}`,
    `Work: ${services.join(", ")}`,
  ];

  const notes = $("#notes", form).value.trim();
  if (notes) lines.push(`Details: ${notes}`);

  return lines.join("\n");
}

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

function initForm() {
  const form = $("[data-quote-form]");
  if (!form) return;

  const result = $("[data-quote-result]");
  const resultTitle = $("[data-result-title]");
  const resultText = $("[data-result-text]");
  const resultNote = $("[data-result-note]");
  const copyButton = $("[data-copy-result]");

  $$("input, select, textarea", form).forEach((field) => {
    field.addEventListener("input", () => {
      if (field.name !== "services") clearFieldError(field);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateForm(form)) return;

    const message = buildMessage(form);
    if (resultText) resultText.textContent = message;
    if (resultTitle) {
      resultTitle.textContent = "Your job card is ready.";
      resultTitle.setAttribute("tabindex", "-1");
    }

    if (result && resultNote) {
      result.hidden = false;
      if (CONTACT.demoMode) {
        resultNote.textContent =
          "Demo build: WhatsApp is not connected yet. Copy the message to test the flow, or add the crew’s number in script.js.";
      } else {
        resultNote.textContent =
          "WhatsApp should open in a new tab. If it does not, copy the message and send it manually.";
        const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
        window.open(url, "_blank", "noopener");
      }
      window.setTimeout(
        () => resultTitle?.focus({ preventScroll: true }),
        prefersReducedMotion.matches ? 0 : 120
      );
    }
  });

  if (copyButton && resultText) {
    copyButton.addEventListener("click", async () => {
      const copied = await copyText(resultText.textContent);
      showToast(copied ? "Job card copied. Paste it into WhatsApp." : "Could not copy. Select the message and copy it manually.");
    });
  }
}

initContactLinks();
initMenu();
initPicks();
initServiceLinks();
initForm();
