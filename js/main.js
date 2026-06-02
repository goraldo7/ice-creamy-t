/**
 * Creamy Tastes — Main JavaScript
 * Handles: Navbar scroll, mobile menu, FAQ accordion,
 * GSAP scroll animations, stat counters, newsletter form
 */

gsap.registerPlugin(ScrollTrigger);

/* ==============================
   HELPERS
   ============================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==============================
   NAVBAR — SCROLL STATE
   ============================== */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

/* ==============================
   NAVBAR — MOBILE MENU
   ============================== */
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';

  // Animate hamburger bars
  const bars = navToggle.querySelectorAll('.hamburger-bar');
  if (isOpen) {
    bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    bars[1].style.opacity   = '0';
    bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    bars[0].style.transform = '';
    bars[1].style.opacity   = '';
    bars[2].style.transform = '';
  }
});

// Close menu when nav link is clicked
navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
    const bars = navToggle.querySelectorAll('.hamburger-bar');
    bars[0].style.transform = '';
    bars[1].style.opacity   = '';
    bars[2].style.transform = '';
  });
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  if (navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !navToggle.contains(e.target)) {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
    const bars = navToggle.querySelectorAll('.hamburger-bar');
    bars[0].style.transform = '';
    bars[1].style.opacity   = '';
    bars[2].style.transform = '';
  }
});

/* ==============================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ==============================
   GSAP SCROLL ANIMATIONS
   ============================== */
if (!prefersReducedMotion) {

  // Set initial states
  gsap.set('.reveal-up', { opacity: 0, y: 40 });
  gsap.set('.reveal-left', { opacity: 0, x: -60 });
  gsap.set('.reveal-right', { opacity: 0, x: 60 });

  // Reveal up elements — batch for performance
  ScrollTrigger.batch('.reveal-up', {
    start: 'top 88%',
    onEnter: batch => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.1
      });
    },
    once: true
  });

  // Reveal left
  ScrollTrigger.batch('.reveal-left', {
    start: 'top 85%',
    onEnter: batch => {
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15
      });
    },
    once: true
  });

  // Reveal right
  ScrollTrigger.batch('.reveal-right', {
    start: 'top 85%',
    onEnter: batch => {
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15
      });
    },
    once: true
  });


  // Flavor cards stagger
  const flavorCards = gsap.utils.toArray('.flavor-card');
  flavorCards.forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 50,
      duration: 0.65,
      ease: 'power2.out',
      delay: i * 0.1,
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true
      }
    });
  });

} else {
  // Ensure all elements are visible if reduced motion is preferred
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

/* ==============================
   FAQ ACCORDION
   ============================== */
const faqItems = document.querySelectorAll('.faq-item');

faqItems.forEach(item => {
  const question = item.querySelector('.faq-question');
  const answer   = item.querySelector('.faq-answer');

  question.addEventListener('click', () => {
    const isActive = item.classList.contains('active');

    // Close all open items
    faqItems.forEach(fi => {
      fi.classList.remove('active');
      fi.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      fi.querySelector('.faq-answer').setAttribute('aria-hidden', 'true');
    });

    // Open clicked item (if it wasn't already open)
    if (!isActive) {
      item.classList.add('active');
      question.setAttribute('aria-expanded', 'true');
      answer.setAttribute('aria-hidden', 'false');

      // GSAP accordion open animation (if reduced motion not preferred)
      if (!prefersReducedMotion) {
        gsap.from(answer.querySelector('p'), {
          opacity: 0,
          y: 10,
          duration: 0.35,
          ease: 'power2.out'
        });
      }
    }
  });
});

/* ==============================
   STAT COUNTER ANIMATION
   ============================== */
const counters = document.querySelectorAll('.stat-number');

function animateCounter(el) {
  const target = parseFloat(el.getAttribute('data-target'));
  const isDecimal = target % 1 !== 0;
  const duration = 2;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = (currentTime - startTime) / 1000;
    const progress = Math.min(elapsed / duration, 1);
    // Easing: ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = eased * target;

    if (isDecimal) {
      el.textContent = current.toFixed(1);
    } else if (target >= 1000) {
      el.textContent = Math.floor(current).toLocaleString() + (progress < 1 ? '' : '+');
    } else {
      el.textContent = Math.floor(current) + (progress < 1 ? '' : (target >= 12 ? '+' : ''));
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      // Final value cleanup
      if (isDecimal) {
        el.textContent = target.toFixed(1);
      } else if (target >= 1000) {
        el.textContent = target.toLocaleString() + '+';
      } else {
        el.textContent = target + (target >= 6 ? '+' : '');
      }
    }
  }

  requestAnimationFrame(update);
}

const statsSection = document.querySelector('.stats-section');
if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        counters.forEach(counter => {
          if (prefersReducedMotion) {
            const target = parseFloat(counter.getAttribute('data-target'));
            const isDecimal = target % 1 !== 0;
            if (isDecimal) {
              counter.textContent = target.toFixed(1);
            } else if (target >= 1000) {
              counter.textContent = target.toLocaleString() + '+';
            } else {
              counter.textContent = target + '+';
            }
          } else {
            animateCounter(counter);
          }
        });
        statsObserver.unobserve(statsSection);
      }
    });
  }, { threshold: 0.3 });

  statsObserver.observe(statsSection);
}

