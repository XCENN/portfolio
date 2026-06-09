const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const revealItems = document.querySelectorAll(".reveal");
const scrollProgress = document.querySelector("[data-scroll-progress]");
const cursorGlow = document.querySelector("[data-cursor-glow]");
const countItems = document.querySelectorAll("[data-count-to]");
const chartDots = document.querySelectorAll("[data-chart-dots] circle");
const chartTooltip = document.querySelector("[data-chart-tooltip]");
const chartLine = document.querySelector("[data-chart-line]");
const tiltCards = document.querySelectorAll("[data-tilt-card]");
const caseTrack = document.querySelector(".case-track");
const casePrev = document.querySelector("[data-case-prev]");
const caseNext = document.querySelector("[data-case-next]");

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

const updateScrollProgress = () => {
  if (!scrollProgress) return;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.width = `${Math.min(progress, 100)}%`;
};

updateHeader();
updateScrollProgress();

window.addEventListener(
  "scroll",
  () => {
    updateHeader();
    updateScrollProgress();
  },
  { passive: true },
);

navToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("is-open");
  navToggle.classList.toggle("is-active", Boolean(isOpen));
  navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  document.body.classList.toggle("nav-open", Boolean(isOpen));
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    nav.classList.remove("is-open");
    navToggle?.classList.remove("is-active");
    navToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }
});

if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener(
    "pointermove",
    (event) => {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    },
    { passive: true },
  );
}

const animateCounter = (item) => {
  if (item.dataset.counted === "true") return;
  item.dataset.counted = "true";

  const target = Number(item.dataset.countTo || 0);
  const decimals = Number(item.dataset.countDecimals || 0);
  const suffix = item.dataset.countSuffix || "";
  const duration = 1200;
  const start = performance.now();

  const tick = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    item.textContent = `${value.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -5% 0px",
      threshold: 0.12,
    },
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 60}ms`;
    revealObserver.observe(item);
  });

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 },
  );

  countItems.forEach((item) => counterObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
  countItems.forEach(animateCounter);
}

if (chartLine) {
  const length = chartLine.getTotalLength();
  chartLine.style.strokeDasharray = length;
  chartLine.style.strokeDashoffset = length;
  requestAnimationFrame(() => {
    chartLine.style.transition = "stroke-dashoffset 1400ms cubic-bezier(.2,.8,.2,1)";
    chartLine.style.strokeDashoffset = "0";
  });
}

chartDots.forEach((dot) => {
  dot.addEventListener("pointerenter", () => {
    if (!chartTooltip) return;
    chartTooltip.textContent = dot.dataset.tip || "";
    chartTooltip.classList.add("is-visible");
  });

  dot.addEventListener("pointerleave", () => {
    chartTooltip?.classList.remove("is-visible");
  });
});

tiltCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-2px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const scrollCases = (direction) => {
  if (!caseTrack) return;

  const card = caseTrack.querySelector(".case-card");
  const step = card ? card.getBoundingClientRect().width + 26 : 360;
  caseTrack.scrollBy({ left: step * direction, behavior: "smooth" });
};

casePrev?.addEventListener("click", () => scrollCases(-1));
caseNext?.addEventListener("click", () => scrollCases(1));
