document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const header = document.getElementById("header");
    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");
    const hero = document.getElementById("home");
    const canvas = document.getElementById("hero-particles");
    const spotlight = document.getElementById("heroSpotlight");
    const tiltCard = document.getElementById("heroTiltCard");
    const tiltGlare = document.getElementById("heroTiltGlare");
    const backToTop = document.querySelector(".top");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let accentRgb = { r: 0, g: 238, b: 255 };

    function hexToRgb(hex) {
        const clean = hex.replace("#", "");
        const value = parseInt(clean, 16);
        return {
            r: (value >> 16) & 255,
            g: (value >> 8) & 255,
            b: value & 255
        };
    }

    function applyAccent(hex) {
        const rgb = hexToRgb(hex);
        accentRgb = rgb;
        root.style.setProperty("--accent", hex);
        root.style.setProperty("--accent-rgb", `${rgb.r}, ${rgb.g}, ${rgb.b}`);
        document.querySelectorAll(".accent-dot").forEach((dot) => {
            dot.classList.toggle("active", dot.dataset.accent === hex);
        });
    }

    function applyHeroBg(fileName) {
        if (!hero) return;
        hero.style.backgroundImage = `url("${fileName}")`;
        hero.dataset.bg = fileName;
        document.querySelectorAll(".bg-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.bg === fileName);
        });
    }

    // Typing effect (uses Typed.js if loaded, with a built-in fallback)
    const typedTarget = document.querySelector(".text");
    const roles = ["Frontend Developer", "Web Developer", "Full Stack Developer", "UI/UX Designer"];

    if (typedTarget) {
        if (typeof Typed !== "undefined") {
            new Typed(".text", {
                strings: roles,
                typeSpeed: 80,
                backSpeed: 50,
                backDelay: 1200,
                loop: true,
                showCursor: true
            });
        } else {
            let roleIdx = 0;
            let charIdx = 0;
            let deleting = false;

            const typeFallback = () => {
                const word = roles[roleIdx];
                if (deleting) {
                    charIdx -= 1;
                    typedTarget.textContent = word.slice(0, charIdx);
                    if (charIdx === 0) {
                        deleting = false;
                        roleIdx = (roleIdx + 1) % roles.length;
                        setTimeout(typeFallback, 300);
                        return;
                    }
                    setTimeout(typeFallback, 45);
                } else {
                    charIdx += 1;
                    typedTarget.textContent = word.slice(0, charIdx);
                    if (charIdx === word.length) {
                        deleting = true;
                        setTimeout(typeFallback, 1300);
                        return;
                    }
                    setTimeout(typeFallback, 85);
                }
            };
            typeFallback();
        }
    }

    // Backdrop & Accent Switchers
    document.querySelectorAll(".bg-btn").forEach((btn) => {
        btn.addEventListener("click", () => applyHeroBg(btn.dataset.bg));
    });

    document.querySelectorAll(".accent-dot").forEach((dot) => {
        dot.addEventListener("click", () => applyAccent(dot.dataset.accent));
    });

    // Mobile Menu Toggle
    if (menuToggle && navbar) {
        menuToggle.addEventListener("click", () => {
            const isOpen = navbar.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navbar.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navbar.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // Interactive Particle Canvas + Spotlight + 3D Tilt Card
    if (hero && canvas && !reducedMotion) {
        const ctx = canvas.getContext("2d");
        let width = 0;
        let height = 0;
        let particles = [];
        let bursts = [];
        const pointer = { x: 0, y: 0, active: false };

        function resizeCanvas() {
            const rect = hero.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = Math.max(24, Math.min(60, Math.floor((width * height) / 18000)));
            particles = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 0.9
            }));
        }

        function spawnBurst(x, y) {
            for (let i = 0; i < 14; i++) {
                const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
                const speed = 1.5 + Math.random() * 2.8;
                bursts.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    r: Math.random() * 2.2 + 1
                });
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            const { r, g, b } = accentRgb;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                if (pointer.active) {
                    const dx = pointer.x - p.x;
                    const dy = pointer.y - p.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 130 && dist > 1) {
                        p.x -= (dx / dist) * 0.7;
                        p.y -= (dy / dist) * 0.7;
                    }
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.65)`;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const dist = Math.hypot(p.x - q.x, p.y - q.y);
                    if (dist < 115) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(1 - dist / 115) * 0.22})`;
                        ctx.lineWidth = 0.85;
                        ctx.stroke();
                    }
                }

                if (pointer.active) {
                    const pd = Math.hypot(p.x - pointer.x, p.y - pointer.y);
                    if (pd < 150) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(pointer.x, pointer.y);
                        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(1 - pd / 150) * 0.36})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            for (let i = bursts.length - 1; i >= 0; i--) {
                const pt = bursts[i];
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.vx *= 0.96;
                pt.vy *= 0.96;
                pt.life -= 0.025;
                if (pt.life <= 0) {
                    bursts.splice(i, 1);
                    continue;
                }
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.r * pt.life, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${pt.life * 0.9})`;
                ctx.fill();
            }

            requestAnimationFrame(animate);
        }

        hero.addEventListener("pointermove", (event) => {
            const rect = hero.getBoundingClientRect();
            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
            pointer.active = true;

            if (spotlight) {
                const { r, g, b } = accentRgb;
                spotlight.style.opacity = "1";
                spotlight.style.background = `radial-gradient(360px circle at ${pointer.x}px ${pointer.y}px, rgba(${r}, ${g}, ${b}, 0.18), transparent 68%)`;
            }

            if (tiltCard && tiltGlare) {
                const cRect = tiltCard.getBoundingClientRect();
                const cx = event.clientX - cRect.left;
                const cy = event.clientY - cRect.top;
                const rx = ((cy / cRect.height) - 0.5) * -10;
                const ry = ((cx / cRect.width) - 0.5) * 12;
                tiltCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
                tiltGlare.style.setProperty("--mx", `${(cx / cRect.width) * 100}%`);
                tiltGlare.style.setProperty("--my", `${(cy / cRect.height) * 100}%`);
                tiltGlare.style.opacity = "0.9";
            }
        });

        hero.addEventListener("pointerleave", () => {
            pointer.active = false;
            if (spotlight) spotlight.style.opacity = "0";
            if (tiltCard) tiltCard.style.transform = "rotateX(0deg) rotateY(0deg)";
            if (tiltGlare) tiltGlare.style.opacity = "0";
        });

        hero.addEventListener("click", (event) => {
            if (event.target.closest("a, button")) return;
            const rect = hero.getBoundingClientRect();
            spawnBurst(event.clientX - rect.left, event.clientY - rect.top);
        });

        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();
        animate();
    }

    // Magnetic Button Effect
    if (!reducedMotion) {
        document.querySelectorAll(".magnetic").forEach((el) => {
            el.addEventListener("pointermove", (event) => {
                const rect = el.getBoundingClientRect();
                const x = (event.clientX - (rect.left + rect.width / 2)) * 0.2;
                const y = (event.clientY - (rect.top + rect.height / 2)) * 0.2;
                el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
            });
            el.addEventListener("pointerleave", () => {
                el.style.transform = "translate(0px, 0px)";
            });
        });
    }

    // Scroll Header, Scroll-Spy & Back-to-Top Visibility
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".navbar a");

    window.addEventListener("scroll", () => {
        const scrollY = window.scrollY;
        if (header) header.classList.toggle("scrolled", scrollY > 40);
        if (backToTop) backToTop.classList.toggle("visible", scrollY > 360);

        let activeId = "home";
        sections.forEach((sec) => {
            const top = sec.offsetTop - 160;
            if (scrollY >= top) {
                activeId = sec.id === "portfolio" ? "project" : sec.id;
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("active", href === `#${activeId}`);
        });
    });

    // Scroll Reveal Animations
    const revealItems = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !reducedMotion) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.14 }
        );
        revealItems.forEach((el) => observer.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add("is-visible"));
    }

    // Graceful SVG Placeholder for Missing Local Images (aru1.jpg, UI.jpeg, port.jpeg, web.jpeg)
    function makePlaceholder(title, subtitle) {
        const safeTitle = String(title || "Image").replace(/[<>&"]/g, "");
        const safeSub = String(subtitle || "").replace(/[<>&"]/g, "");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
            <defs>
                <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#050b1e"/>
                    <stop offset="100%" stop-color="#0b1f33"/>
                </linearGradient>
            </defs>
            <rect width="640" height="420" fill="url(#g)"/>
            <rect x="20" y="20" width="600" height="380" rx="18" fill="none" stroke="#00eeff" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="10 8"/>
            <text x="320" y="198" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="30" font-weight="600">${safeTitle}</text>
            <text x="320" y="236" text-anchor="middle" fill="#00eeff" font-family="system-ui,sans-serif" font-size="16">${safeSub}</text>
        </svg>`;
        return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    }

    document.querySelectorAll("img[data-fallback-title]").forEach((img) => {
        const applyFallback = () => {
            if (img.dataset.fallbackApplied) return;
            img.dataset.fallbackApplied = "1";
            img.src = makePlaceholder(img.dataset.fallbackTitle, img.dataset.fallbackSubtitle);
        };
        img.addEventListener("error", applyFallback);
        if (img.complete && img.naturalWidth === 0) applyFallback();
    });

    // Resume / CV Viewer Toggle
    const previewCvBtn = document.getElementById("preview-cv-btn");
    const closeCvBtn = document.getElementById("close-cv-btn");
    const resumeViewer = document.getElementById("resume-viewer");

    if (previewCvBtn && resumeViewer) {
        const toggleViewer = (show) => {
            resumeViewer.hidden = !show;
            previewCvBtn.setAttribute("aria-expanded", String(show));
            previewCvBtn.innerHTML = show
                ? "<i class='bx bx-hide'></i> Hide CV"
                : "<i class='bx bx-show'></i> Open Full CV";
            if (show) {
                resumeViewer.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        };

        previewCvBtn.addEventListener("click", () => toggleViewer(resumeViewer.hidden));
        if (closeCvBtn) {
            closeCvBtn.addEventListener("click", () => toggleViewer(false));
        }
    }

    // Contact Form Feedback
    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");

    if (contactForm && formStatus) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            formStatus.textContent = "Thanks for reaching out! Please connect a form backend (e.g., Formspree) or email patraarunava910@gmail.com to receive messages.";
            contactForm.reset();
        });
    }
});
