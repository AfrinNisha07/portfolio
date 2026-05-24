document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. THEME MANAGER (DARK / LIGHT MODE)
    // ==========================================================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const iconDark = themeToggleBtn.querySelector('.icon-dark');
    const iconLight = themeToggleBtn.querySelector('.icon-light');

    // Retrieve saved theme or default to light
    const currentTheme = localStorage.getItem('theme') || 'light';
    htmlElement.setAttribute('data-theme', currentTheme);
    updateThemeIcons(currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        const activeTheme = htmlElement.getAttribute('data-theme');
        let newTheme = 'light';
        if (activeTheme === 'light') {
            newTheme = 'dark';
        }
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcons(newTheme);
    });

    function updateThemeIcons(theme) {
        if (theme === 'dark') {
            iconDark.style.display = 'none';
            iconLight.style.display = 'block';
        } else {
            iconDark.style.display = 'block';
            iconLight.style.display = 'none';
        }
    }

    // ==========================================================================
    // 2. SCROLL PROGRESS INDICATOR & STICKY NAVBAR
    // ==========================================================================
    const scrollProgress = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        // Scroll progress
        const windowScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (windowScroll / height) * 100;
        scrollProgress.style.width = scrolled + '%';

        // Sticky Navbar shadow
        if (windowScroll > 50) {
            navbar.classList.add('nav-scrolled');
        } else {
            navbar.classList.remove('nav-scrolled');
        }
    });

    // ==========================================================================
    // 3. MOBILE MENU TOGGLE
    // ==========================================================================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // ==========================================================================
    // 4. CUSTOM CURSOR GLOW EFFECT
    // ==========================================================================
    const cursorGlow = document.getElementById('cursor-glow');

    document.addEventListener('mousemove', (e) => {
        // Center the glow on the mouse pointer
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    });

    document.addEventListener('mouseenter', () => {
        cursorGlow.style.opacity = '1';
    });

    document.addEventListener('mouseleave', () => {
        cursorGlow.style.opacity = '0';
    });

    // ==========================================================================
    // 5. INTERACTIVE NEURAL PARTICLE CANVAS (HERO BACKGROUND)
    // ==========================================================================
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');

    let particlesArray = [];
    const maxParticles = 65;
    const connectionDistance = 110;
    let mouse = { x: null, y: null, radius: 150 };

    // Handle window resize
    function resizeCanvas() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
        initParticles();
    }

    window.addEventListener('resize', resizeCanvas);
    
    // Set initial size
    resizeCanvas();

    // Mouse interactive coordinates inside Hero area
    canvas.parentElement.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.6 - 0.3;
            this.speedY = Math.random() * 0.6 - 0.3;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 30) + 1;
        }

        draw() {
            // Check active theme for particle colors
            const currentTheme = htmlElement.getAttribute('data-theme');
            ctx.fillStyle = currentTheme === 'dark' ? 'rgba(139, 161, 123, 0.6)' : 'rgba(125, 151, 112, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
        }

        update() {
            // Speed movement
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce on borders
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;

            // Mouse interaction push/pull effect
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.hypot(dx, dy);
                if (distance < mouse.radius) {
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let force = (mouse.radius - distance) / mouse.radius;
                    let directionX = forceDirectionX * force * this.density * 0.2;
                    let directionY = forceDirectionY * force * this.density * 0.2;
                    this.x -= directionX;
                    this.y -= directionY;
                }
            }
        }
    }

    function initParticles() {
        particlesArray = [];
        for (let i = 0; i < maxParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function connectParticles() {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const lineColor = currentTheme === 'dark' ? '139, 161, 123' : '125, 151, 112';
        
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let distance = Math.hypot(dx, dy);

                if (distance < connectionDistance) {
                    let opacity = (1 - (distance / connectionDistance)) * 0.15;
                    ctx.strokeStyle = `rgba(${lineColor}, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }

            // Connect particles to mouse
            if (mouse.x !== null && mouse.y !== null) {
                let dx = particlesArray[a].x - mouse.x;
                let dy = particlesArray[a].y - mouse.y;
                let distance = Math.hypot(dx, dy);
                if (distance < mouse.radius) {
                    let opacity = (1 - (distance / mouse.radius)) * 0.25;
                    ctx.strokeStyle = currentTheme === 'dark' ? `rgba(142, 124, 255, ${opacity})` : `rgba(91, 63, 209, ${opacity})`;
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        connectParticles();
        requestAnimationFrame(animateParticles);
    }
    
    initParticles();
    animateParticles();


    // ==========================================================================
    // 6. SCROLL REVEAL & ACTIVE SECTION LINK (SCROLLSPY)
    // ==========================================================================
    
    // Set up scroll reveal elements
    const revealSelector = '.about-text-content, .about-card, .skill-category-card, .project-card, .timeline-item, .cert-card, .stat-card, .contact-info-panel, .contact-form-panel';
    const elementsToReveal = document.querySelectorAll(revealSelector);
    
    elementsToReveal.forEach(el => {
        if (!el.classList.contains('timeline-item')) {
            el.classList.add('reveal-element');
        }
    });

    const revealObserverOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // If it is a skills card, animate the progress bars inside it
                if (entry.target.classList.contains('skill-category-card')) {
                    const bars = entry.target.querySelectorAll('.skill-bar');
                    bars.forEach(bar => {
                        bar.style.width = bar.getAttribute('data-width');
                    });
                }
                
                // If it is the achievements counter, trigger numbers
                if (entry.target.classList.contains('stat-card')) {
                    const numElement = entry.target.querySelector('.stat-value');
                    if (numElement && !numElement.classList.contains('counted')) {
                        numElement.classList.add('counted');
                        animateCounter(numElement);
                    }
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, revealObserverOptions);

    elementsToReveal.forEach(el => revealObserver.observe(el));

    // ScrollSpy active link observer
    const sections = document.querySelectorAll('section');
    const spyOptions = {
        threshold: 0.35,
        rootMargin: '-80px 0px -40% 0px' // adjust for header height
    };

    const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('data-section') === id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, spyOptions);

    sections.forEach(sec => spyObserver.observe(sec));


    // ==========================================================================
    // 7. STAT COUNTERS ANIMATION
    // ==========================================================================
    function animateCounter(element) {
        const target = +element.getAttribute('data-target');
        const duration = 2000; // 2 seconds
        const stepTime = Math.abs(Math.floor(duration / target));
        let current = 0;
        
        const timer = setInterval(() => {
            current += 1;
            element.textContent = current;
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            }
        }, stepTime);
    }


    // ==========================================================================
    // 8. CERTIFICATIONS CAROUSEL SLIDER
    // ==========================================================================
    const track = document.getElementById('carousel-track');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const indicatorsContainer = document.getElementById('carousel-indicators');
    
    let slides = Array.from(track.children);
    let currentIndex = 0;
    
    function getVisibleCardsCount() {
        const width = window.innerWidth;
        if (width <= 600) return 1;
        if (width <= 900) return 2;
        return 3;
    }

    function getMaxIndex() {
        const visibleCount = getVisibleCardsCount();
        return Math.max(0, slides.length - visibleCount);
    }

    function updateCarousel() {
        const maxIndex = getMaxIndex();
        if (currentIndex > maxIndex) {
            currentIndex = maxIndex;
        }

        const visibleCount = getVisibleCardsCount();
        let slideWidthPercent = 100 / visibleCount;
        
        // Calculate offset (factor in gaps: track gap is 30px)
        const gap = 30; // 30px gap in styles.css
        
        // Slide shifting logic using CSS translate
        // We use track width offsets. We slide based on index * (card width + gap)
        const slideWidthPixels = track.offsetWidth / visibleCount;
        
        // We shift using transform
        // Calculate percentages including margin widths
        const slideOffset = currentIndex * (100 / visibleCount);
        // Correcting shift slightly for the flex gap offset
        const percentageCompensation = (currentIndex * gap) / track.offsetWidth * 100;
        
        track.style.transform = `translateX(calc(-${slideOffset}% - ${currentIndex * gap}px + ${percentageCompensation}px))`;
        
        // Button states
        prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
        prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';
        
        nextBtn.style.opacity = currentIndex >= maxIndex ? '0.3' : '1';
        nextBtn.style.pointerEvents = currentIndex >= maxIndex ? 'none' : 'auto';

        // Update indicators
        const dots = indicatorsContainer.querySelectorAll('.indicator-dot');
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === currentIndex);
        });
    }

    function buildIndicators() {
        indicatorsContainer.innerHTML = '';
        const maxIndex = getMaxIndex();
        
        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement('div');
            dot.classList.add('indicator-dot');
            if (i === currentIndex) dot.classList.add('active');
            
            dot.addEventListener('click', () => {
                currentIndex = i;
                updateCarousel();
            });
            
            indicatorsContainer.appendChild(dot);
        }
    }

    nextBtn.addEventListener('click', () => {
        const maxIndex = getMaxIndex();
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    // Touch swipe capabilities for mobile
    let startX = 0;
    let isSwiping = false;

    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isSwiping = true;
    });

    track.addEventListener('touchmove', (e) => {
        if (!isSwiping) return;
        const currentX = e.touches[0].clientX;
        const diffX = startX - currentX;
        
        if (Math.abs(diffX) > 60) { // Swipe threshold
            if (diffX > 0) { // Swipe left, next
                const maxIndex = getMaxIndex();
                if (currentIndex < maxIndex) {
                    currentIndex++;
                    updateCarousel();
                }
            } else { // Swipe right, prev
                if (currentIndex > 0) {
                    currentIndex--;
                    updateCarousel();
                }
            }
            isSwiping = false;
        }
    });

    track.addEventListener('touchend', () => {
        isSwiping = false;
    });

    // Setup carousel
    buildIndicators();
    updateCarousel();

    // Re-adjust carousel layout on window resize
    window.addEventListener('resize', () => {
        buildIndicators();
        updateCarousel();
    });


    // ==========================================================================
    // 9. DYNAMIC PORTFOLIO DEMO POPUP MOCK
    // ==========================================================================
    // Attach demo triggers for visualization
    const demoBtns = document.querySelectorAll('.demo-btn');
    demoBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            alert("This is a live interactive prototype of Afrin Nisha's project. Full hosting configurations are pending deployment.");
        });
    });


    // ==========================================================================
    // 10. CONTACT FORM VALIDATION & MOCK SUBMISSION
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formStatus = document.getElementById('form-status');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Basic inputs
        const nameVal = document.getElementById('name').value.trim();
        const emailVal = document.getElementById('email').value.trim();
        const messageVal = document.getElementById('message').value.trim();

        if (!nameVal || !emailVal || !messageVal) {
            showStatus("Please fill in all details.", "error");
            return;
        }

        // Mock Submission animation
        submitBtn.disabled = true;
        const originalText = submitBtn.querySelector('span').textContent;
        const originalIcon = submitBtn.querySelector('i').className;
        
        submitBtn.querySelector('span').textContent = 'Sending Message...';
        submitBtn.querySelector('i').className = 'fa-solid fa-circle-notch fa-spin';
        formStatus.textContent = '';

        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.querySelector('span').textContent = originalText;
            submitBtn.querySelector('i').className = originalIcon;
            
            showStatus("Thank you! Your message has been sent successfully.", "success");
            contactForm.reset();
        }, 1800);
    });

    function showStatus(msg, type) {
        formStatus.textContent = msg;
        formStatus.className = 'form-status ' + type;
        
        setTimeout(() => {
            formStatus.style.opacity = '1';
        }, 10);

        // Auto fadeout message after 5 seconds
        setTimeout(() => {
            formStatus.style.opacity = '0';
            setTimeout(() => {
                formStatus.textContent = '';
            }, 300);
        }, 5000);
    }
});
