// ===== PARTICLE BACKGROUND ANIMATION =====
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const COLORS = [
    'rgba(64, 192, 116, ',   // green-accent
    'rgba(255, 77, 158, ',   // pink-neon
    'rgba(110, 233, 160, ',  // green-light
    'rgba(248, 187, 208, ',  // pink-light
    'rgba(45, 106, 79, ',    // green-mid
  ];

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.opacity = Math.random() * 0.5 + 0.1;
      this.opacitySpeed = (Math.random() * 0.003 + 0.001) * (Math.random() < 0.5 ? 1 : -1);
      this.maxOpacity = this.opacity + Math.random() * 0.3;
      this.minOpacity = Math.max(0.05, this.opacity - Math.random() * 0.15);
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.opacity += this.opacitySpeed;
      if (this.opacity >= this.maxOpacity || this.opacity <= this.minOpacity) {
        this.opacitySpeed *= -1;
      }
      if (this.x < -10 || this.x > W + 10 || this.y < -10 || this.y > H + 10) {
        this.reset();
        this.x = Math.random() < 0.5 ? -5 : W + 5;
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.opacity + ')';
      ctx.fill();
    }
  }

  // Geometric shapes — hexagons / triangles
  class GeoShape {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 18 + 8;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.008;
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.speedY = (Math.random() - 0.5) * 0.25;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.opacity = Math.random() * 0.12 + 0.03;
      this.sides = Math.random() < 0.5 ? 3 : 6;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.rotation += this.rotSpeed;
      if (this.x < -30 || this.x > W + 30 || this.y < -30 || this.y > H + 30) {
        this.reset();
      }
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.beginPath();
      for (let i = 0; i < this.sides; i++) {
        const angle = (i / this.sides) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(angle) * this.size;
        const py = Math.sin(angle) * this.size;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = this.color + this.opacity + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Connection lines between close particles
  function drawConnections(particles) {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(64, 192, 116, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  const PARTICLE_COUNT = Math.min(80, Math.floor((W * H) / 14000));
  const SHAPE_COUNT = 15;

  const particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  const shapes = Array.from({ length: SHAPE_COUNT }, () => new GeoShape());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections(particles);
    shapes.forEach(s => { s.update(); s.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
})();


// ===== NAVIGATION =====
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNav();
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

hamburger.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    navLinks.classList.toggle('open');
  }
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

// Active nav link highlighting
function updateActiveNav() {
  const sections = ['home', 'about', 'projects', 'skills', 'education', 'contact'];
  const scrollPos = window.scrollY + 100;

  sections.forEach(id => {
    const section = document.getElementById(id);
    const navLink = document.getElementById(`nav-${id}`);
    if (!section || !navLink) return;

    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (scrollPos >= top && scrollPos < bottom) {
      navLinks.querySelectorAll('a').forEach(a => a.style.color = '');
      navLink.style.color = 'var(--green-accent)';
    }
  });
}


// ===== SCROLL REVEAL =====
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));


// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


// ===== MOUSE PARALLAX ON HERO IMAGE =====
const imageFrame = document.querySelector('.image-frame');
if (imageFrame) {
  document.addEventListener('mousemove', (e) => {
    const rect = document.getElementById('home').getBoundingClientRect();
    if (rect.bottom < 0) return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    imageFrame.style.transform = `translate(${dx * 8}px, ${dy * 8}px)`;
  });
}


// ===== TYPING ANIMATION ON HERO GREETING =====
const greetEl = document.querySelector('.hero-greeting');
if (greetEl) {
  const text = greetEl.textContent;
  greetEl.textContent = '';
  greetEl.style.opacity = '1';
  let i = 0;
  function typeChar() {
    if (i < text.length) {
      greetEl.textContent += text[i++];
      setTimeout(typeChar, 60);
    }
  }
  setTimeout(typeChar, 600);
}


// ===== CONTACT FORM HANDLER =====
function handleSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submit-btn');
  const original = btn.innerHTML;
  btn.innerHTML = '<span>✓</span> Message Sent!';
  btn.style.background = 'linear-gradient(135deg, var(--green-accent), var(--green-mid))';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = original;
    btn.style.background = '';
    btn.disabled = false;
    document.getElementById('contact-form').reset();
  }, 3500);
}


// ===== SKILL ITEMS STAGGER =====
const skillItems = document.querySelectorAll('.skill-list li');
skillItems.forEach((li, idx) => {
  li.style.opacity = '0';
  li.style.transform = 'translateX(-12px)';
  li.style.transition = `opacity 0.4s ease ${idx * 0.06}s, transform 0.4s ease ${idx * 0.06}s`;
});

const skillsSection = document.getElementById('skills');
if (skillsSection) {
  const skillObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      skillItems.forEach(li => {
        li.style.opacity = '1';
        li.style.transform = 'translateX(0)';
      });
      skillObserver.disconnect();
    }
  }, { threshold: 0.2 });
  skillObserver.observe(skillsSection);
}
