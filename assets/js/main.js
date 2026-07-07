/* === main.js === */

document.addEventListener('DOMContentLoaded', () => {

    // === i18next Initialization ===
    i18next
        .use(i18nextHttpBackend)
        .use(i18nextBrowserLanguageDetector)
        .init({
            fallbackLng: 'en',
            debug: true, // Enable debug to see what's happening
            load: 'languageOnly', // Crucial: treats 'en-US' as 'en'
            backend: {
                loadPath: 'assets/i18n/{{lng}}.json',
            },
            detection: {
                order: ['querystring', 'localStorage', 'navigator', 'htmlTag'],
                caches: ['localStorage']
            }
        }, function (err, t) {
            if (err) {
                console.error('i18next init failed', err);
                // Fail-safe: Show content even if translation fails
                document.body.classList.add('loaded');
                return;
            }
            updateContent();
        });

    // === Core Update Function ===
    function updateContent() {
        // 1. Update all translated texts
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = i18next.t(key);
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = i18next.t(key);
        });

        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            el.innerHTML = i18next.t(key);
        });

        // 2. Handle Direction & Bootstrap
        const currentLang = i18next.language;
        const dir = currentLang === 'ar' ? 'rtl' : 'ltr';

        document.documentElement.lang = currentLang;
        document.documentElement.dir = dir;

        const bsLtr = document.getElementById('bs-ltr');
        const bsRtl = document.getElementById('bs-rtl');

        if (bsLtr && bsRtl) {
            if (currentLang === 'ar') {
                bsLtr.disabled = true;
                bsRtl.disabled = false;
            } else {
                bsLtr.disabled = false;
                bsRtl.disabled = true;
            }
        }

        // 3. Update Toggle Button Text
        const langToggle = document.getElementById('lang-toggle');
        if (langToggle) {
            // If current is EN, show "العربية", else show "English"
            // We use hardcoded strings here for clarity in the switcher logic
            langToggle.textContent = currentLang === 'en' ? 'العربية' : 'English';
        }

        // 4. Reveal Body (Stop FOUC)
        document.body.classList.add('loaded');
    }

    // === Event Listeners for Switching ===
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        langToggle.addEventListener('click', (e) => {
            e.preventDefault();
            const currentLang = i18next.language;
            const newLang = currentLang === 'en' ? 'ar' : 'en';

            // Hide body during switch for smooth effect
            document.body.classList.remove('loaded');

            i18next.changeLanguage(newLang, () => {
                updateContent();
            });
        });
    }

    // === Visual Effects (Animations) ===
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // Navbar Shadow
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
                navbar.style.background = "rgba(255, 255, 255, 0.95)";
            } else {
                navbar.style.boxShadow = "none";
                navbar.style.background = "rgba(255, 255, 255, 0.9)";
            }
        });
    }

    // FAQ Search
    const faqSearch = document.getElementById('faq-search');
    if (faqSearch) {
        faqSearch.addEventListener('keyup', (e) => {
            const value = e.target.value.toLowerCase();
            document.querySelectorAll('.accordion-item').forEach(item => {
                const text = item.innerText.toLowerCase();
                item.style.display = text.indexOf(value) > -1 ? "" : "none";
            });
        });
    }

    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const msg = i18next.t('contact.form.success_message');
            alert(msg || 'Message Sent!');
            contactForm.reset();
        });
    }
});
