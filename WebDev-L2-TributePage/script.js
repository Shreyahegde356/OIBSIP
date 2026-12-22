
// Smooth section navigation and active navigation links

const navigationLinks = document.querySelectorAll('.navbar nav a');

const pageSections = document.querySelectorAll(
    'main section[id]'
);


// Check browser support before using IntersectionObserver

if ('IntersectionObserver' in window) {

    // Highlight the navigation link for the visible section

    const navigationObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    navigationLinks.forEach((link) => {

                        const isActive =
                            link.getAttribute('href') ===
                            `#${entry.target.id}`;

                        link.classList.toggle('active-link', isActive);

                    });

                }

            });

        },
        {
            rootMargin: '-25% 0px -60% 0px'
        }
    );

    pageSections.forEach((section) => {
        navigationObserver.observe(section);
    });


    // Reveal content smoothly while scrolling

    const revealElements = document.querySelectorAll(
        '.section-heading, .timeline-item, .achievement-card, .leadership'
    );

    revealElements.forEach((element) => {
        element.classList.add('reveal');
    });

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add('visible');

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });

} else {

    // Keep all content visible in older browsers

    document.querySelectorAll('.reveal').forEach((element) => {
        element.classList.add('visible');
    });

}
