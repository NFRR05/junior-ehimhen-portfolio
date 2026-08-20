document.addEventListener('DOMContentLoaded', () => {
    /* ========================================================
       LENIS SMOOTH SCROLL INITIALIZATION
       ======================================================== */
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.4,
            infinite: false,
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Smooth scroll for all internal anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const targetId = anchor.getAttribute('href');
                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        lenis.scrollTo(targetEl, { 
                            offset: 0, 
                            duration: 1.2,
                            onComplete: () => {
                                if (targetId === '#contact') {
                                    const emailInput = document.getElementById('footerEmailInput');
                                    if (emailInput) emailInput.focus();
                                }
                            }
                        });
                    }
                }
            });
        });
    }

    const menuBtn = document.getElementById('menuToggle');
    const menuOverlay = document.getElementById('menuOverlay');
    const menuLinks = document.querySelectorAll('.menu-overlay__link');

    function toggleMenu(forceState) {
        if (!menuBtn || !menuOverlay) return;
        
        const shouldOpen = typeof forceState === 'boolean' 
            ? forceState 
            : !menuOverlay.classList.contains('is-open');

        menuBtn.classList.toggle('active', shouldOpen);
        menuOverlay.classList.toggle('is-open', shouldOpen);
        menuBtn.setAttribute('aria-expanded', shouldOpen);
        menuOverlay.setAttribute('aria-hidden', !shouldOpen);

        const spans = menuBtn.querySelectorAll('span');
        if (spans.length >= 2) {
            if (shouldOpen) {
                spans[0].style.transform = 'translateY(5px) rotate(45deg)';
                spans[1].style.transform = 'translateY(-5px) rotate(-45deg)';
            } else {
                spans[0].style.transform = 'translateY(0) rotate(0)';
                spans[1].style.transform = 'translateY(0) rotate(0)';
            }
        }
    }

    if (menuBtn) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });
    }

    // Close menu when clicking on any link
    menuLinks.forEach((link) => {
        link.addEventListener('click', () => {
            toggleMenu(false);
        });
    });

    // Close menu with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuOverlay && menuOverlay.classList.contains('is-open')) {
            toggleMenu(false);
        }
    });

    /* ========================================================
       PROJECTS PARALLAX SCROLL EFFECT
       ======================================================== */
    const projectsSection = document.getElementById('projects');
    const colLeft = document.querySelector('.projects-grid__col--left');
    const colRight = document.querySelector('.projects-grid__col--right');

    if (projectsSection && colLeft && colRight) {
        let isTicking = false;

        function updateParallax() {
            if (window.innerWidth > 900) {
                const rect = projectsSection.getBoundingClientRect();
                const windowHeight = window.innerHeight;

                // Execute only when section is near or inside viewport
                if (rect.bottom > 0 && rect.top < windowHeight) {
                    const scrollProgress = (windowHeight - rect.top) / (windowHeight + rect.height);
                    const centerOffset = (scrollProgress - 0.5) * 160; // offset in px

                    colLeft.style.transform = `translate3d(0, ${-centerOffset * 0.4}px, 0)`;
                    colRight.style.transform = `translate3d(0, ${centerOffset * 0.4}px, 0)`;
                }
            } else {
                colLeft.style.transform = 'none';
                colRight.style.transform = 'none';
            }
            isTicking = false;
        }

        if (lenis) {
            lenis.on('scroll', () => {
                if (!isTicking) {
                    window.requestAnimationFrame(updateParallax);
                    isTicking = true;
                }
            });
        } else {
            window.addEventListener('scroll', () => {
                if (!isTicking) {
                    window.requestAnimationFrame(updateParallax);
                    isTicking = true;
                }
            }, { passive: true });
        }

        window.addEventListener('resize', () => {
            if (!isTicking) {
                window.requestAnimationFrame(updateParallax);
                isTicking = true;
            }
        }, { passive: true });

        // Initial call
        updateParallax();
    }

    /* ========================================================
       3D PERSPECTIVE TILT & DYNAMIC GLARE FOR PROJECT CARDS
       ======================================================== */
    /* ========================================================
       2D HOVER FOR PROJECT CARDS IS HANDLED IN CSS
       ======================================================== */
    /* ========================================================
       FOOTER CONTACT FORM HANDLER
       ======================================================== */
    const contactForm = document.getElementById('footerContactForm');
    const emailInput = document.getElementById('footerEmailInput');
    const formStatus = document.getElementById('footerFormStatus');

    if (contactForm && emailInput && formStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email) {
                showStatus('Inserisci il tuo indirizzo email.', 'error');
                emailInput.focus();
                return;
            }

            if (!emailRegex.test(email)) {
                showStatus('Inserisci un indirizzo email valido.', 'error');
                emailInput.focus();
                return;
            }

            // Success simulation
            showStatus('Grazie per il contatto! Ti risponderò a breve.', 'success');
            emailInput.value = '';

            setTimeout(() => {
                formStatus.className = 'footer-form-status';
                formStatus.textContent = '';
            }, 6000);
        });

        function showStatus(message, type) {
            formStatus.textContent = message;
            formStatus.className = `footer-form-status is-visible is-${type}`;
        }
    }

    /* ========================================================
       PROCESS ACCORDION (TOUCH & HOVER INTERACTION)
       ======================================================== */
    const processItems = document.querySelectorAll('.process-accordion__item');
    if (processItems.length > 0) {
        processItems.forEach(item => {
            // Touch & Click on mobile / desktop
            item.addEventListener('click', () => {
                const isAlreadyActive = item.classList.contains('is-active');
                processItems.forEach(i => i.classList.remove('is-active'));
                if (!isAlreadyActive) {
                    item.classList.add('is-active');
                }
            });

            // On mouse hover across other items, remove initial default open state
            item.addEventListener('mouseenter', () => {
                processItems.forEach(i => i.classList.remove('is-active'));
            });
        });
    }

    /* ========================================================
       DRAGGABLE HERO STICKERS (MOUSE & TOUCH)
       ======================================================== */
    const stickers = document.querySelectorAll('.floating-img');
    let highestZIndex = 100;

    stickers.forEach((sticker) => {
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let currentX = 0;
        let currentY = 0;

        let baseRotate = 0;
        if (sticker.classList.contains('floating-img--1')) baseRotate = -8;
        else if (sticker.classList.contains('floating-img--3')) baseRotate = 4;
        else if (sticker.classList.contains('floating-img--4')) baseRotate = -6;
        else if (sticker.classList.contains('floating-img--2')) baseRotate = 7;

        function onPointerDown(e) {
            e.preventDefault();
            isDragging = true;
            highestZIndex++;
            sticker.style.zIndex = highestZIndex;
            sticker.classList.add('is-dragging');

            // Clear CSS entrance animation to allow direct transform control
            sticker.style.animation = 'none';

            startX = e.clientX - currentX;
            startY = e.clientY - currentY;

            if (sticker.setPointerCapture) {
                sticker.setPointerCapture(e.pointerId);
            }

            sticker.addEventListener('pointermove', onPointerMove);
            sticker.addEventListener('pointerup', onPointerUp);
            sticker.addEventListener('pointercancel', onPointerUp);
        }

        function onPointerMove(e) {
            if (!isDragging) return;
            e.preventDefault();

            currentX = e.clientX - startX;
            currentY = e.clientY - startY;

            sticker.style.transform = `translate(calc(-50% + ${currentX}px), calc(-50% + ${currentY}px)) rotate(${baseRotate}deg) scale(1.06)`;
        }

        function onPointerUp(e) {
            if (!isDragging) return;
            isDragging = false;
            sticker.classList.remove('is-dragging');

            if (sticker.releasePointerCapture) {
                try {
                    sticker.releasePointerCapture(e.pointerId);
                } catch (err) {}
            }

            sticker.removeEventListener('pointermove', onPointerMove);
            sticker.removeEventListener('pointerup', onPointerUp);
            sticker.removeEventListener('pointercancel', onPointerUp);

            sticker.style.transform = `translate(calc(-50% + ${currentX}px), calc(-50% + ${currentY}px)) rotate(${baseRotate}deg) scale(1)`;
        }

        sticker.addEventListener('pointerdown', onPointerDown);
    });

    /* ========================================================
       GLOBAL SCROLL REVEAL (INTERSECTION OBSERVER)
       ======================================================== */
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if ('IntersectionObserver' in window && revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('is-revealed'));
    }

    /* ========================================================
       DRAGGABLE & SWIPEABLE FOOTER CAROUSEL (INFINITE GLIDE)
       ======================================================== */
    const carouselWrapper = document.getElementById('footerCarouselWrapper');
    const carousel = document.getElementById('footerCarousel');

    if (carouselWrapper && carousel) {
        const tracks = carousel.querySelectorAll('.footer-carousel-track');
        if (tracks.length >= 2) {
            let currentX = 0;
            let targetVelocity = 0;
            let currentVelocity = 0;
            let isDragging = false;
            let lastPointerX = 0;
            const baseGlideSpeed = 0.9;

            function getStepWidth() {
                const trackWidth = tracks[0].getBoundingClientRect().width;
                const style = window.getComputedStyle(carousel);
                const gap = parseFloat(style.gap) || 24;
                return trackWidth + gap;
            }

            let stepWidth = getStepWidth();

            window.addEventListener('resize', () => { stepWidth = getStepWidth(); }, { passive: true });
            window.addEventListener('load', () => { stepWidth = getStepWidth(); }, { passive: true });
            setTimeout(() => { stepWidth = getStepWidth(); }, 600);

            function onPointerDown(e) {
                isDragging = true;
                lastPointerX = e.clientX;
                currentVelocity = 0;
                targetVelocity = 0;
                carouselWrapper.classList.add('is-dragging');

                if (carouselWrapper.setPointerCapture) {
                    try {
                        carouselWrapper.setPointerCapture(e.pointerId);
                    } catch (err) {}
                }
            }

            function onPointerMove(e) {
                if (!isDragging) return;
                const deltaX = e.clientX - lastPointerX;
                currentX += deltaX;
                currentVelocity = deltaX;
                lastPointerX = e.clientX;
            }

            function onPointerUp(e) {
                if (!isDragging) return;
                isDragging = false;
                carouselWrapper.classList.remove('is-dragging');
                targetVelocity = currentVelocity;

                if (carouselWrapper.releasePointerCapture) {
                    try {
                        carouselWrapper.releasePointerCapture(e.pointerId);
                    } catch (err) {}
                }
            }

            carouselWrapper.addEventListener('pointerdown', onPointerDown);
            carouselWrapper.addEventListener('pointermove', onPointerMove);
            carouselWrapper.addEventListener('pointerup', onPointerUp);
            carouselWrapper.addEventListener('pointercancel', onPointerUp);

            function animateCarousel() {
                if (!isDragging) {
                    if (Math.abs(targetVelocity) > 0.08) {
                        currentX += targetVelocity;
                        targetVelocity *= 0.94;
                    } else {
                        targetVelocity = 0;
                        currentX -= baseGlideSpeed;
                    }
                }

                if (stepWidth > 0) {
                    while (currentX <= -stepWidth) {
                        currentX += stepWidth;
                    }
                    while (currentX > 0) {
                        currentX -= stepWidth;
                    }
                }

                carousel.style.transform = `translate3d(${currentX}px, 0, 0)`;
                requestAnimationFrame(animateCarousel);
            }

            requestAnimationFrame(animateCarousel);
        }
    }

    /* ========================================================
       DARK / LIGHT THEME TOGGLE HANDLER (DESKTOP & MOBILE)
       ======================================================== */
    const themeBtnDesktop = document.getElementById('themeToggleDesktop');
    const themeBtnMobile = document.getElementById('themeToggleMobile');
    const themeMobileText = themeBtnMobile ? themeBtnMobile.querySelector('.theme-toggle-text') : null;

    function updateThemeUI(isDark) {
        if (themeMobileText) {
            themeMobileText.textContent = isDark ? 'Modalità Chiara' : 'Modalità Scura';
        }
        if (themeBtnDesktop) {
            themeBtnDesktop.setAttribute('title', isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro');
            themeBtnDesktop.setAttribute('aria-label', isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro');
        }
    }

    function toggleTheme() {
        const isCurrentDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const newTheme = isCurrentDark ? 'light' : 'dark';
        
        if (newTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        try {
            localStorage.setItem('theme', newTheme);
        } catch (e) {}

        updateThemeUI(newTheme === 'dark');
    }

    if (themeBtnDesktop) {
        themeBtnDesktop.addEventListener('click', toggleTheme);
    }
    if (themeBtnMobile) {
        themeBtnMobile.addEventListener('click', toggleTheme);
    }

    // Sync initial state
    updateThemeUI(document.documentElement.getAttribute('data-theme') === 'dark');
});





