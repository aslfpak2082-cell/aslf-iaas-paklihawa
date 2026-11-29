// ASLF Gallery: category filter, mobile navigation and image lightbox
document.addEventListener("DOMContentLoaded", () => {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const cards = Array.from(document.querySelectorAll(".gallery-card"));

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            filterButtons.forEach(item => item.classList.remove("active"));
            button.classList.add("active");

            cards.forEach(card => {
                card.hidden = filter !== "all" && card.dataset.category !== filter;
            });
        });
    });

    // Mobile menu
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {
        menuToggle.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "×" : "☰";
        });
    }

    // Resources dropdown
    const dropdown = document.querySelector(".nav-dropdown");
    const dropdownToggle = document.querySelector(".dropdown-toggle");

    if (dropdown && dropdownToggle) {
        dropdownToggle.addEventListener("click", () => {
            const isOpen = dropdown.classList.toggle("open");
            dropdownToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // Lightbox
    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const closeButton = document.getElementById("lightboxClose");
    const prevButton = document.getElementById("lightboxPrev");
    const nextButton = document.getElementById("lightboxNext");
    let visibleCards = cards.filter(card => !card.hidden);
    let currentIndex = 0;

    function refreshVisibleCards() {
        visibleCards = cards.filter(card => !card.hidden);
    }

    function showImage(index) {
        refreshVisibleCards();
        if (!visibleCards.length) return;
        currentIndex = (index + visibleCards.length) % visibleCards.length;

        const card = visibleCards[currentIndex];
        const image = card.querySelector("img");
        lightboxImage.src = card.dataset.full || image.src;
        lightboxImage.alt = image.alt;
        lightboxCaption.textContent = card.dataset.title || image.alt;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");
        lightboxImage.src = "";
        document.body.style.overflow = "";
    }

    cards.forEach(card => {
        card.addEventListener("click", () => {
            refreshVisibleCards();
            showImage(visibleCards.indexOf(card));
        });
    });

    closeButton.addEventListener("click", closeLightbox);
    prevButton.addEventListener("click", () => showImage(currentIndex - 1));
    nextButton.addEventListener("click", () => showImage(currentIndex + 1));

    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", event => {
        if (!lightbox.classList.contains("open")) return;
        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") showImage(currentIndex - 1);
        if (event.key === "ArrowRight") showImage(currentIndex + 1);
    });
});
