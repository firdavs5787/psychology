// Senior Developer - High-End Design Overhaul Script

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCustomCursor();
    initMagneticButtons();
    initRevealAnimations();
    initSmoothScroll();
});

/* =========================================
   1. THEME MANAGEMENT
   ========================================= */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
        updateThemeIcons(true);
    } else {
        updateThemeIcons(false);
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcons(isDark);
}

function updateThemeIcons(isDark) {
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    if (sunIcon && moonIcon) {
        if (isDark) {
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
        } else {
            sunIcon.classList.remove('hidden');
            moonIcon.classList.add('hidden');
        }
    }
}

/* =========================================
   2. CUSTOM CURSOR (Micro-interaction)
   ========================================= */
function initCustomCursor() {
    // Only initialize on non-touch devices
    if (matchMedia('(pointer: coarse)').matches) return;

    const cursorDot = document.createElement('div');
    cursorDot.className = 'cursor-dot';

    const cursorOutline = document.createElement('div');
    cursorOutline.className = 'cursor-outline';

    document.body.appendChild(cursorDot);
    document.body.appendChild(cursorOutline);

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Dot follows instantly
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Outline follows with slight delay (physics feel)
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    // Hover states
    const interactiveElements = document.querySelectorAll('a, button, .magnetic-btn, input, textarea, select');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
}

/* =========================================
   3. MAGNETIC BUTTONS (Physics-based)
   ========================================= */
function initMagneticButtons() {
    const magnets = document.querySelectorAll('.magnetic-btn');

    magnets.forEach(magnet => {
        magnet.addEventListener('mousemove', (e) => {
            const rect = magnet.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Magnetic pull strength (lower = stronger pull)
            const strength = 5;

            magnet.style.transform = `translate(${x / strength}px, ${y / strength}px)`;
        });

        magnet.addEventListener('mouseleave', () => {
            magnet.style.transform = 'translate(0, 0)';
        });
    });
}

/* =========================================
   4. STAGGERED REVEAL ANIMATIONS
   ========================================= */
function initRevealAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const elementsToReveal = document.querySelectorAll('.reveal-item');
    elementsToReveal.forEach((el, index) => {
        // Add staggered delay via inline style if part of a group
        // For now, simple observe
        observer.observe(el);
    });
}

/* =========================================
   5. SMOOTH SCROLL & HEADER LOGIC
   ========================================= */
function initSmoothScroll() {
    // Add smooth scroll class to html
    document.documentElement.classList.add('smooth-scroll');

    // Header shadow on scroll
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.main-header');
        if (header) {
            if (window.scrollY > 20) {
                header.style.boxShadow = 'var(--shadow-md)';
                header.style.background = 'rgba(var(--bg-tertiary-rgb), 0.9)'; // Ensure backdrop blur visibility if supported
            } else {
                header.style.boxShadow = 'none';
                header.style.background = 'transparent';
            }
        }
    });
}

/* =========================================
   6. NAVIGATION LOGIC
   ========================================= */
// Navigation logic handled by portal.js and test.js
function scrollToInfo() {
    const infoSection = document.getElementById('info');
    if (infoSection) {
        infoSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Note: changeLanguage function is defined in translations.js
// Do not duplicate it here to avoid conflicts