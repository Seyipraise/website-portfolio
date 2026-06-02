/* ==========================================================================
   PORTFOLIO INTERACTIVE LOGIC
   Website: Olayori A. Oluwaseyi Portfolio
   Libraries: GSAP, ScrollTrigger, Lenis Smooth Scroll, Lucide Icons
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 0. Initialize Lucide Vector Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 0.1 Initialize Supabase Client
    let supabaseClient = null;
    if (typeof supabase !== 'undefined') {
        supabaseClient = supabase.createClient(
            'https://blffkizshrjjmbxryuti.supabase.co',
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsZmZraXpzaHJqam1ieHJ5dXRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0MTkzMTksImV4cCI6MjA5NTk5NTMxOX0.19hE2gY_sfETucpXFrE_ollc-E-5ZnvBeQbHe3P7D1o'
        );
    }

    // 1. Detect Touch Device to Disable Custom Cursor
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const cursor = document.getElementById('custom-cursor');
    const cursorGlow = document.getElementById('custom-cursor-glow');

    if (isTouchDevice || !cursor || !cursorGlow) {
        if (cursor) cursor.style.display = 'none';
        if (cursorGlow) cursorGlow.style.display = 'none';
    } else {
        // Init Custom Cursor Positions
        let mouseX = 0, mouseY = 0;
        let glowX = 0, glowY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Instantly move the core dot
            gsap.set(cursor, { x: mouseX, y: mouseY });
        });

        // Loop to animate the lagging glow circle
        gsap.ticker.add(() => {
            const easeFactor = 0.15; // Delay effect
            glowX += (mouseX - glowX) * easeFactor;
            glowY += (mouseY - glowY) * easeFactor;
            gsap.set(cursorGlow, { x: glowX, y: glowY });
        });

        // Morph Cursor Hover States
        const hoverTargets = 'a, button, .project-card, .skill-pill, input, select, textarea, .btn-project-view';
        document.body.addEventListener('mouseenter', (e) => {
            if (e.target.matches(hoverTargets) || e.target.closest(hoverTargets)) {
                document.body.classList.add('cursor-hover');
            }
        }, true);

        document.body.addEventListener('mouseleave', (e) => {
            if (e.target.matches(hoverTargets) || e.target.closest(hoverTargets)) {
                document.body.classList.remove('cursor-hover');
            }
        }, true);
    }

    // 2. Initialize Lenis Smooth Scroll
    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.4,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Apple-like easing curve
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            smoothTouch: false, // Maintain native mobile scroll speed
        });

        // Link Lenis scroll state to GSAP ScrollTrigger
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        // Bind internal links to Lenis smooth scroll
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const target = document.querySelector(targetId);
                if (target) {
                    // If mobile menu is open, close it
                    const mobileNav = document.getElementById('mobile-nav');
                    const menuToggle = document.getElementById('menu-toggle');
                    if (mobileNav && mobileNav.classList.contains('open')) {
                        mobileNav.classList.remove('open');
                        menuToggle.innerHTML = '<i data-lucide="menu"></i>';
                        lucide.createIcons();
                    }
                    
                    lenis.scrollTo(target, {
                        offset: 0,
                        immediate: false,
                        duration: 1.2
                    });
                }
            });
        });
    }

    // 3. Floating Header Dynamics
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 4. Mobile Menu Drawer Controls
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mobileNav.classList.contains('open');
            if (isOpen) {
                mobileNav.classList.remove('open');
                menuToggle.innerHTML = '<i data-lucide="menu"></i>';
            } else {
                mobileNav.classList.add('open');
                menuToggle.innerHTML = '<i data-lucide="x"></i>';
            }
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        });
    }

    // 5. Rotating Hero Roles Logic
    const roleRotator = document.getElementById('role-rotator');
    if (roleRotator) {
        const roles = roleRotator.querySelectorAll('.role-item');
        let currentRoleIdx = 0;

        setInterval(() => {
            const current = roles[currentRoleIdx];
            let nextIdx = currentRoleIdx + 1;
            if (nextIdx >= roles.length) nextIdx = 0;
            const next = roles[nextIdx];

            // Slide up & fade current out
            gsap.to(current, {
                opacity: 0,
                y: -20,
                duration: 0.5,
                onComplete: () => {
                    current.classList.remove('active');
                    gsap.set(current, { y: 20 }); // Reset for next rotation
                }
            });

            // Slide up & fade next in
            next.classList.add('active');
            gsap.fromTo(next, 
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5 }
            );

            currentRoleIdx = nextIdx;
        }, 3000);
    }

    // 6. Magnetic Hover Buttons Physics
    const magneticElements = document.querySelectorAll('.btn-magnetic');
    if (!isTouchDevice) {
        magneticElements.forEach((el) => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                // Find vector coordinates from button center
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                // Move button 35% towards pointer coordinates
                gsap.to(el, {
                    x: x * 0.35,
                    y: y * 0.35,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });

            el.addEventListener('mouseleave', () => {
                // Reset button with bouncy spring
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.6,
                    ease: 'elastic.out(1.1, 0.4)'
                });
            });
        });
    }

    // 7. Hero Elements Entrances & Load Animations
    const heroTl = gsap.timeline();
    
    // Animate background glow spheres entry
    heroTl.fromTo('.bg-glow-orb', 
        { opacity: 0, scale: 0.6 },
        { opacity: (i, target) => target.classList.contains('orb-3') ? 0.06 : 0.12, scale: 1, duration: 2, ease: 'power2.out', stagger: 0.2 }
    );

    // Header Slide Down
    heroTl.fromTo('.header',
        { y: -100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        '-=1.5'
    );

    // Hero Text Staggered Reveal
    heroTl.fromTo('.hero-subtitle',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        '-=0.8'
    );

    heroTl.fromTo('.hero-title',
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        '-=0.6'
    );

    heroTl.fromTo('.roles-container',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
        '-=0.5'
    );

    heroTl.fromTo('.hero-desc',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        '-=0.5'
    );

    heroTl.fromTo('.hero-ctas .btn',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.15 },
        '-=0.6'
    );

    // Portrait & metrics entrance
    heroTl.fromTo('.portrait-wrapper',
        { opacity: 0, scale: 0.8, rotate: -3 },
        { opacity: 1, scale: 1, rotate: 0, duration: 1.2, ease: 'power4.out' },
        '-=0.8'
    );

    heroTl.fromTo('.floating-metric',
        { opacity: 0, y: 40 },
        { 
            opacity: 1, 
            y: 0, 
            duration: 0.8, 
            stagger: 0.2, 
            ease: 'back.out(1.7)',
            onComplete: () => {
                // Once metric elements are loaded, trigger counting animations
                startCountingMetrics();
                // Enable subtle floating movement
                initMetricFloatingAnimation();
            }
        },
        '-=0.6'
    );

    // 8. Count-up Hero Metrics Anim
    function startCountingMetrics() {
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const countObj = { val: 0 };
            
            gsap.to(countObj, {
                val: target,
                duration: 2.2,
                ease: 'power3.out',
                onUpdate: () => {
                    counter.innerText = Math.floor(countObj.val);
                }
            });
        });
    }

    // Gentle float motion for metric panels
    function initMetricFloatingAnimation() {
        if (isTouchDevice) return;
        
        gsap.to('.metric-1', {
            y: -12,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });

        gsap.to('.metric-2', {
            y: 15,
            duration: 3.5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 0.5
        });

        gsap.to('.metric-3', {
            y: -10,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 0.2
        });
    }

    // 9. GSAP ScrollTrigger Animations for Page Sections

    // Register ScrollTrigger Plugin
    if (typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Header active link update on scroll
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');

        sections.forEach(sec => {
            ScrollTrigger.create({
                trigger: sec,
                start: 'top 40%',
                end: 'bottom 40%',
                onEnter: () => updateActiveNavLink(sec.id),
                onEnterBack: () => updateActiveNavLink(sec.id)
            });
        });

        function updateActiveNavLink(id) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${id}`) {
                    link.classList.add('active');
                }
            });
        }

        // About Section Reveals
        gsap.fromTo('.about-image-card',
            { opacity: 0, x: -60, scale: 0.95 },
            {
                opacity: 1,
                x: 0,
                scale: 1,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '#about',
                    start: 'top 70%',
                    toggleActions: 'play none none none'
                }
            }
        );

        const aboutTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: '.about-right',
                start: 'top 75%'
            }
        });

        aboutTimeline.fromTo('.about-right .section-title',
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
        )
        .fromTo('.about-intro',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
            '-=0.5'
        )
        .fromTo('.philosophy-item',
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out' },
            '-=0.4'
        )
        .fromTo('.skills-wrapper',
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
            '-=0.3'
        );

        // Skills Pill Stagger Reveal
        gsap.fromTo('.skill-pill',
            { opacity: 0, scale: 0.7, y: 15 },
            {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: 'back.out(1.5)',
                scrollTrigger: {
                    trigger: '.skills-container',
                    start: 'top 90%'
                }
            }
        );

        // Projects Section Staggered Reveal
        const projectCards = document.querySelectorAll('.project-card');
        projectCards.forEach((card, idx) => {
            gsap.fromTo(card,
                { opacity: 0, y: 60, scale: 0.96 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 80%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });

        // Contact Section Reveals
        gsap.fromTo('.contact-left > *',
            { opacity: 0, y: 30 },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.contact-left',
                    start: 'top 75%'
                }
            }
        );

        gsap.fromTo('.contact-form-container',
            { opacity: 0, x: 50, scale: 0.98 },
            {
                opacity: 1,
                x: 0,
                scale: 1,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.contact-right',
                    start: 'top 75%'
                }
            }
        );
    }

    // 10. Contact Form Logic & Interaction
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Change submit button status to visual loading
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending Message <span class="pulse-dot" style="margin-left:5px"></span>';

            // Extract values
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const projectType = document.getElementById('form-project').value;
            const message = document.getElementById('form-message').value;

            // Form cache data for verification
            const submissionData = {
                name,
                email,
                projectType,
                message,
                timestamp: new Date().toISOString()
            };

            // Save to localStorage (Vercel static sites local persistence helper)
            let submissions = JSON.parse(localStorage.getItem('portfolio_contacts') || '[]');
            submissions.push(submissionData);
            localStorage.setItem('portfolio_contacts', JSON.stringify(submissions));

            let success = false;
            let errorMessage = '';

            // Post to Supabase if client is initialized
            if (supabaseClient) {
                try {
                    const { error } = await supabaseClient
                        .from('contact_submissions')
                        .insert([
                            {
                                name: name,
                                email: email,
                                project_type: projectType,
                                message: message
                            }
                        ]);
                    
                    if (error) {
                        console.error('Supabase error:', error);
                        errorMessage = error.message;
                    } else {
                        success = true;
                    }
                } catch (err) {
                    console.error('Connection error:', err);
                    errorMessage = 'Network connection failed.';
                }
            } else {
                success = true; // Local simulation fallback
            }

            // Visual feedback delay
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;

                if (success || !supabaseClient) {
                    // Show Success Output
                    formStatus.className = 'form-status active success';
                    formStatus.innerHTML = `
                        <strong>Success, ${name}!</strong> Your request has been recorded. Olayori will reach out to you within 24 hours.
                    `;
                    // Reset Form Inputs
                    contactForm.reset();
                } else {
                    // Show Error Fallback
                    formStatus.className = 'form-status active error';
                    formStatus.innerHTML = `
                        <strong>Oops!</strong> Submit failed: ${errorMessage}. Please message me directly on WhatsApp.
                    `;
                }

                // Clear message after 6 seconds
                setTimeout(() => {
                    formStatus.className = 'form-status';
                }, 6000);

            }, 1000);
        });
    }
});
