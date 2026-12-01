function toggleExpand(id) {
  const el = document.getElementById(id);
  const body = el.querySelector('.expandable-body');
  const inner = el.querySelector('.expandable-body-inner');
  
  if (el.classList.contains('open')) {
    el.classList.remove('open');
    body.style.maxHeight = '0';
  } else {
    // Close others in the same section
    el.closest('.section').querySelectorAll('.expandable.open').forEach(other => {
      if (other !== el) {
        other.classList.remove('open');
        other.querySelector('.expandable-body').style.maxHeight = '0';
      }
    });
    el.classList.add('open');
    body.style.maxHeight = inner.scrollHeight + 40 + 'px';
  }
}

// Initialize open expandables
document.querySelectorAll('.expandable.open').forEach(el => {
  const body = el.querySelector('.expandable-body');
  const inner = el.querySelector('.expandable-body-inner');
  body.style.maxHeight = inner.scrollHeight + 40 + 'px';
});

// Scroll animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// Active nav link — uses IntersectionObserver to avoid scroll-event layout thrashing
const navLinks = document.querySelectorAll('.toc a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

document.querySelectorAll('.section').forEach(s => navObserver.observe(s));
