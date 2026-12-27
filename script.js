// Simple, clean JavaScript for 2-second typewriter intro, theme toggle, sticky navbar, and scroll effects

document.documentElement.classList.add("js-ready");

// =====================================================
// 1. INTRO SPLASH SCREEN (~2 seconds total, auto-closes)
// =====================================================
const introScreen = document.getElementById("intro-screen");
const introTyped = document.getElementById("intro-typed");

// 2 crisp, readable lines that finish naturally in ~2 seconds
const introLines = [
    "Frontend Developer",
    "Welcome!"
];

let introClosed = false;

function closeIntro() {
    if (introClosed) return;
    introClosed = true;

    if (!introScreen) {
        document.documentElement.classList.remove("js-intro-active");
        return;
    }

    introScreen.classList.add("is-hiding");
    setTimeout(() => {
        document.documentElement.classList.remove("js-intro-active");
        introScreen.hidden = true;
    }, 350);
}

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runIntroTypewriter() {
    if (!introScreen || !introTyped) return;
    if (!document.documentElement.classList.contains("js-intro-active")) return;

    // Safety cap so the intro never stalls beyond ~2.4 seconds
    setTimeout(closeIntro, 2400);

    for (let i = 0; i < introLines.length; i++) {
        if (introClosed) return;

        const text = introLines[i];
        const isLastLine = i === introLines.length - 1;

        // Type forward smoothly 1 character at a time
        for (let char = 1; char <= text.length; char++) {
            if (introClosed) return;
            introTyped.textContent = text.slice(0, char);
            await wait(32);
        }

        // Pause long enough to read clearly
        await wait(380);
        if (introClosed) return;

        // Reverse-erase smoothly 1 character at a time before next line
        if (!isLastLine) {
            for (let char = text.length - 1; char >= 0; char--) {
                if (introClosed) return;
                introTyped.textContent = text.slice(0, char);
                await wait(18);
            }
            await wait(80);
        }
    }

    closeIntro();
}

runIntroTypewriter();

// =====================================================
// 2. LIGHT / DARK THEME TOGGLE
// =====================================================
const navbar = document.getElementById("navbar");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll(".reveal");
const themeToggle = document.getElementById("theme-toggle");
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");

function getRenderedTheme() {
    const metaValue = colorSchemeMeta ? colorSchemeMeta.content : "light dark";
    if (metaValue === "light" || metaValue === "dark") {
        return metaValue;
    }
    return darkMedia.matches ? "dark" : "light";
}

function applyTheme(storedValue) {
    const value = storedValue === "light" || storedValue === "dark" ? storedValue : "light dark";

    if (colorSchemeMeta) {
        colorSchemeMeta.content = value;
    }

    if (value === "light" || value === "dark") {
        document.documentElement.dataset.theme = value;
    } else {
        delete document.documentElement.dataset.theme;
    }

    if (themeToggle) {
        const current = getRenderedTheme();
        themeToggle.setAttribute(
            "aria-label",
            current === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
    }
}

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const current = getRenderedTheme();
        const next = current === "dark" ? "light" : "dark";
        const system = darkMedia.matches ? "dark" : "light";

        try {
            if (next === system) {
                localStorage.removeItem("color-scheme");
                applyTheme(null);
            } else {
                localStorage.setItem("color-scheme", next);
                applyTheme(next);
            }
        } catch (e) {
            applyTheme(next);
        }
    });
}

window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
        applyTheme(event.newValue);
    }
});

darkMedia.addEventListener("change", () => {
    applyTheme(colorSchemeMeta ? colorSchemeMeta.content : "light dark");
});

applyTheme(colorSchemeMeta ? colorSchemeMeta.content : "light dark");

// =====================================================
// 3. STICKY NAVBAR & ACTIVE SECTION HIGHLIGHT
// =====================================================
function updateNavbarState() {
    if (!navbar) return;
    navbar.classList.toggle("is-stuck", window.scrollY > 12);
}

function setActiveLink(id) {
    navLinks.forEach((link) => {
        const isMatch = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("active", isMatch);

        if (isMatch) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateActiveNavOnScroll() {
    if (!sections.length) return;

    const reachedBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

    if (reachedBottom) {
        setActiveLink(sections[sections.length - 1].id);
        return;
    }

    let currentId = sections[0].id;
    const offset = (navbar ? navbar.offsetHeight : 70) + 40;

    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= offset) {
            currentId = section.id;
        }
    });

    setActiveLink(currentId);
}

let ticking = false;
window.addEventListener("scroll", () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateNavbarState();
            updateActiveNavOnScroll();
            ticking = false;
        });
        ticking = true;
    }
}, { passive: true });

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        const targetId = link.getAttribute("href").replace("#", "");
        setActiveLink(targetId);
    });
});

// =====================================================
// 4. SCROLL REVEAL FOR SECTIONS
// =====================================================
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.04,
            rootMargin: "0px 0px -30px 0px"
        }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

updateNavbarState();
updateActiveNavOnScroll();
