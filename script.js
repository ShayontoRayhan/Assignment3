const themeToggle = document.getElementById('themeToggle');
const htmlElement = document.documentElement;
const body = document.body;

// Check localStorage for saved theme preference
const savedTheme = localStorage.getItem('theme') || 'dark';
if (savedTheme === 'light') {
    body.classList.add('light-mode');
    themeToggle.classList.add('light-icon');
    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

// Theme toggle click handler
themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    themeToggle.classList.toggle('light-icon');
    
    // Change icon
    if (body.classList.contains('light-mode')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', 'light');
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', 'dark');
    }
});

// ============================================
// MOBILE MENU TOGGLE
// ============================================

const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

// Toggle mobile menu
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close menu when link is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ============================================
// SITE SEARCH FUNCTIONALITY
// ============================================

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

const clearSearchHighlights = () => {
    document.querySelectorAll('.search-highlight').forEach(el => {
        const parent = el.parentNode;
        parent.replaceChild(document.createTextNode(el.textContent), el);
        parent.normalize();
    });
    document.querySelectorAll('.search-flash').forEach(el => el.classList.remove('search-flash'));
};

const performSearch = (query) => {
    clearSearchHighlights();
    const q = query.trim().toLowerCase();
    if (!q) {
        searchResults.classList.remove('active');
        searchResults.innerHTML = '';
        return;
    }

    const sections = Array.from(document.querySelectorAll('section'));
    const results = [];

    sections.forEach(sec => {
        const text = sec.innerText.toLowerCase();
        if (text.includes(q)) {
            const titleEl = sec.querySelector('h2, h3, h1');
            const title = titleEl ? titleEl.innerText : (sec.getAttribute('id') || 'Section');
            // create snippet
            const idx = text.indexOf(q);
            const raw = sec.innerText.replace(/\s+/g, ' ').trim();
            const start = Math.max(0, idx - 30);
            const snippet = raw.substring(start, start + 120).replace(/\n/g, ' ');
            results.push({ id: sec.id, title, snippet });
            // flash section briefly
            sec.classList.add('search-flash');
            setTimeout(() => sec.classList.remove('search-flash'), 2200);
        }
    });

    if (results.length === 0) {
        searchResults.innerHTML = `<div class="result-item">No results for "${query}"</div>`;
        searchResults.classList.add('active');
        return;
    }

    searchResults.innerHTML = results.map(r => `
        <div class="result-item" data-target="${r.id}">
            <strong>${r.title}</strong>
            <div class="snippet">${r.snippet}</div>
        </div>
    `).join('');
    searchResults.classList.add('active');

    // attach click handlers
    searchResults.querySelectorAll('.result-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const tid = item.getAttribute('data-target');
            const target = document.getElementById(tid);
            if (target) {
                searchResults.classList.remove('active');
                searchInput.value = '';
                clearSearchHighlights();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
};

if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        performSearch(searchInput.value || '');
    });

    // live search on Enter or on typing (debounced)
    let searchTimer = null;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => performSearch(searchInput.value), 300);
    });

    // close results when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchForm.contains(e.target)) {
            searchResults.classList.remove('active');
        }
    });
}

// ============================================
// SMOOTH SCROLLING
// ============================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// NAVBAR BACKGROUND ON SCROLL
// ============================================

const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        if (body.classList.contains('light-mode')) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 136, 255, 0.1)';
        } else {
            navbar.style.background = 'rgba(10, 14, 39, 0.98)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 212, 255, 0.1)';
        }
    } else {
        if (body.classList.contains('light-mode')) {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        } else {
            navbar.style.background = 'rgba(10, 14, 39, 0.95)';
        }
        navbar.style.boxShadow = 'none';
    }
});

// ============================================
// SCROLL ANIMATION FOR ELEMENTS
// ============================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.feature-card, .service-card, .project-card, .achievement-card, .experience-item, .skill-category').forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    element.style.transition = 'all 0.6s ease';
    observer.observe(element);
});

// ============================================
// FORM SUBMISSION
// ============================================

