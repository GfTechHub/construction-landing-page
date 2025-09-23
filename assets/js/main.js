// main.js
// small utilities: reveal on scroll, form demo handling, collapse nav on link click.

document.addEventListener('DOMContentLoaded', function() {
  // Reveal elements
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('show');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(r => obs.observe(r));
  } else {
    reveals.forEach(r => r.classList.add('show'));
  }
  
  // Mobile nav collapse on click
  const navLinks = document.querySelectorAll('.navbar .nav-link');
  const navCollapseEl = document.getElementById('navMenu');
  if (navCollapseEl) {
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        const toggler = document.querySelector('.navbar-toggler');
        if (toggler && getComputedStyle(toggler).display !== 'none') {
          const bsCollapse = bootstrap.Collapse.getInstance(navCollapseEl) || new bootstrap.Collapse(navCollapseEl, { toggle: false });
          bsCollapse.hide();
        }
      });
    });
  }
  
  // Contact form demo behavior (replace with server integration later)
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      // simple success UI
      const btn = contactForm.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Sending…';
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = orig;
        alert('Thanks! Your request has been received. We will contact you shortly.');
        contactForm.reset();
      }, 900);
    });
  }
});

document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  alert("✅ Thank you! We’ll get back to you soon.");
  e.target.reset();
});