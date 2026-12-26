document.documentElement.classList.add("js-enabled");

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const dropdownToggles = Array.from(document.querySelectorAll(".nav-dropdown-toggle"));
const progressFill = document.querySelector(".scroll-progress-fill");
const progressChain = document.querySelector(".scroll-progress-chain");
const chainPendant = document.querySelector(".chain-pendant");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const particleCanvas = document.querySelector(".particle-background");

if (particleCanvas) {
  const particleContext = particleCanvas.getContext("2d");

  if (particleContext) {
    const particleColors = [
      [201, 167, 107],
      [217, 39, 46],
      [211, 205, 194],
    ];
    const pointer = { x: null, y: null };
    const particles = Array.from({ length: 500 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      radius: 0.7 + Math.random() * 0.7,
      color: particleColors[Math.floor(Math.random() * particleColors.length)],
    }));
    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;
    let canvasScale = 1;
    let particleFrame = 0;

    const drawParticles = (animate) => {
      particleContext.clearRect(0, 0, canvasWidth, canvasHeight);
      const connectionDistance = 132;
      const connectionDistanceSquared = connectionDistance * connectionDistance;
      const connectionPaths = Array.from({ length: 8 }, () => []);
      const time = performance.now() * 0.00015;

      for (let firstIndex = 0; firstIndex < particles.length; firstIndex += 1) {
        const first = particles[firstIndex];

        if (animate) {
          first.x += first.vx + Math.sin(first.y * 0.003 + time) * 0.03;
          first.y += first.vy + Math.cos(first.x * 0.003 + time) * 0.03;

          if (pointer.x !== null) {
            const dx = first.x - pointer.x;
            const dy = first.y - pointer.y;
            const distanceSquared = dx * dx + dy * dy;
            const repulsionRadius = 190;

            if (distanceSquared > 0 && distanceSquared < repulsionRadius * repulsionRadius) {
              const distance = Math.sqrt(distanceSquared);
              const force = (1 - distance / repulsionRadius) * 1.5;
              first.x += (dx / distance) * force;
              first.y += (dy / distance) * force;
            }
          }

          if (first.x < -12) first.x = canvasWidth + 12;
          if (first.x > canvasWidth + 12) first.x = -12;
          if (first.y < -12) first.y = canvasHeight + 12;
          if (first.y > canvasHeight + 12) first.y = -12;
        }

        for (let secondIndex = firstIndex + 1; secondIndex < particles.length; secondIndex += 1) {
          const second = particles[secondIndex];
          const dx = first.x - second.x;
          const dy = first.y - second.y;
          const distanceSquared = dx * dx + dy * dy;

          if (distanceSquared < connectionDistanceSquared) {
            const strength = 1 - Math.sqrt(distanceSquared) / connectionDistance;
            const bucket = Math.min(connectionPaths.length - 1, Math.floor(strength * connectionPaths.length));
            connectionPaths[bucket].push(first.x, first.y, second.x, second.y);
          }
        }
      }

      for (let bucket = 0; bucket < connectionPaths.length; bucket += 1) {
        const path = connectionPaths[bucket];
        if (path.length === 0) continue;

        particleContext.beginPath();
        for (let index = 0; index < path.length; index += 4) {
          particleContext.moveTo(path[index], path[index + 1]);
          particleContext.lineTo(path[index + 2], path[index + 3]);
        }
        particleContext.strokeStyle = `rgba(201, 167, 107, ${(bucket + 0.5) / connectionPaths.length * 0.12})`;
        particleContext.lineWidth = 0.55;
        particleContext.stroke();
      }

      for (const particle of particles) {
        particleContext.beginPath();
        particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        particleContext.fillStyle = `rgba(${particle.color.join(", ")}, 0.4)`;
        particleContext.fill();
      }
    };

    const resizeParticleCanvas = () => {
      canvasScale = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasWidth = window.innerWidth;
      canvasHeight = window.innerHeight;
      particleCanvas.width = Math.round(canvasWidth * canvasScale);
      particleCanvas.height = Math.round(canvasHeight * canvasScale);
      particleContext.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
      drawParticles(false);
    };

    const animateParticles = () => {
      particleFrame = 0;
      if (document.hidden) return;
      drawParticles(true);
      particleFrame = window.requestAnimationFrame(animateParticles);
    };

    window.addEventListener("resize", resizeParticleCanvas);
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    });
    window.addEventListener("pointerleave", () => {
      pointer.x = null;
      pointer.y = null;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(particleFrame);
        particleFrame = 0;
      } else if (!prefersReducedMotion && !particleFrame) {
        particleFrame = window.requestAnimationFrame(animateParticles);
      }
    });

    resizeParticleCanvas();
    if (!prefersReducedMotion && !document.hidden) {
      particleFrame = window.requestAnimationFrame(animateParticles);
    }
  }
}

