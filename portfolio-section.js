// portfolio-section.js
document.addEventListener("DOMContentLoaded", () => {
    const portfolioSection = document.getElementById("portfolio");
    
    // Ensure the section exists to prevent errors
    if (!portfolioSection) return;

    // Configuration for the Intersection Observer
    // We trigger the animation when 20% of the portfolio section is visible in the viewport
    const observerOptions = {
        root: null, // viewport
        rootMargin: "0px",
        threshold: 0.2
    };

    const portfolioObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add class to trigger CSS animations (viking, cards, rays)
                portfolioSection.classList.add("is-visible");
                
                // We only want the entrance animation to play once, 
                // so we stop observing after it's triggered.
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Start observing the portfolio section
    portfolioObserver.observe(portfolioSection);
});
