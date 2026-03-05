/* ============================================
   SUPERETTE JEAN MONNET - JavaScript
   Micro-interactions & responsive behavior
   ============================================ */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Mobile Navigation (hamburger anime) ---
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var navOverlay = document.getElementById('nav-overlay');

  function toggleNav() {
    burger.classList.toggle('active');
    nav.classList.toggle('open');
    if (navOverlay) navOverlay.classList.toggle('active');
    var isOpen = nav.classList.contains('open');
    document.body.style.overflow = isOpen ? 'hidden' : '';
    burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    burger.setAttribute('aria-label', isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
  }

  function closeNav() {
    burger.classList.remove('active');
    nav.classList.remove('open');
    if (navOverlay) navOverlay.classList.remove('active');
    document.body.style.overflow = '';
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Ouvrir le menu de navigation');
  }

  if (burger) {
    burger.addEventListener('click', toggleNav);
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeNav);
  }

  document.querySelectorAll('.nav__link').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  // Close nav on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) {
      closeNav();
    }
  });

  // --- Header scroll effect (transparent → solid + shadow) ---
  var header = document.getElementById('header');
  var isHomePage = !!document.querySelector('.hero');

  // On hero pages, start transparent
  if (isHomePage && header) {
    header.classList.add('header--transparent');
  }

  var lastScrollY = 0;

  function handleScroll() {
    var scrollY = window.scrollY;

    if (header) {
      if (scrollY > 50) {
        header.classList.add('header--scrolled');
        header.classList.remove('header--transparent');
      } else {
        header.classList.remove('header--scrolled');
        if (isHomePage) {
          header.classList.add('header--transparent');
        }
      }
    }

    lastScrollY = scrollY;
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  // Run once on load
  handleScroll();

  // --- Scroll to top (apparait apres 300px, style neon) ---
  var scrollTopBtn = document.getElementById('scroll-top');

  function handleScrollTop() {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }

  if (scrollTopBtn) {
    window.addEventListener('scroll', handleScrollTop, { passive: true });
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // --- Smooth scroll pour ancres internes ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var headerOffset = header ? header.offsetHeight : 0;
        var targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
          top: targetPosition,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    });
  });

  // --- Scroll animations (fade-in + translate-up) avec IntersectionObserver ---
  var fadeElements = document.querySelectorAll('.fade-in');

  if (fadeElements.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Stagger delay for sibling elements
            var parent = entry.target.parentElement;
            var siblings = parent ? parent.querySelectorAll('.fade-in') : [];
            var index = Array.prototype.indexOf.call(siblings, entry.target);
            var delay = index * 100; // 100ms stagger

            setTimeout(function () {
              entry.target.classList.add('visible');
            }, delay);

            fadeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    fadeElements.forEach(function (el) {
      fadeObserver.observe(el);
    });
  } else {
    // Fallback: show all immediately
    fadeElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // --- Lightbox (Gallery) ---
  var lightbox = document.getElementById('lightbox');
  var lightboxContent = document.getElementById('lightbox-content');
  var lightboxClose = document.getElementById('lightbox-close');
  var galleryItems = document.querySelectorAll('.gallery-item');

  if (lightbox && galleryItems.length > 0) {
    galleryItems.forEach(function (item) {
      item.addEventListener('click', function () {
        var caption = item.getAttribute('data-caption') || '';
        var imageEl = item.querySelector('.gallery-item__image');
        var imgTag = imageEl.tagName === 'IMG' ? imageEl : imageEl.querySelector('img');

        if (imgTag) {
          lightboxContent.innerHTML =
            '<img src="' + imgTag.src + '" alt="' + caption + '" style="max-width:100%;max-height:80vh;border-radius:8px;">' +
            '<p>' + caption + '</p>';
        } else {
          var bgStyle = window.getComputedStyle(imageEl).background;
          lightboxContent.innerHTML =
            '<div style="width:80vw;max-width:600px;height:50vh;border-radius:8px;background:' + bgStyle + ';display:flex;align-items:center;justify-content:center;">' +
              '<span style="color:rgba(255,255,255,0.5);font-family:Montserrat,sans-serif;font-weight:700;font-size:1.2rem;letter-spacing:2px;border:2px dashed rgba(255,255,255,0.3);padding:1rem 2rem;border-radius:8px;">' + caption + '</span>' +
            '</div>' +
            '<p>' + caption + '</p>';
        }

        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // --- Contact form handling avec animation de chargement ---
  var contactForm = document.getElementById('contact-form');
  var toast = document.getElementById('toast');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var originalText = submitBtn.textContent;
      var formData = new FormData(contactForm);

      // Loading state
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';
      submitBtn.style.opacity = '0.7';
      submitBtn.style.cursor = 'wait';

      fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      })
        .then(function (response) {
          if (response.ok) {
            contactForm.reset();
            showToast('Message envoye avec succes !');
            // Success pulse on button
            submitBtn.textContent = 'Envoye !';
            submitBtn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
            submitBtn.style.boxShadow = '0 0 15px rgba(34, 197, 94, 0.5)';
            setTimeout(function () {
              submitBtn.textContent = originalText;
              submitBtn.style.background = '';
              submitBtn.style.boxShadow = '';
            }, 2000);
          } else {
            showToast('Erreur lors de l\'envoi. Veuillez reessayer.');
            submitBtn.textContent = originalText;
          }
        })
        .catch(function () {
          showToast('Erreur de connexion. Veuillez reessayer.');
          submitBtn.textContent = originalText;
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
          submitBtn.style.cursor = '';
        });
    });
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    setTimeout(function () {
      toast.classList.remove('visible');
    }, 3000);
  }

})();

/* --- Marquee defilement continu (requestAnimationFrame) --- */
(function () {
  'use strict';

  var marquee = document.querySelector('.marquee');
  if (!marquee) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var inner = marquee.querySelector('.marquee__inner');
  if (!inner) return;

  var wrapper = document.createElement('div');
  wrapper.className = 'marquee__wrapper';
  marquee.appendChild(wrapper);
  wrapper.appendChild(inner);

  var clone = inner.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  wrapper.appendChild(clone);

  var position = 0;
  var speed = 0.5;
  var paused = false;

  function animate() {
    if (!paused) {
      position -= speed;
      if (Math.abs(position) >= inner.scrollWidth + 25) {
        position = 0;
      }
      wrapper.style.transform = 'translateX(' + position + 'px)';
    }
    requestAnimationFrame(animate);
  }

  marquee.addEventListener('mouseenter', function () { paused = true; });
  marquee.addEventListener('mouseleave', function () { paused = false; });
  marquee.addEventListener('touchstart', function () { paused = true; }, { passive: true });
  marquee.addEventListener('touchend', function () {
    setTimeout(function () { paused = false; }, 1500);
  });

  requestAnimationFrame(animate);
})();
