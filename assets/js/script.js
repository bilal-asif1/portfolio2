'use strict';

/**
 * ============================================================
 * BILAL ASIF PORTFOLIO â€” Main Script
 * ============================================================
 */

// =====================================================
// UTILITIES
// =====================================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const EMAILJS_CONFIG = {
  publicKey: 'D-Mo7l2a_QlqCtUfA',
  serviceId: 'service_876vgeb',
  templateId: 'template_7ga27ds',
  recipientEmail: 'bilalasif921@gmail.com',
};

let emailJSReadyPromise = null;

function ensureEmailJSReady() {
  if (emailJSReadyPromise) return emailJSReadyPromise;

  emailJSReadyPromise = new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const timeoutMs = 5000;

    const tick = () => {
      if (typeof emailjs !== 'undefined' && emailjs) {
        try {
          if (!window.__portfolioEmailJsInitialized) {
            emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
            window.__portfolioEmailJsInitialized = true;
          }
          resolve(emailjs);
        } catch (err) {
          reject(err);
        }
        return;
      }

      if (Date.now() - startedAt > timeoutMs) {
        reject(new Error('EmailJS library did not load in time.'));
        return;
      }

      setTimeout(tick, 50);
    };

    tick();
  });

  return emailJSReadyPromise;
}

// =====================================================
// PRELOADER
// =====================================================
function initPreloader() {
  const preloader = $('#preloader');
  if (!preloader) return;
  let fallbackTimer;

  const hide = () => {
    clearTimeout(fallbackTimer);
    preloader.classList.add('hidden');
    document.body.style.overflow = '';
  };

  fallbackTimer = setTimeout(hide, 1800);

  if (document.readyState === 'complete') {
    setTimeout(hide, 600);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 600));
  }
}

// =====================================================
// CUSTOM CURSOR
// =====================================================
function initCursor() {
  const dot = $('#cursorDot');
  const outline = $('#cursorOutline');
  if (!dot || !outline) return;
  if (window.matchMedia('(max-width: 768px)').matches) return;

  let mouseX = 0, mouseY = 0;
  let outX = 0, outY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  // Smooth outline follow
  function animateOutline() {
    outX += (mouseX - outX) * 0.12;
    outY += (mouseY - outY) * 0.12;
    outline.style.left = outX + 'px';
    outline.style.top = outY + 'px';
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Expand on interactive elements
  const hoverTargets = 'a, button, .project-card, .skill-category-card, .about-info-card';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) outline.classList.add('cursor-expand');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) outline.classList.remove('cursor-expand');
  });
}

// =====================================================
// HEADER SCROLL
// =====================================================
function initHeader() {
  const header = $('#header');
  const backToTop = $('#backToTop');
  if (!header) return;

  let lastScrollY = 0;
  let ticking = false;

  const onScroll = () => {
    const scrollY = window.scrollY;

    if (scrollY > 80) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (backToTop) {
      if (scrollY > 400) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    }

    lastScrollY = scrollY;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
}

// =====================================================
// MOBILE MENU
// =====================================================
function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileOverlay = $('#mobileOverlay');
  const mobileLinks = $$('[data-mobile-link]');
  const mobileDownloadLinks = $$('[data-mobile-download]');

  if (!hamburger || !mobileMenu) return;

  const openMenu = () => {
    hamburger.classList.add('active');
    mobileMenu.classList.add('open');
    mobileOverlay.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));
  mobileDownloadLinks.forEach(link => link.addEventListener('click', closeMenu));
  mobileOverlay.addEventListener('click', closeMenu);

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
  });
}

// =====================================================
// ACTIVE NAV LINK ON SCROLL
// =====================================================
function initActiveNav() {
  const navLinks = $$('[data-nav-link]');
  const sections = $$('section[id]');
  const header = $('#header');

  const updateActiveLink = () => {
    const scrollY = window.scrollY;
    const headerH = header ? header.offsetHeight : 80;

    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - headerH - 80;
      const height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) link.classList.add('active');
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
}

