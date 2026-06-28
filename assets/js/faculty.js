/**
 * Faculty Portfolio – Custom JavaScript
 * Prof. Komal Sunil Munde | CSE | MIT University
 * 
 * Features:
 * - Single DOMContentLoaded entry point
 * - Debounced scroll listeners
 * - Data-driven publications & projects rendering
 * - Abstract toggle functionality
 * - Clipboard API for BibTeX
 * - Reduced motion support
 * - Counter animation with IntersectionObserver
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /* ─── 0. Configuration & Utilities ──────────────────────── */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Debounce utility for scroll events
  function debounce(func, wait = 16) {
    let timeout;
    return function (...args) {
      const context = this;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
  }

  // Throttle using requestAnimationFrame for smooth scroll handling
  function throttleScroll(action) {
    let isTicking = false;
    return function () {
      if (!isTicking) {
        window.requestAnimationFrame(() => {
          action();
          isTicking = false;
        });
        isTicking = true;
      }
    };
  }

  /* ─── 1. Navigation Active State on Scroll ─────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navmenu ul li a.nav-link');
  
  function updateActiveNav() {
    const scrollPos = window.scrollY + 150; // Offset for fixed header
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      
      if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
        const id = section.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }
    });
  }
  
  window.addEventListener('scroll', throttleScroll(updateActiveNav), { passive: true });
  updateActiveNav(); // Initial check

  /* ─── 2. Smooth Scroll for Anchor Links ────────────────── */
  const scrollLinks = document.querySelectorAll('.nav-link.scrollto, .hero-actions a, .contact-cv-btn, .faculty-skip-link');
  
  scrollLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      
      if (href && href.startsWith('#') && href.length > 1) {
        const target = document.querySelector(href);
        
        if (target) {
          e.preventDefault();
          const offset = 80; // Height of fixed header
          const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
          
          window.scrollTo({
            top: targetPos,
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });

          // Set focus for accessibility (skip link target)
          if (this.classList.contains('faculty-skip-link')) {
            target.setAttribute('tabindex', '-1');
            target.focus();
          }

          // Close mobile nav if open
          const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
          if (document.body.classList.contains('mobile-nav-active')) {
            document.body.classList.remove('mobile-nav-active');
            if (mobileNavToggle) {
              mobileNavToggle.classList.remove('bi-x');
              mobileNavToggle.classList.add('bi-list');
            }
          }
        }
      }
    });
  });

  /* ─── 3. Scroll Top Button Visibility ──────────────────── */
  const scrollTopBtn = document.querySelector('#scroll-top');
  
  if (scrollTopBtn) {
    const toggleScrollTop = () => {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('active');
      } else {
        scrollTopBtn.classList.remove('active');
      }
    };
    
    window.addEventListener('scroll', throttleScroll(toggleScrollTop), { passive: true });
    
    scrollTopBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ─── 4. Counter Animation (IntersectionObserver) ──────── */
  function animateCounters() {
    if (prefersReducedMotion) return; // Skip animation if user prefers reduced motion
    
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
      const text = counter.textContent.trim();
      const match = text.match(/^(\d+)/);
      
      if (match) {
        const target = parseInt(match[1]);
        const suffix = text.replace(match[1], ''); // Keep + or other symbols
        let current = 0;
        const increment = Math.ceil(target / 40); // 40 steps
        
        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          counter.textContent = current + suffix;
        }, 40);
      }
    });
  }

  // Observe Hero stats and Impact stats
  const statContainers = document.querySelectorAll('.hero-stats, .impact-grid');
  
  if (statContainers.length > 0 && window.IntersectionObserver) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Find counters within this specific container
          const countersInContainer = entry.target.querySelectorAll('.stat-number');
          
          if (!prefersReducedMotion) {
            countersInContainer.forEach(counter => {
              const text = counter.textContent.trim();
              const match = text.match(/^(\d+)/);
              if (match) {
                const target = parseInt(match[1]);
                const suffix = text.replace(match[1], '');
                let current = 0;
                const increment = Math.ceil(target / 40);
                
                const timer = setInterval(() => {
                  current += increment;
                  if (current >= target) {
                    current = target;
                    clearInterval(timer);
                  }
                  counter.textContent = current + suffix;
                }, 40);
              }
            });
          }
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    
    statContainers.forEach(container => observer.observe(container));
  }

  /* ─── 5. Data-Driven Publications Rendering ────────────── */
  const publicationsData = [
    {
      id: "pub-1",
      type: "Journal",
      typeClass: "journal",
      title: "Intelligent Systems for Automated Software Testing: A Review",
      authors: ["Komal S. Munde", "Dr. A. N. Researcher"],
      venue: "International Journal of Computer Science and Engineering (IJCSE), 2025, Vol. 13",
      doi: "https://doi.org/10.xxxx/ijcse.2025.xx",
      abstract: "This paper reviews the application of artificial intelligence and machine learning techniques in automating the software testing lifecycle. We analyze 50+ recent studies to identify patterns in test case generation, execution, and defect prediction.",
      pdfUrl: "#",
      bibtex: "@article{munde2025intelligent,\n  title={Intelligent Systems for Automated Software Testing: A Review},\n  author={Munde, Komal S. and Researcher, A. N.},\n  journal={International Journal of Computer Science and Engineering (IJCSE)},\n  volume={13},\n  year={2025}\n}"
    },
    {
      id: "pub-2",
      type: "Conference",
      typeClass: "conference",
      title: "Adaptive Learning Pathways using Graph Neural Networks",
      authors: ["Komal S. Munde", "Prof. B. C. Scholar"],
      venue: "IEEE International Conference on Advanced Computing (ICAC), 2024",
      doi: "https://doi.org/10.xxxx/icac.2024.xx",
      abstract: "We propose a novel recommendation engine for e-learning platforms using Graph Neural Networks (GNNs). The system models student interactions as a bipartite graph, outperforming traditional collaborative filtering methods by 14%.",
      pdfUrl: "#",
      bibtex: "@inproceedings{munde2024adaptive,\n  title={Adaptive Learning Pathways using Graph Neural Networks},\n  author={Munde, Komal S. and Scholar, B. C.},\n  booktitle={IEEE International Conference on Advanced Computing (ICAC)},\n  year={2024}\n}"
    },
    {
      id: "pub-3",
      type: "Workshop",
      typeClass: "workshop",
      title: "Optimizing Java Microservices with GraalVM",
      authors: ["Komal S. Munde"],
      venue: "Software Engineering Workshop, MIT Pune, 2023",
      doi: "",
      abstract: "An exploration of GraalVM ahead-of-time (AOT) compilation for Spring Boot microservices, demonstrating a 60% reduction in startup time and memory footprint compared to the standard JVM.",
      pdfUrl: "#",
      bibtex: "@misc{munde2023graalvm,\n  title={Optimizing Java Microservices with GraalVM},\n  author={Munde, Komal S.},\n  year={2023},\n  note={Workshop presentation}\n}"
    }
  ];

  const publicationsContainer = document.getElementById('publications-list');
  
  if (publicationsContainer && publicationsData.length > 0) {
    let html = '';
    
    publicationsData.forEach((pub, index) => {
      // Bold the faculty's name in authors list
      const formattedAuthors = pub.authors.map(author => 
        author.includes('Munde') ? `<strong>${author}</strong>` : author
      ).join(', ');
      
      const titleElement = pub.doi 
        ? `<a href="${pub.doi}" target="_blank" rel="noopener noreferrer">${pub.title}</a>`
        : pub.title;

      html += `
        <div class="publication-card" data-aos="fade-up" data-aos-delay="${100 + (index * 50)}">
          <span class="publication-type-badge publication-type-badge--${pub.typeClass}">${pub.type}</span>
          <h3 class="publication-title">${titleElement}</h3>
          <p class="publication-authors">${formattedAuthors}</p>
          <p class="publication-venue">${pub.venue}</p>
          
          <div class="publication-abstract" id="abstract-${pub.id}">
            <strong>Abstract:</strong> ${pub.abstract}
          </div>
          
          <div class="publication-actions">
            <button class="publication-action-btn toggle-abstract-btn" aria-expanded="false" aria-controls="abstract-${pub.id}">
              <i class="bi bi-justify-left"></i> <span>Show Abstract</span>
            </button>
            ${pub.pdfUrl !== '#' && pub.pdfUrl !== '' ? `<a href="${pub.pdfUrl}" target="_blank" rel="noopener noreferrer" class="publication-action-btn"><i class="bi bi-file-earmark-pdf"></i> PDF</a>` : ''}
            ${pub.doi ? `<a href="${pub.doi}" target="_blank" rel="noopener noreferrer" class="publication-action-btn"><i class="bi bi-link-45deg"></i> DOI</a>` : ''}
            <button class="publication-action-btn copy-bibtex-btn" data-bibtex="${encodeURIComponent(pub.bibtex)}">
              <i class="bi bi-clipboard"></i> BibTeX
            </button>
          </div>
        </div>
      `;
    });
    
    publicationsContainer.innerHTML = html;
    
    // Attach event listeners for Abstract Toggle
    const abstractBtns = publicationsContainer.querySelectorAll('.toggle-abstract-btn');
    abstractBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        const targetId = this.getAttribute('aria-controls');
        const abstractDiv = document.getElementById(targetId);
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        
        if (isExpanded) {
          this.setAttribute('aria-expanded', 'false');
          this.querySelector('span').textContent = 'Show Abstract';
          abstractDiv.classList.remove('is-visible');
        } else {
          this.setAttribute('aria-expanded', 'true');
          this.querySelector('span').textContent = 'Hide Abstract';
          abstractDiv.classList.add('is-visible');
        }
      });
    });
    
    // Attach event listeners for BibTeX Copy
    const bibtexBtns = publicationsContainer.querySelectorAll('.copy-bibtex-btn');
    bibtexBtns.forEach(btn => {
      btn.addEventListener('click', async function() {
        const bibtexRaw = decodeURIComponent(this.getAttribute('data-bibtex'));
        const originalHtml = this.innerHTML;
        
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(bibtexRaw);
          } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = bibtexRaw;
            textArea.style.position = 'absolute';
            textArea.style.left = '-999999px';
            document.body.prepend(textArea);
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
          }
          
          this.innerHTML = '<i class="bi bi-check2"></i> Copied!';
          this.style.color = 'var(--green)';
          this.style.borderColor = 'var(--green)';
          
          setTimeout(() => {
            this.innerHTML = originalHtml;
            this.style.color = '';
            this.style.borderColor = '';
          }, 2000);
          
        } catch (err) {
          console.error('Failed to copy text: ', err);
          this.innerHTML = '<i class="bi bi-x"></i> Failed';
          setTimeout(() => { this.innerHTML = originalHtml; }, 2000);
        }
      });
    });
  }

  /* ─── 6. Data-Driven Research Projects Rendering ───────── */
  const projectsData = [
    {
      title: "AI-Powered Question Paper Generator",
      status: "Active",
      statusClass: "active",
      objective: "Developing an intelligent system that parses syllabus documents and past papers to automatically generate balanced assessment papers based on Bloom's Taxonomy.",
      methodology: ["NLP", "Transformers", "Knowledge Graphs"],
      tech: ["Python", "PyTorch", "React", "MongoDB"],
      students: "4 (M.Tech)",
      outcome: "Prototype tested with 3 departments; 40% reduction in paper setting time."
    },
    {
      title: "Automated Code Quality Analyzer for Student Submissions",
      status: "Completed",
      statusClass: "completed",
      objective: "Built a pipeline to statically analyze Java assignments for common anti-patterns, providing instant, personalized feedback to introductory programming students.",
      methodology: ["Static Analysis", "Abstract Syntax Trees"],
      tech: ["Java", "Checkstyle API", "Spring Boot"],
      students: "3 (B.Tech)",
      outcome: "Deployed in Java Programming course, serving 120+ students."
    }
  ];

  const projectsContainer = document.getElementById('projects-list');
  
  if (projectsContainer && projectsData.length > 0) {
    let html = '';
    
    projectsData.forEach((proj, index) => {
      
      const methHtml = proj.methodology.map(m => `<span class="project-tech-chip">${m}</span>`).join('');
      const techHtml = proj.tech.map(t => `<span class="project-tech-chip">${t}</span>`).join('');
      
      html += `
        <div class="project-card" data-aos="fade-up" data-aos-delay="${100 + (index * 100)}">
          <div class="project-header">
            <h3 class="project-title">${proj.title}</h3>
            <span class="project-status project-status--${proj.statusClass}">${proj.status}</span>
          </div>
          <p class="project-objective">${proj.objective}</p>
          
          <div class="project-meta">
            <div class="project-meta-item">
              <span class="project-meta-label">Approach</span>
              <div class="project-tech-chips">${methHtml}</div>
            </div>
            <div class="project-meta-item">
              <span class="project-meta-label">Stack</span>
              <div class="project-tech-chips">${techHtml}</div>
            </div>
            <div class="project-meta-item">
              <span class="project-meta-label">Team</span>
              <span class="project-meta-value">${proj.students}</span>
            </div>
            <div class="project-meta-item">
              <span class="project-meta-label">Outcome</span>
              <span class="project-meta-value">${proj.outcome}</span>
            </div>
          </div>
        </div>
      `;
    });
    
    projectsContainer.innerHTML = html;
  }

  /* ─── 7. Contact Form UX enhancements ──────────────────── */
  const form = document.querySelector('.faculty-form');
  if (form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
      // Focus state styling
      input.addEventListener('focus', function () {
        const group = this.closest('.faculty-form-group');
        if (group) group.classList.add('focused');
      });
      
      input.addEventListener('blur', function () {
        const group = this.closest('.faculty-form-group');
        if (group) {
          group.classList.remove('focused');
          if (this.value.trim() !== '') {
            group.classList.add('has-value');
          } else {
            group.classList.remove('has-value');
          }
        }
      });
    });
  }

  /* ─── 8. Year Auto-update in Footer ────────────────────── */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ─── 9. Security/External Link Pass ───────────────────── */
  // Ensure all external links open securely
  document.querySelectorAll('a').forEach(link => {
    if (link.hostname !== window.location.hostname && link.hostname !== '') {
      link.setAttribute('rel', 'noopener noreferrer');
      if (!link.hasAttribute('target')) {
        link.setAttribute('target', '_blank');
      }
    }
  });

  /* ─── 10. Hero Canvas Animation ────────────────────────── */
  const canvas = document.getElementById('hero-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    function resize() {
      width = canvas.parentElement.offsetWidth;
      height = canvas.parentElement.offsetHeight;
      canvas.width = width;
      canvas.height = height;
    }
    
    window.addEventListener('resize', debounce(resize, 100));
    resize();
    
    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 1.5 + 0.5;
      }
      
      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.x < 0 || this.x > width) this.vx = -this.vx;
        if (this.y < 0 || this.y > height) this.vy = -this.vy;
      }
      
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(240, 165, 0, 0.4)'; // Gold nodes
        ctx.fill();
      }
    }
    
    // Create particles based on screen size
    const particleCount = Math.min(Math.floor((width * height) / 15000), 80);
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
    
    function animate() {
      ctx.clearRect(0, 0, width, height);
      
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        
        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 * (1 - distance / 120)})`; // White lines
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animate);
    }
    
    animate();
  }

});
