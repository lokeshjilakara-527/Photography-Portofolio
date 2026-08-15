/* =====================================================================
   Lokesh Jilakara — Portfolio scripts
   ===================================================================== */
document.addEventListener('DOMContentLoaded', function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- AOS (scroll reveal) ---------- */
    if (window.AOS) {
        AOS.init({ duration: 900, once: true, disable: reduceMotion });
    }

    /* ---------- Current year in footer ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Navbar background on scroll + scroll progress ---------- */
    const nav = document.getElementById('mainNav');
    const progress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');

    function onScroll() {
        const y = window.scrollY;
        // navbar
        nav.classList.toggle('navbar-scrolled', y > 50);
        // progress bar
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
        // back-to-top
        if (backToTop) backToTop.classList.toggle('show', y > window.innerHeight * 0.6);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    backToTop?.addEventListener('click', () =>
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
    );

    /* ---------- Active nav link (scrollspy) ---------- */
    const sections = document.querySelectorAll('section[id], header[id]');
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    const spy = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    const id = e.target.id;
                    navLinks.forEach((l) =>
                        l.classList.toggle('active', l.getAttribute('href') === '#' + id)
                    );
                }
            });
        },
        { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => spy.observe(s));

    /* ---------- Animate skill bars when in view ---------- */
    const bars = document.querySelectorAll('.progress-bar[data-width]');
    const barObserver = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.style.width = e.target.dataset.width;
                    obs.unobserve(e.target);
                }
            });
        },
        { threshold: 0.4 }
    );
    bars.forEach((b) => barObserver.observe(b));

    /* ---------- Counter animation (fixed) ---------- */
    const counters = document.querySelectorAll('.counter');
    function runCounter(el) {
        const target = +el.dataset.target || 0;
        const suffix = el.dataset.suffix || '';
        const duration = 2000;
        const start = performance.now();
        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
            el.textContent = Math.round(target * eased).toLocaleString() + (p === 1 ? suffix : '');
            if (p < 1) requestAnimationFrame(step);
        }
        if (reduceMotion) { el.textContent = target.toLocaleString() + suffix; return; }
        requestAnimationFrame(step);
    }
    const counterObserver = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((e) => {
                if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); }
            });
        },
        { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));

    /* ---------- Gallery filtering ---------- */
    const filterButtons = document.querySelectorAll('.btn-filter');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('active'));
            button.classList.add('active');
            const filter = button.dataset.filter;

            galleryItems.forEach((item) => {
                const match = filter === 'all' || item.dataset.category === filter;
                item.classList.toggle('hide', !match);
                if (match) {
                    // re-trigger the fade-in animation
                    item.style.animation = 'none';
                    void item.offsetWidth;
                    item.style.animation = '';
                }
            });
        });
    });

    /* ---------- Lightbox ---------- */
    const lightbox = document.getElementById('lightbox');
    const lbImage = document.getElementById('lbImage');
    const lbCaption = document.getElementById('lbCaption');
    const lbClose = document.getElementById('lbClose');
    const lbPrev = document.getElementById('lbPrev');
    const lbNext = document.getElementById('lbNext');

    // Build an ordered list so prev/next walk only the *visible* items
    let visibleItems = [];
    let currentIndex = 0;

    function openLightbox(item) {
        visibleItems = [...galleryItems].filter((i) => !i.classList.contains('hide'));
        currentIndex = visibleItems.indexOf(item);
        showCurrent();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    }
    function showCurrent() {
        const item = visibleItems[currentIndex];
        if (!item) return;
        const img = item.querySelector('img');
        const title = item.querySelector('.title')?.textContent || '';
        const cat = item.querySelector('.cat')?.textContent || '';
        lbImage.src = img.src;
        lbImage.alt = img.alt;
        lbCaption.textContent = cat ? `${cat} — ${title}` : title;
    }
    function move(dir) {
        currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
        showCurrent();
    }
    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => openLightbox(item));
        item.setAttribute('tabindex', '0');
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') openLightbox(item);
        });
    });
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => move(-1));
    lbNext.addEventListener('click', () => move(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
    });

    /* ---------- Contact form validation ---------- */
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');

    function setError(field, msg) {
        const input = document.getElementById(field);
        const box = document.querySelector(`.form-error[data-for="${field}"]`);
        if (box) box.textContent = msg;
        if (input) input.classList.toggle('invalid', !!msg);
        return !msg;
    }

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();
            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            const ok = [
                setError('name', name ? '' : 'Please enter your name.'),
                setError('email', !email ? 'Please enter your email.' : !emailOk ? 'Enter a valid email.' : ''),
                setError('message', message ? '' : 'Please enter a message.'),
            ].every(Boolean);

            if (!ok) { status.textContent = ''; return; }

            // No backend wired up — this is where you'd POST to your server / email service.
            status.textContent = `Thank you, ${name}! Your message has been sent.`;
            status.classList.add('success');
            form.reset();
            setTimeout(() => { status.textContent = ''; status.classList.remove('success'); }, 6000);
        });
    }

    /* ---------- Smooth scroll for in-page anchors ---------- */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
            // close mobile navbar after click
            const collapse = document.querySelector('.navbar-collapse.show');
            if (collapse) bootstrap.Collapse.getInstance(collapse)?.hide();
        });
    });
});