// =====================================================
// SMOOTH SCROLL
// =====================================================
function initSmoothScroll() {
  const header = $('#header');
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 80;
      const top = target.offsetTop - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// =====================================================
// BACK TO TOP
// =====================================================
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// =====================================================
// THEME TOGGLE
// =====================================================
function initThemeToggle() {
  const btn = $('#themeToggle');
  if (!btn) return;

  const saved = localStorage.getItem('portfolio-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });
}

// =====================================================
// TYPING ANIMATION
// =====================================================
function initTypingAnimation() {
  const el = $('#typingText');
  if (!el) return;

  const phrases = [
    'Full Stack Developer',
    'AI Integration Specialist',
    'React Developer',
    'Next.js Expert',
    'Node.js Engineer',
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let pause = false;

  const type = () => {
    if (pause) return;

    const current = phrases[phraseIdx];

    if (isDeleting) {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
    } else {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
    }

    let speed = isDeleting ? 45 : 95;

    if (!isDeleting && charIdx === current.length) {
      pause = true;
      setTimeout(() => {
        isDeleting = true;
        pause = false;
        setTimeout(type, speed);
      }, 2200);
      return;
    }

    if (isDeleting && charIdx === 0) {
      isDeleting = false;
      phraseIdx = (phraseIdx + 1) % phrases.length;
      speed = 350;
    }

    setTimeout(type, speed);
  };

  setTimeout(type, 800);
}

// =====================================================
// COUNTER ANIMATION
// =====================================================
function initCounters() {
  const counters = $$('.stat-number[data-target]');
  if (!counters.length) return;

  const easeOutQuint = t => 1 - Math.pow(1 - t, 5);

  const animateCounter = (el, target) => {
    const duration = 1800;
    let start = null;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = easeOutQuint(progress);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animateCounter(entry.target, target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

// =====================================================
// SKILL BAR ANIMATION
// =====================================================
function initSkillBars() {
  const bars = $$('.skill-bar-fill[data-width]');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const width = entry.target.dataset.width;
        setTimeout(() => {
          entry.target.style.width = width;
        }, 150);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

// =====================================================
// SCROLL ANIMATIONS (AOS-like)
// =====================================================
function initScrollAnimations() {
  const elements = $$('[data-aos]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

// =====================================================
// HERO CANVAS PARTICLES
// =====================================================
function initHeroCanvas() {
  const canvas = $('#heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  const resize = () => {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  const createParticles = () => {
    const count = Math.floor((W * H) / 14000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.2,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    particles.forEach((a, i) => {
      particles.slice(i + 1).forEach(b => {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          const alpha = (1 - dist / 100) * 0.15;
          ctx.strokeStyle = `hsla(252, 100%, 70%, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    // Draw particles
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(252, 100%, 70%, ${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  };

  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });
}

// =====================================================
// CONTACT FORM
// =====================================================
function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  const submitBtn = $('#submitBtn');
  const honeypot = $('#website');

  // Real-time validation
  const fields = {
    from_name: { el: $('#from_name'), error: $('#nameError'), validate: v => v.trim().length >= 2 ? '' : 'Name must be at least 2 characters.' },
    from_email: { el: $('#from_email'), error: $('#emailError'), validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.' },
    message: { el: $('#message'), error: $('#messageError'), validate: v => v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.' },
  };

  Object.values(fields).forEach(({ el, error, validate }) => {
    if (!el) return;
    el.addEventListener('blur', () => {
      const msg = validate(el.value);
      if (error) error.textContent = msg;
      el.classList.toggle('error', !!msg);
    });
    el.addEventListener('input', () => {
      const msg = validate(el.value);
      if (error && el.classList.contains('error')) error.textContent = msg;
      if (!msg) { el.classList.remove('error'); if (error) error.textContent = ''; }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (honeypot && honeypot.value.trim()) {
      form.reset();
      return;
    }

    // Validate all fields
    let hasErrors = false;
    Object.values(fields).forEach(({ el, error, validate }) => {
      if (!el) return;
      const msg = validate(el.value);
      if (error) error.textContent = msg;
      el.classList.toggle('error', !!msg);
      if (msg) hasErrors = true;
    });

    if (hasErrors) {
      showToast({
        type: 'error',
        title: 'Please review the form',
        subtitle: 'Some fields need attention before your message can be sent.'
      });
      return;
    }

    // Show loading state
    if (submitBtn) submitBtn.classList.add('loading');
    if (submitBtn) submitBtn.disabled = true;
    form.setAttribute('aria-busy', 'true');

    try {
      const emailjsApi = await ensureEmailJSReady();
      const payload = {
        to_email: EMAILJS_CONFIG.recipientEmail,
        from_name: fields.from_name.el.value.trim(),
        from_email: fields.from_email.el.value.trim(),
        reply_to: fields.from_email.el.value.trim(),
        message: fields.message.el.value.trim(),
        subject: `New Portfolio Contact: ${fields.from_name.el.value.trim()}`,
      };

      await emailjsApi.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, payload);
      showFormSuccess();
    } catch (err) {
      console.error('EmailJS error:', err);
      showFormError(err);
    } finally {
      if (submitBtn) submitBtn.classList.remove('loading');
      if (submitBtn) submitBtn.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });

  function showFormSuccess() {
    showToast({
      type: 'success',
      title: 'Message Sent Successfully',
      subtitle: "Thank you for reaching out. I'll respond as soon as possible.",
      duration: 4500,
    });
    form.reset();
    if (honeypot) honeypot.value = '';
  }

  function showFormError(err) {
    const details = err && (err.text || err.message) ? (err.text || err.message) : 'Unknown EmailJS error';
    showToast({
      type: 'error',
      title: 'Message could not be sent',
      subtitle: details,
      duration: 5000,
    });
  }
}

// =====================================================
// TOAST NOTIFICATIONS
// =====================================================
function showToast(input, type = 'info') {
  const container = $('#toastContainer');
  if (!container) return;

  const config = typeof input === 'string'
    ? { title: input, type }
    : { type, ...input };

  const toastType = config.type || 'info';
  const title = config.title || '';
  const subtitle = config.subtitle || '';
  const duration = Number.isFinite(config.duration) ? config.duration : 4500;
  const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const iconClass = toastType === 'success'
    ? 'fas fa-check-circle'
    : toastType === 'error'
      ? 'fas fa-exclamation-circle'
      : 'fas fa-info-circle';

  const toast = document.createElement('div');
  toast.className = `toast toast--${toastType}`;
  toast.setAttribute('role', toastType === 'error' ? 'alert' : 'status');
  toast.setAttribute('aria-live', toastType === 'error' ? 'assertive' : 'polite');
  toast.setAttribute('aria-atomic', 'true');
  toast.setAttribute('tabindex', '0');
  toast.setAttribute('aria-label', `${toastType} notification`);
  toast.id = id;
  toast.style.setProperty('--toast-duration', `${duration}ms`);

  const accent = document.createElement('div');
  accent.className = 'toast__accent';
  accent.setAttribute('aria-hidden', 'true');

  const iconWrap = document.createElement('div');
  iconWrap.className = 'toast__icon';
  iconWrap.setAttribute('aria-hidden', 'true');
  const icon = document.createElement('i');
  icon.className = iconClass;
  iconWrap.appendChild(icon);

  const content = document.createElement('div');
  content.className = 'toast__content';
  const titleEl = document.createElement('p');
  titleEl.className = 'toast__title';
  titleEl.textContent = title;
  content.appendChild(titleEl);

  if (subtitle) {
    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'toast__subtitle';
    subtitleEl.textContent = subtitle;
    content.appendChild(subtitleEl);
  }

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'toast__close';
  closeButton.setAttribute('aria-label', 'Dismiss notification');
  const closeIcon = document.createElement('i');
  closeIcon.className = 'fas fa-times';
  closeButton.appendChild(closeIcon);

  const progress = document.createElement('div');
  progress.className = 'toast__progress';
  progress.setAttribute('aria-hidden', 'true');
  const progressBar = document.createElement('span');
  progressBar.className = 'toast__progress-bar';
  progress.appendChild(progressBar);

  toast.append(accent, iconWrap, content, closeButton, progress);
  container.appendChild(toast);

  const closeBtn = closeButton;
  let hideTimer = null;
  let removeTimer = null;

  const removeToast = () => {
    if (removeTimer) clearTimeout(removeTimer);
    if (!toast.isConnected) return;
    toast.classList.add('toast--exit');
    removeTimer = setTimeout(() => {
      toast.remove();
    }, 320);
  };

  const scheduleHide = () => {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(removeToast, duration);
  };

  const dismiss = () => {
    if (hideTimer) clearTimeout(hideTimer);
    removeToast();
  };

  closeBtn?.addEventListener('click', dismiss);
  toast.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') dismiss();
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  scheduleHide();
}

// =====================================================
// PROJECT CARD TILT EFFECT
// =====================================================
function initCardTilt() {
  if (window.matchMedia('(max-width: 768px)').matches) return;

  $$('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotX = (-y / rect.height) * 6;
      const rotY = (x / rect.width) * 6;
      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// =====================================================
// PROJECT CAROUSEL (MOBILE)
// =====================================================
function initProjectCarousel() {
  const grid = $('.projects-grid');
  const cards = $$('.project-card', grid);
  const dotsContainer = $('#projectsCarouselDots');
  if (!grid || !cards.length || !dotsContainer) return;

  const mobileQuery = window.matchMedia('(max-width: 640px)');
  let dotButtons = [];
  let rafId = null;

  const setActiveDot = (index) => {
    dotButtons.forEach((dot, i) => dot.classList.toggle('active', i === index));
  };

  const getClosestCardIndex = () => {
    const centerX = grid.scrollLeft + (grid.clientWidth / 2);
    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + (card.offsetWidth / 2);
      const distance = Math.abs(cardCenter - centerX);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  };

  const syncActiveDot = () => {
    if (!mobileQuery.matches) return;
    setActiveDot(getClosestCardIndex());
  };

  const renderDots = () => {
    dotsContainer.innerHTML = '';
    dotButtons = cards.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'projects-carousel-dot';
      dot.setAttribute('aria-label', `Show project ${index + 1}`);
      dot.addEventListener('click', () => {
        if (!mobileQuery.matches) return;
        const targetCard = cards[index];
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
        setActiveDot(index);
      });
      dotsContainer.appendChild(dot);
      return dot;
    });
  };

  const onScroll = () => {
    if (!mobileQuery.matches) return;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      syncActiveDot();
    });
  };

  renderDots();
  syncActiveDot();

  grid.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncActiveDot, { passive: true });

  const handleBreakpoint = () => {
    if (mobileQuery.matches) {
      syncActiveDot();
    } else {
      setActiveDot(0);
    }
  };

  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', handleBreakpoint);
  else mobileQuery.addListener(handleBreakpoint);
}

// =====================================================
// SKILLS CAROUSEL (MOBILE)
// =====================================================
function initSkillsCarousel() {
  const grid = $('.skills-carousel');
  const slides = $$('.skill-slide', grid);
  const dotsContainer = $('#skillsCarouselDots');
  if (!grid || !slides.length || !dotsContainer) return;

  const mobileQuery = window.matchMedia('(max-width: 640px)');
  let dotButtons = [];
  let rafId = null;

  const setActiveDot = (index) => {
    dotButtons.forEach((dot, i) => dot.classList.toggle('active', i === index));
  };

  const getClosestSlideIndex = () => {
    const centerX = grid.scrollLeft + (grid.clientWidth / 2);
    let closestIndex = 0;
    let closestDistance = Infinity;

    slides.forEach((slide, index) => {
      const slideCenter = slide.offsetLeft + (slide.offsetWidth / 2);
      const distance = Math.abs(slideCenter - centerX);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  };

  const syncActiveDot = () => {
    if (!mobileQuery.matches) return;
    setActiveDot(getClosestSlideIndex());
  };

  const renderDots = () => {
    dotsContainer.innerHTML = '';
    dotButtons = slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'skills-carousel-dot';
      dot.setAttribute('aria-label', `Show skill category ${index + 1}`);
      dot.addEventListener('click', () => {
        if (!mobileQuery.matches) return;
        const slide = slides[index];
        slide.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
        setActiveDot(index);
      });
      dotsContainer.appendChild(dot);
      return dot;
    });
  };

  const onScroll = () => {
    if (!mobileQuery.matches) return;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      syncActiveDot();
    });
  };

  renderDots();
  syncActiveDot();

  grid.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncActiveDot, { passive: true });

  const handleBreakpoint = () => {
    if (mobileQuery.matches) {
      syncActiveDot();
    } else {
      setActiveDot(0);
    }
  };

  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', handleBreakpoint);
  else mobileQuery.addListener(handleBreakpoint);
}

// =====================================================
// INIT ALL
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initHeader();
  initMobileMenu();
  initActiveNav();
  initSmoothScroll();
  initBackToTop();
  initThemeToggle();
  initTypingAnimation();
  initCounters();
  initSkillBars();
  initScrollAnimations();
  initHeroCanvas();
  initContactForm();
  initCardTilt();
  initProjectCarousel();
  initSkillsCarousel();
});
