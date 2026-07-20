
(function() {
  'use strict';

  
  document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
      var href = this.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        // Close mobile menu if open
        closeMenu();
        // FIX: use scrollIntoView with behavior (works on all modern browsers)
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  
  var nav = document.getElementById('mainNav');
  var lastScrollY = 0;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    nav.classList.toggle('scrolled', y > 60);
    lastScrollY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  // Run once on load
  onScroll();

  
  var heroBg = document.getElementById('heroBg');

  // Trigger loaded state for CSS transition
  requestAnimationFrame(function() {
    heroBg.classList.add('loaded');
  });

  // FIX: Only add parallax on non-touch, non-iOS devices
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  var isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!isIOS && !isTouchDevice) {
    window.addEventListener('scroll', function() {
      var y = window.scrollY || window.pageYOffset;
      var maxScroll = window.innerHeight;
      if (y < maxScroll) {
        heroBg.style.transform = 'translateY(' + (y * 0.25) + 'px)';
      }
    }, { passive: true });
  }

  
  var menuOpen = false;

  window.toggleMenu = function() {
    menuOpen = !menuOpen;
    var menu = document.getElementById('mobileMenu');
    var btn = document.getElementById('hamburger');
    menu.classList.toggle('open', menuOpen);
    btn.classList.toggle('open', menuOpen);
    btn.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
    // FIX: prevent body scroll when menu is open (iOS compatible)
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  };

  window.closeMenu = function() {
    if (!menuOpen) return;
    menuOpen = false;
    var menu = document.getElementById('mobileMenu');
    var btn = document.getElementById('hamburger');
    menu.classList.remove('open');
    btn.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  
  var scrollY = 0;

  window.openModal = function() {
    var overlay = document.getElementById('modalOverlay');
    var form = document.getElementById('modalForm');
    var success = document.getElementById('formSuccess');
    form.style.display = 'block';
    success.style.display = 'none';
    overlay.classList.add('open');
    // FIX: lock body scroll on iOS (save position first)
    scrollY = window.scrollY || window.pageYOffset;
    document.body.style.position = 'fixed';
    document.body.style.top = '-' + scrollY + 'px';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  };

  window.closeModal = function() {
    var overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('open');
    // FIX: restore body scroll on iOS
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    window.scrollTo(0, scrollY);
  };

  window.handleOverlayClick = function(e) {
    if (e.target === document.getElementById('modalOverlay')) {
      closeModal();
    }
  };

  window.submitForm = function() {
    var nome = document.getElementById('nome').value.trim();
    var tel  = document.getElementById('tel').value.trim();
    var tipo = document.getElementById('tipo').value;
    if (!nome || !tel || !tipo) {
      // FIX: use alert (works on all devices) or custom message
      alert('Por favor, preencha nome, telefone e tipo de evento.');
      return;
    }
    document.getElementById('modalForm').style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
  };

  // Close on ESC key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
  });

  
  function makeVisible(el) {
    el.classList.add('visible');
  }

  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          makeVisible(entry.target);
          ro.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-stagger').forEach(function(el) {
      ro.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-stagger').forEach(makeVisible);
  }

  
  function animCounter(el, target, suffix, duration) {
    var start = 0;
    var startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var current = Math.floor(progress * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var statsObs = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.stat-num').forEach(function(el) {
            var target = parseInt(el.dataset.target || '0', 10);
            var suffix = el.dataset.suffix || '';
            animCounter(el, target, suffix, 1400);
          });
          statsObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    var statsEl = document.querySelector('.stats-row');
    if (statsEl) statsObs.observe(statsEl);
  } else {
    // Fallback: show final values immediately
    document.querySelectorAll('.stat-num').forEach(function(el) {
      var target = parseInt(el.dataset.target || '0', 10);
      var suffix = el.dataset.suffix || '';
      el.textContent = target + suffix;
    });
  }

})();


(function () {
  document.querySelectorAll('[data-modal-trigger]').forEach(function (element) { element.addEventListener('click', function (event) { event.preventDefault(); openModal(); }); });
  document.querySelectorAll('[data-menu-modal-trigger]').forEach(function (element) { element.addEventListener('click', function (event) { event.preventDefault(); closeMenu(); openModal(); }); });
  document.querySelectorAll('[data-close-menu]').forEach(function (element) { element.addEventListener('click', closeMenu); });
  document.querySelectorAll('[data-menu-toggle]').forEach(function (element) { element.addEventListener('click', toggleMenu); });
  document.querySelectorAll('[data-modal-close]').forEach(function (element) { element.addEventListener('click', closeModal); });
  document.querySelectorAll('[data-modal-overlay]').forEach(function (element) { element.addEventListener('click', handleOverlayClick); });
  document.querySelectorAll('[data-form-submit]').forEach(function (element) { element.addEventListener('click', submitForm); });
}());
