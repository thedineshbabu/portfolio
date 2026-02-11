/**
 * app.js — Main application controller
 * 
 * Handles:
 * - Navbar active link highlighting on scroll
 * - Hamburger menu toggle for mobile navigation
 * - IntersectionObserver for scroll-reveal animations
 * - Skill bar fill animation on scroll
 * - Smooth scroll for anchor links
 * - Close mobile nav on link click
 * 
 * @module app
 */

(function () {
  'use strict';

  // === DOM References ===
  /** @type {HTMLElement} Hamburger button */
  const hamburger = document.getElementById('hamburger');

  /** @type {HTMLElement} Mobile navigation overlay */
  const mobileNav = document.getElementById('mobileNav');

  /** @type {NodeListOf<HTMLElement>} All nav links (desktop + mobile) */
  const allNavLinks = document.querySelectorAll('.navbar__links a, .mobile-nav__links a');

  /** @type {NodeListOf<HTMLElement>} All page sections with IDs */
  const sections = document.querySelectorAll('section[id]');

  /** @type {HTMLElement} The navbar container */
  const navbar = document.getElementById('navbar');

  // ======================================================
  // HAMBURGER MENU — Toggle mobile navigation
  // ======================================================

  /**
   * Toggles the mobile navigation menu open/closed.
   * Also toggles the hamburger icon animation (X shape).
   */
  function toggleMobileNav() {
    hamburger.classList.toggle('active');
    mobileNav.classList.toggle('open');
    // Prevent body scroll when menu is open
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMobileNav);
  }

  // Close mobile nav when a link is clicked
  document.querySelectorAll('.mobile-nav__links a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (mobileNav.classList.contains('open')) {
        toggleMobileNav();
      }
    });
  });

  // ======================================================
  // ACTIVE NAV LINK — Highlight the currently visible section
  // ======================================================

  /**
   * Updates the 'active' class on nav links based on which section
   * is currently in the viewport. Uses scroll position calculation.
   */
  function updateActiveNavLink() {
    var scrollY = window.scrollY;
    var navHeight = navbar ? navbar.offsetHeight : 60;

    sections.forEach(function (section) {
      var sectionTop = section.offsetTop - navHeight - 100;
      var sectionBottom = sectionTop + section.offsetHeight;
      var sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        // Remove active from all links, then add to matching ones
        allNavLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + sectionId) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Debounced scroll listener for nav highlighting
  var scrollTimeout;
  window.addEventListener('scroll', function () {
    if (scrollTimeout) clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(updateActiveNavLink, 50);
  });

  // Run once on load to set initial active state
  updateActiveNavLink();

  // ======================================================
  // SCROLL REVEAL — IntersectionObserver for animations
  // ======================================================

  /**
   * Creates an IntersectionObserver that adds the 'active' class
   * to elements when they scroll into view (threshold: 15%).
   * Elements must have the 'reveal' class (or variants).
   * @type {IntersectionObserver}
   */
  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Stop observing once revealed (one-time animation)
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    }
  );

  /**
   * Finds all elements with reveal classes and observes them.
   * Called on page load and after dynamic content (blog cards) is injected.
   * Exposed globally so blog.js can call it after rendering cards.
   */
  function observeRevealElements() {
    var revealEls = document.querySelectorAll(
      '.reveal, .reveal--left, .reveal--right, .reveal--scale'
    );
    revealEls.forEach(function (el) {
      // Only observe if not already revealed
      if (!el.classList.contains('active')) {
        revealObserver.observe(el);
      }
    });
  }

  // Expose globally for blog.js to call after dynamic rendering
  window.observeRevealElements = observeRevealElements;

  // Initial observation
  observeRevealElements();

  // ======================================================
  // SKILL BAR FILL — Animate skill bars on scroll
  // ======================================================

  /**
   * Observer for skill bar fill animations.
   * When a skill bar enters the viewport, sets its width to the
   * data-width attribute value, triggering the CSS transition.
   * @type {IntersectionObserver}
   */
  var skillBarObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var fillEl = entry.target;
          var targetWidth = fillEl.getAttribute('data-width') || '0';
          fillEl.style.width = targetWidth + '%';
          fillEl.classList.add('animate');
          skillBarObserver.unobserve(fillEl);
        }
      });
    },
    {
      threshold: 0.3,
      rootMargin: '0px 0px -30px 0px'
    }
  );

  // Observe all skill bar fill elements
  document.querySelectorAll('.skill-bar__fill').forEach(function (bar) {
    skillBarObserver.observe(bar);
  });

  // ======================================================
  // CONTACT FORM — Basic client-side validation & feedback
  // ======================================================

  /** @type {HTMLFormElement} The contact form */
  var contactForm = document.getElementById('contactForm');

  /** @type {HTMLElement} Form status message element */
  var formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault(); // Prevent actual form submission (no backend yet)

      var name = document.getElementById('contactName').value.trim();
      var email = document.getElementById('contactEmail').value.trim();
      var message = document.getElementById('contactMessage').value.trim();

      // Basic validation
      if (!name || !email || !message) {
        showFormStatus('$ error: all fields are required.', 'var(--accent-red)');
        return;
      }

      // Simple email format check
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFormStatus('$ error: please enter a valid email address.', 'var(--accent-red)');
        return;
      }

      // Simulate successful submission (wire to Formspree/EmailJS later)
      showFormStatus('$ message sent successfully! I\'ll get back to you soon.', 'var(--accent-green)');
      contactForm.reset();

      // Hide the status message after 5 seconds
      setTimeout(function () {
        if (formStatus) formStatus.style.display = 'none';
      }, 5000);
    });
  }

  /**
   * Displays a status message below the contact form.
   * @param {string} text - The message text
   * @param {string} color - CSS color value
   */
  function showFormStatus(text, color) {
    if (formStatus) {
      formStatus.textContent = text;
      formStatus.style.color = color;
      formStatus.style.display = 'block';
    }
  }

  // ======================================================
  // NAVBAR SCROLL EFFECT — Add shadow on scroll
  // ======================================================

  /**
   * Adds a subtle border/shadow to the navbar when the user
   * has scrolled past the top of the page.
   */
  window.addEventListener('scroll', function () {
    if (navbar) {
      if (window.scrollY > 10) {
        navbar.style.boxShadow = '0 2px 16px var(--shadow-color)';
      } else {
        navbar.style.boxShadow = 'none';
      }
    }
  });

})();

