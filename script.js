// Hide the loading screen after assets are ready, with a fallback for slow connections.
document.body.classList.add("preloading");
const preloader = document.querySelector("#preloader");
const hidePreloader = () => {
  preloader?.classList.add("is-hidden");
  document.body.classList.remove("preloading");
};
window.addEventListener("load", () => window.setTimeout(hidePreloader, 450), { once: true });
window.setTimeout(hidePreloader, 2200);

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const header = document.querySelector(".site-header");
const backToTop = document.querySelector("#back-to-top");

// Keep the mobile menu and fixed header in sync with navigation and scrolling.
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    navLinks.classList.toggle("is-open", !expanded);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      navLinks.classList.remove("is-open");
    }
  });
}

const updateScrollChrome = () => {
  const scrolled = window.scrollY > 24;
  header?.classList.toggle("is-scrolled", scrolled);
  backToTop?.classList.toggle("is-visible", window.scrollY > 520);
};
updateScrollChrome();
window.addEventListener("scroll", updateScrollChrome, { passive: true });

// Create a click-position ripple on calls to action.
document.querySelectorAll("[data-ripple]").forEach((button) => {
  button.addEventListener("click", (event) => {
    const bounds = button.getBoundingClientRect();
    button.style.setProperty("--ripple-x", `${event.clientX - bounds.left}px`);
    button.style.setProperty("--ripple-y", `${event.clientY - bounds.top}px`);
    button.classList.remove("is-rippling");
    void button.offsetWidth;
    button.classList.add("is-rippling");
    window.setTimeout(() => button.classList.remove("is-rippling"), 700);
  });
});

// Reveal sections as they enter the viewport and stagger the workshop cards.
const revealTargets = document.querySelectorAll("[data-reveal]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".workshop-grid").forEach((grid) => {
  grid.querySelectorAll("[data-reveal]").forEach((card, index) => {
    card.style.setProperty("--stagger-delay", `${index * 120}ms`);
  });
});

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
        window.setTimeout(() => entry.target.style.removeProperty("--stagger-delay"), 900);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
  revealTargets.forEach((element) => revealObserver.observe(element));
}

// Animate each achievement number once when its card becomes visible.
const statCounters = document.querySelectorAll("[data-count-up]");
const runCounter = (counter) => {
  const target = Number(counter.dataset.target);
  const suffix = counter.dataset.suffix || "";
  if (!Number.isFinite(target)) {
    counter.textContent = "0";
    return;
  }

  const duration = 1400;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) window.requestAnimationFrame(update);
  };
  window.requestAnimationFrame(update);
};

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  statCounters.forEach((counter) => {
    counter.textContent = `${counter.dataset.target}${counter.dataset.suffix || ""}`;
  });
} else {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  statCounters.forEach((counter) => counterObserver.observe(counter));
}

// Update the workshop countdown every second using the event's local time offset.
const countdown = document.querySelector("[data-countdown]");
if (countdown) {
  const targetDate = new Date(countdown.dataset.target);
  const timeParts = {
    days: countdown.querySelector("[data-days]"),
    hours: countdown.querySelector("[data-hours]"),
    minutes: countdown.querySelector("[data-minutes]"),
    seconds: countdown.querySelector("[data-seconds]")
  };
  const status = countdown.querySelector("[data-countdown-status]") || document.querySelector("[data-countdown-status]");
  let countdownTimer;

  if (Number.isNaN(targetDate.getTime())) {
    if (status) status.textContent = "Countdown unavailable. Please check the schedule.";
  } else {
    const updateCountdown = () => {
      const remaining = targetDate.getTime() - Date.now();
      if (remaining <= 0) {
        Object.values(timeParts).forEach((part) => { if (part) part.textContent = "00"; });
        if (status) status.textContent = "This workshop has started. See the schedule for upcoming sessions.";
        window.clearInterval(countdownTimer);
        return;
      }

      const seconds = Math.floor(remaining / 1000);
      if (timeParts.days) timeParts.days.textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
      if (timeParts.hours) timeParts.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
      if (timeParts.minutes) timeParts.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
      if (timeParts.seconds) timeParts.seconds.textContent = String(seconds % 60).padStart(2, "0");
      if (status) status.textContent = "Next workshop: Web Development Bootcamp · Dec 15, 2026";
    };
    updateCountdown();
    countdownTimer = window.setInterval(updateCountdown, 1000);
  }
}

// Highlight the navigation link for the section currently in view.
const pageSections = document.querySelectorAll("[data-section]");
const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });
  pageSections.forEach((section) => sectionObserver.observe(section));
}

// Add gentle pointer parallax to the hero image on devices with a fine pointer.
const hero = document.querySelector(".hero");
const heroFrame = document.querySelector(".hero-image-frame");
if (hero && heroFrame && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroFrame.style.setProperty("--parallax-x", `${x * 9}px`);
    heroFrame.style.setProperty("--parallax-y", `${y * 9}px`);
  });
  hero.addEventListener("pointerleave", () => {
    heroFrame.style.setProperty("--parallax-x", "0px");
    heroFrame.style.setProperty("--parallax-y", "0px");
  });
}

// Native buttons keep the FAQ accordion keyboard accessible.
document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    const answer = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", String(!expanded));
    button.closest(".faq-item").classList.toggle("is-open", !expanded);
    answer.hidden = expanded;
  });
});

// Workshop card actions preselect the matching session in the form.
document.querySelectorAll("[data-workshop]").forEach((link) => {
  link.addEventListener("click", () => {
    const workshopSelect = document.querySelector("#workshop-choice");
    if (workshopSelect) workshopSelect.value = link.dataset.workshop;
  });
});

// Validate the form in the browser; connect a backend to store submissions.
const registrationForm = document.querySelector("#registration-form");
const formStatus = document.querySelector("#form-status");
if (registrationForm && formStatus) {
  const validators = {
    "full-name": (value) => value.trim().length >= 2 ? "" : "Enter your full name.",
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Enter a valid email address.",
    phone: (value) => value.replace(/\D/g, "").length === 10 ? "" : "Enter a phone number containing exactly 10 digits.",
    department: (value) => value ? "" : "Select your department.",
    "workshop-choice": (value) => value ? "" : "Choose a workshop."
  };
  let attemptedSubmit = false;

  const validateField = (field) => {
    const error = document.querySelector(`#${field.id}-error`);
    const message = validators[field.id](field.value);
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    return !message;
  };

  registrationForm.querySelectorAll("input, select").forEach((field) => {
    field.addEventListener("input", () => { if (attemptedSubmit) validateField(field); });
    field.addEventListener("change", () => { if (attemptedSubmit) validateField(field); });
  });

  registrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    attemptedSubmit = true;
    formStatus.textContent = "";
    formStatus.classList.remove("is-error");

    const fields = [...registrationForm.querySelectorAll("input, select")];
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      formStatus.textContent = "Please correct the highlighted fields to continue.";
      formStatus.classList.add("is-error");
      fields.find((field) => field.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }

    const formData = new FormData(registrationForm);
    const studentName = String(formData.get("name")).trim();
    const selectedWorkshop = String(formData.get("workshop"));
    formStatus.textContent = `Thank you, ${studentName}. Your demo registration for ${selectedWorkshop} is valid; it has not been sent or saved.`;
    registrationForm.reset();
    attemptedSubmit = false;
    registrationForm.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
    registrationForm.querySelectorAll(".field-error").forEach((error) => { error.textContent = ""; error.hidden = true; });
  });
}

document.querySelector("#year").textContent = new Date().getFullYear();