/* ==============================
   NEWSLETTER FORM
   ============================== */
const newsletterForm = document.querySelector('.newsletter-form');

if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const email = emailInput.value.trim();

    if (!email || !email.includes('@')) {
      emailInput.style.borderColor = 'rgba(232, 80, 80, 0.6)';
      emailInput.focus();
      return;
    }

    // Reset border
    emailInput.style.borderColor = '';

    // Show success state
    const btn = newsletterForm.querySelector('.btn');
    const originalText = btn.innerHTML;

    btn.innerHTML = '<iconify-icon icon="ph:check-circle-fill"></iconify-icon> You\'re in! 🎉';
    btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    btn.style.color = '#fff';
    btn.disabled = true;

    emailInput.value = '';
    emailInput.placeholder = 'Thanks! Check your inbox for your 15% off code.';

    // Reset after 5 seconds
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = '';
      btn.style.color = '';
      btn.disabled = false;
      emailInput.placeholder = 'Your email address';
    }, 5000);
  });
}

/* ==============================
   HERO BADGE FLOAT ANIMATION
   ============================== */
if (!prefersReducedMotion) {
  const aboutBadge = document.querySelector('.about-badge-float');
  if (aboutBadge) {
    gsap.to(aboutBadge, {
      y: -8,
      duration: 2.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }
}

/* ==============================
   LAZY LOAD IMAGES
   ============================== */
if ('IntersectionObserver' in window) {
  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.style.transition = 'opacity 0.5s ease';
        imageObserver.unobserve(img);
      }
    });
  }, { rootMargin: '100px' });

  lazyImages.forEach(img => imageObserver.observe(img));
}

/* ==============================
   GOLD GLOW CURSOR EFFECT (DESKTOP)
   ============================== */
if (!prefersReducedMotion && window.innerWidth > 768) {
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(212,168,67,0.06) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: left 0.3s ease, top 0.3s ease;
    will-change: left, top;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  }, { passive: true });
}

/* ==============================
   HERO IMAGE SEQUENCE ANIMATION
   ============================== */
(function () {
  const canvas   = document.getElementById('hero-canvas');
  const heroBg   = canvas ? canvas.closest('.hero-bg') : null;
  if (!canvas || !heroBg) return;

  const ctx      = canvas.getContext('2d');
  const TOTAL    = 80;          // frames 000–079
  const FPS      = 24;          // playback speed
  const INTERVAL = 1000 / FPS;  // ms per frame

  /* Build frame URL list */
  const BASE = 'hero/Ice_cream_explosion_202604200717_';
  const urls = Array.from({ length: TOTAL }, (_, i) => {
    const n = String(i).padStart(3, '0');
    return `${BASE}${n}.jpg`;
  });

  /* Preload all images */
  const frames = new Array(TOTAL);
  let loaded   = 0;

  /* Draw a frame cover-style into the canvas */
  function drawFrame(img) {
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth  || img.width;
    const ih = img.naturalHeight || img.height;

    const scale = Math.max(cw / iw, ch / ih);
    const dw    = iw * scale;
    const dh    = ih * scale;
    const dx    = (cw - dw) / 2;
    const dy    = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* Resize canvas to match its CSS display size */
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width  = rect.width  || window.innerWidth;
    canvas.height = rect.height || window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    if (frames[currentFrame] && frames[currentFrame].complete) {
      drawFrame(frames[currentFrame]);
    }
  }, { passive: true });

  let currentFrame = 0;
  let lastTime     = 0;
  let rafId        = null;

  /* If reduced motion: show first frame statically, skip animation */
  if (prefersReducedMotion) {
    const img = new Image();
    img.onload = () => {
      drawFrame(img);
      heroBg.classList.add('loaded');
    };
    img.src = urls[0];
    return;
  }

  /* Animation loop */
  function animate(timestamp) {
    rafId = requestAnimationFrame(animate);
    if (timestamp - lastTime < INTERVAL) return;
    lastTime = timestamp;

    const frame = frames[currentFrame];
    if (frame && frame.complete) {
      drawFrame(frame);
    }
    currentFrame = (currentFrame + 1) % TOTAL;
  }

  /* Start loading — staggered in small waves to avoid 80 parallel requests */
  let loadedCount = 0;

  function onLoad() {
    loadedCount++;
    if (loadedCount === 1) {
      /* Draw first frame immediately and fire loop */
      resizeCanvas();
      drawFrame(frames[0]);
      heroBg.classList.add('loaded');
      rafId = requestAnimationFrame(animate);
    }
  }

  urls.forEach((url, i) => {
    const img = new Image();
    img.onload = onLoad;
    img.src    = url;
    frames[i]  = img;
  });
})();
