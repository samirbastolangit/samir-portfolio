const navigationLinks = [...document.querySelectorAll(".nav-link")];
const sections = [...document.querySelectorAll("main .page-section")];
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-links");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const EMAILJS_CONFIG = {
    publicKey: "oIhUMkJrEQA_kutvo",
    serviceId: "service_n6lkvra",
    templateId: "template_ebhqzd7",
};

document.querySelector("#year").textContent = new Date().getFullYear();

function setActiveSection(sectionId) {
    navigationLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${sectionId}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

const sectionObserver = new IntersectionObserver((entries) => {
    const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
}, { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] });

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
    });
}, { threshold: 0.18 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

function closeMenu() {
    navMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    navMenu.classList.toggle("is-open", isOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
});

if (reduceMotion.matches) {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    const formStatus = document.querySelector("#form-status");
    const submitButton = document.querySelector("#submit-btn");
    const formFields = [...contactForm.querySelectorAll("input, textarea")];

    function setFormStatus(message, state = "") {
        formStatus.textContent = message;
        formStatus.dataset.state = state;
    }

    formFields.forEach((field) => {
        field.addEventListener("input", () => {
            field.setCustomValidity("");
            setFormStatus("");
        });
    });

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        formFields.forEach((field) => {
            field.setCustomValidity(field.value.trim() ? "" : "Please fill out this field.");
        });
        if (!contactForm.reportValidity()) return;

        if (!window.emailjs) {
            setFormStatus("The email service didn’t load. Please check your connection and try again.", "error");
            return;
        }

        const isConfigured = Object.values(EMAILJS_CONFIG).every(
            (value) => value && !value.startsWith("YOUR_EMAILJS_"),
        );
        if (!isConfigured) {
            setFormStatus("The contact form is not configured yet. Please try again later.", "error");
            console.error("EmailJS is not configured. Add the public key, service ID, and template ID in script.js.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        contactForm.setAttribute("aria-busy", "true");
        setFormStatus("Sending your message...", "sending");

        try {
            window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
            await window.emailjs.send(
                EMAILJS_CONFIG.serviceId,
                EMAILJS_CONFIG.templateId,
                Object.fromEntries(formFields.map((field) => [field.name, field.value.trim()])),
            );
            setFormStatus("Your message was received. I will respond to it shortly.", "success");
            contactForm.reset();
        } catch (error) {
            console.error("EmailJS message could not be sent:", error);
            setFormStatus("Sorry, your message couldn’t be sent. Please try again in a moment.", "error");
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Send Message <span aria-hidden="true">↗</span>';
            contactForm.removeAttribute("aria-busy");
        }
    });
}

