import codecs

with codecs.open("portfolio-section.js", "r", "utf-8") as f:
    js = f.read()

obs_js = """
        if (window.matchMedia('(max-width: 767px)').matches) {
            const mobileCards = document.querySelectorAll('#portfolio-cards-wrapper .portfolio-card');
            if ('IntersectionObserver' in window) {
                const cardObserver = new IntersectionObserver((entries, observer) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-in-view');
                            observer.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.15, rootMargin: '0px 0px -40px' });
                mobileCards.forEach((card) => cardObserver.observe(card));
            } else {
                mobileCards.forEach((card) => card.classList.add('is-in-view'));
            }
        }
"""

js = js.replace('    } catch (err) {', obs_js + '\n    } catch (err) {')

with codecs.open("portfolio-section.js", "w", "utf-8") as f:
    f.write(js)

with codecs.open("index.html", "r", "utf-8") as f:
    html = f.read()

html = html.replace('portfolio-section.css?v=final62', 'portfolio-section.css?v=final63')
html = html.replace('portfolio-section.js?v=final78', 'portfolio-section.js?v=final79')

with codecs.open("index.html", "w", "utf-8") as f:
    f.write(html)

print("Updates applied.")