document.querySelectorAll(".current-year").forEach((yearLabel) => {
  yearLabel.textContent = new Date().getFullYear();
});

const updateCurrentNavigation = () => {
  const isCurrentLink = (link) => {
    const target = new URL(link.href, window.location.href);
    return target.pathname === window.location.pathname
      && (!target.hash || target.hash === window.location.hash);
  };

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    if (isCurrentLink(link)) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  navLinks.querySelectorAll(".nav-item").forEach((item) => {
    const toggle = item.querySelector(".nav-dropdown-toggle");
    const hasCurrentLink = Array.from(item.querySelectorAll(".nav-dropdown-menu a"))
      .some(isCurrentLink);

    if (hasCurrentLink) {
      toggle.setAttribute("aria-current", "page");
    } else {
      toggle.removeAttribute("aria-current");
    }
  });
};

if (navLinks) {
  updateCurrentNavigation();
  window.addEventListener("hashchange", updateCurrentNavigation);
}

if (menuToggle && navLinks) {
  const closeDropdowns = () => {
    dropdownToggles.forEach((toggle) => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.closest(".nav-item").classList.remove("is-open");
    });
  };

  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("is-open");
    closeDropdowns();
  };

  dropdownToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const shouldOpen = toggle.getAttribute("aria-expanded") !== "true";
      closeDropdowns();
      if (shouldOpen) {
        toggle.setAttribute("aria-expanded", "true");
        toggle.closest(".nav-item").classList.add("is-open");
      }
    });
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Close navigation menu");
      navLinks.classList.add("is-open");
    }
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.contains(event.target)) closeDropdowns();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openDropdown = dropdownToggles.find((toggle) => toggle.getAttribute("aria-expanded") === "true");
      if (openDropdown) {
        closeDropdowns();
        openDropdown.focus();
      } else if (menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 680 && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
    }
  });
}

let previousProgressPosition = 0;
let chainAngle = 0;
let chainAngularVelocity = 0;
let chainAnimationFrame = 0;
let lastAnimationTime = 0;

const renderChain = () => {
  chainPendant.style.transform = `rotate(${chainAngle}deg)`;
};

const animateChain = (timestamp) => {
  chainAnimationFrame = 0;
  const deltaSeconds = lastAnimationTime
    ? Math.min((timestamp - lastAnimationTime) / 1000, 0.05)
    : 1 / 60;
  lastAnimationTime = timestamp;
  const acceleration = -chainAngle * 36 - chainAngularVelocity * 10;
  chainAngularVelocity += acceleration * deltaSeconds;
  chainAngle = Math.max(-18, Math.min(18, chainAngle + chainAngularVelocity * deltaSeconds));
  renderChain();

  if (Math.abs(chainAngle) > 0.1 || Math.abs(chainAngularVelocity) > 0.5) {
    chainAnimationFrame = window.requestAnimationFrame(animateChain);
  } else {
    chainAngle = 0;
    chainAngularVelocity = 0;
    lastAnimationTime = 0;
    renderChain();
  }
};

const updateScrollProgress = (fromScroll = false) => {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressFill.style.width = `${progress}%`;
  const trackWidth = progressChain.parentElement.clientWidth;
  const progressPosition = trackWidth * progress / 100;
  const movement = progressPosition - previousProgressPosition;
  progressChain.style.transform = `translate3d(${progressPosition - 6}px, 0, 0)`;
  previousProgressPosition = progressPosition;

  if (prefersReducedMotion) {
    chainAngle = 0;
    chainAngularVelocity = 0;
    lastAnimationTime = 0;
    renderChain();
  } else if (fromScroll && movement !== 0) {
    chainAngularVelocity = Math.max(-140, Math.min(140, chainAngularVelocity + movement * 0.65));
    if (!chainAnimationFrame) {
      chainAnimationFrame = window.requestAnimationFrame(animateChain);
    }
  } else if (!chainAnimationFrame && (Math.abs(chainAngle) > 0.1 || Math.abs(chainAngularVelocity) > 0.5)) {
    chainAnimationFrame = window.requestAnimationFrame(animateChain);
  }
};

window.addEventListener("scroll", () => updateScrollProgress(true), { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}
