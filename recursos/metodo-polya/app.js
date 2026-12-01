// Toggle historical section
function toggleHistorical() {
  const grid = document.getElementById('historicalGrid');
  const hint = document.getElementById('historicalToggleHint');
  if (grid.style.display === 'none') {
    grid.style.display = 'grid';
    hint.textContent = 'Figuras históricas, tipos de problemas y ensayos incluidos en el diccionario — clic para contraer ▴';
    grid.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
  } else {
    grid.style.display = 'none';
    hint.textContent = 'Figuras históricas, tipos de problemas y ensayos incluidos en el diccionario — clic para expandir ▾';
  }
}

// Role tab switching
function switchRole(btn, role, fase) {
  const section = btn.closest('.phase-section') || btn.closest('.phase-body').parentElement;
  const tabs = btn.parentElement.querySelectorAll('.role-tab');
  tabs.forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  
  const contents = section.querySelectorAll('.role-content');
  contents.forEach(c => c.classList.remove('active'));
  
  const target = document.getElementById(`${fase}-${role}`);
  if (target) target.classList.add('active');
}

// Scroll-triggered animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// Sticky nav
const stickyNav = document.getElementById('stickyNav');
const heroSection = document.querySelector('.hero');

const navObserver = new IntersectionObserver(([entry]) => {
  stickyNav.classList.toggle('visible', !entry.isIntersecting);
}, { threshold: 0 });

navObserver.observe(heroSection);

// Active nav link highlighting
const sections = document.querySelectorAll('.phase-section, .heuristics-section, .teacher-deep-section');
const navLinks = stickyNav.querySelectorAll('a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.3 });

sections.forEach(sec => sectionObserver.observe(sec));
