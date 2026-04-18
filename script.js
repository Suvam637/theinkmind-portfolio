/* ============================================================
   theinkmind — script.js
   Handles: sticky nav, hamburger menu, smooth scroll,
            scroll-reveal, form feedback, footer year.
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. SET FOOTER YEAR DYNAMICALLY
  ---------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ----------------------------------------------------------
     2. STICKY NAVBAR — add .scrolled class past threshold
  ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  /* ----------------------------------------------------------
     3. HAMBURGER MENU — toggle mobile drawer
  ---------------------------------------------------------- */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    });

    /* Close when any mobile link is tapped */
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-link');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    /* Close when clicking outside the menu */
    document.addEventListener('click', function (e) {
      if (!navbar.contains(e.target)) closeMenu();
    });
  }

  /* ----------------------------------------------------------
     4. SMOOTH SCROLL — override default anchor jump with
        offset compensation for the fixed navbar height.
        (CSS scroll-behavior:smooth already handles basic
         same-page links, but this ensures the navbar offset
         is respected reliably across all browsers.)
  ---------------------------------------------------------- */
  const NAV_HEIGHT = 64; // matches --nav-h in CSS

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      closeMenu(); // close hamburger if open

      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     5. SCROLL REVEAL — observe elements with .reveal and
        .reveal-stagger and add .visible when they enter
        the viewport.
  ---------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    const revealOptions = {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.12,
    };

    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // fire once
        }
      });
    }, revealOptions);

    /* Attach reveal classes dynamically so they degrade
       gracefully if JS is disabled (elements stay visible). */
    const revealTargets = [
      '.section-header',
      '.gallery-item',
      '.commission-card',
      '.contact-channels',
      '.contact-form-wrap',
      '.commissions-lead',
      '.hero-copy',
      '.hero-frame',
    ];

    revealTargets.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        el.classList.add('reveal');
        revealObserver.observe(el);
      });
    });

    /* Stagger gallery grid */
    const galleryGrid = document.querySelector('.gallery-grid');
    if (galleryGrid) {
      galleryGrid.classList.add('reveal-stagger');
      revealObserver.observe(galleryGrid);
    }

    /* Stagger commission cards */
    const commissionCards = document.querySelector('.commission-cards');
    if (commissionCards) {
      commissionCards.classList.add('reveal-stagger');
      revealObserver.observe(commissionCards);
    }
  }

  /* ----------------------------------------------------------
     6. CONTACT FORM — friendly feedback on submit
        (No backend; just UX polish until you wire it up)
  ---------------------------------------------------------- */
  window.handleFormSubmit = function (e) {
    e.preventDefault();
    const form     = e.target;
    const feedback = document.getElementById('formFeedback');

    /* Basic client-side validation */
    const name    = form.querySelector('#name').value.trim();
    const email   = form.querySelector('#email').value.trim();
    const message = form.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      showFeedback(feedback, '— please fill in all required fields.', true);
      return;
    }

    if (!isValidEmail(email)) {
      showFeedback(feedback, '— that email address doesn\'t look right.', true);
      return;
    }

    /* Simulate sending (replace this block with a fetch/formspree call) */
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(function () {
      showFeedback(feedback, '— message received! I\'ll be in touch soon.', false);
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
    }, 1200);
  };

  function showFeedback(el, msg, isError) {
    el.textContent = msg;
    el.style.color = isError ? '#c0392b' : 'var(--accent-dark)';

    /* Auto-clear after 5s */
    clearTimeout(el._clearTimer);
    el._clearTimer = setTimeout(function () {
      el.textContent = '';
    }, 5000);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ----------------------------------------------------------
     7. ACTIVE NAV LINK — highlight the current section
        in the desktop nav as the user scrolls.
  ---------------------------------------------------------- */
  const sections   = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  function updateActiveLink() {
    let current = '';
    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - NAV_HEIGHT - 80;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navAnchors.forEach(function (a) {
      a.classList.remove('active');
      if (a.getAttribute('href') === '#' + current) {
        a.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });

})();