const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(contactForm);
    const name = contactForm.elements[0].value;
    const email = contactForm.elements[1].value;
    const subject = contactForm.elements[2].value;
    const message = contactForm.elements[3].value;
    
    // Simple validation
    if (!name || !email || !subject || !message) {
        alert('Please fill all fields');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email');
        return;
    }
    
    // Create mailto link (you can replace with actual backend)
    const mailtoLink = `mailto:rayhanshayonto@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
    
    // For now, show success message
    alert('Thank you for your message! I will get back to you soon.');
    contactForm.reset();
    
    // Optionally open mailto link
    // window.location.href = mailtoLink;
});

// ============================================
// ACTIVE NAV LINK ON SCROLL
// ============================================

window.addEventListener('scroll', () => {
    let current = '';
    
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// ============================================
// COUNTER ANIMATION
// ============================================

const stats = document.querySelectorAll('.stat h3');
const statSection = document.querySelector('.about-stats');
let hasAnimated = false;

const animateCounters = () => {
    if (hasAnimated) return;
    hasAnimated = true;
    
    stats.forEach(stat => {
        const target = parseFloat(stat.innerText);
        let current = 0;
        const increment = target / 50;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                stat.innerText = target;
                clearInterval(timer);
            } else {
                // For decimal values
                if (target === 3.82) {
                    stat.innerText = current.toFixed(2);
                } else {
                    stat.innerText = Math.floor(current);
                }
            }
        }, 30);
    });
};

// Trigger counter animation when stats section comes into view
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

if (statSection) {
    statsObserver.observe(statSection);
}

// ============================================
// TYPING EFFECT (Optional Enhancement)
// ============================================

const typeElement = document.querySelector('.hero-subtitle');
if (typeElement) {
    const originalText = typeElement.innerText;
    typeElement.innerText = '';
    
    let index = 0;
    const typeSpeed = 50;
    
    const typeWriter = () => {
        if (index < originalText.length) {
            typeElement.innerText += originalText.charAt(index);
            index++;
            setTimeout(typeWriter, typeSpeed);
        }
    };
    
    // Start typing after page load
    window.addEventListener('load', typeWriter);
}

// ============================================
// ADD ACTIVE CLASS STYLING FOR NAV LINKS
// ============================================

const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: var(--primary-color);
    }
    
    .nav-link.active::after {
        width: 100%;
    }
`;
document.head.appendChild(style);

// ============================================
// PARALLAX EFFECT (Optional)
// ============================================

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.hero');
    
    parallaxElements.forEach(element => {
        element.style.backgroundPosition = `center ${scrolled * 0.5}px`;
    });
});

// ============================================
// DARK MODE TOGGLE (Optional Feature)
// ============================================

// You can add dark/light mode toggle functionality here
// This is optional enhancement

// ============================================
// PAGE LOAD ANIMATION
// ============================================

window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.5s ease';

// Force opacity after page load
setTimeout(() => {
    document.body.style.opacity = '1';
}, 100);

// ============================================
// SKILL BADGE ANIMATION
// ============================================

const skillBadges = document.querySelectorAll('.skill-badge');
skillBadges.forEach((badge, index) => {
    badge.style.animationDelay = `${index * 0.1}s`;
    badge.style.animation = 'slideInLeft 0.6s ease forwards';
});

// ============================================
// SERVICE CARD STAGGER ANIMATION
// ============================================

const serviceCards = document.querySelectorAll('.service-card');
serviceCards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.1}s`;
});

// ============================================
// MOBILE RESPONSIVENESS CHECK
// ============================================

const isMobile = () => window.innerWidth <= 768;

// Adjust animations based on device
if (isMobile()) {
    document.querySelectorAll('[style*="transition"]').forEach(element => {
        element.style.transition = 'all 0.2s ease';
    });
}

// ============================================
// ACCESSIBILITY - KEYBOARD NAVIGATION
// ============================================

document.addEventListener('keydown', (e) => {
    // Press 'H' to go to home
    if (e.key === 'h' || e.key === 'H') {
        document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
    }
    
    // Press 'C' to go to contact
    if (e.key === 'c' || e.key === 'C') {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    }
});

console.log('Portfolio website loaded successfully! 🚀');
