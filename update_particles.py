import re
import codecs

with codecs.open('index.html', 'r', 'utf-8') as f:
    html = f.read()

new_particles_script = """                    <script>
                        // Generar 40 partículas estáticas simulando el contorno para la desintegración
                        for(let i=0; i<40; i++) {
                            let isGold = Math.random() > 0.5;
                            let angle = Math.random() * Math.PI * 2;
                            // Naciendo cerca del contorno del busto del vikingo
                            let rx = 18 + Math.random() * 10;
                            let ry = 25 + Math.random() * 15;
                            let top = 50 + Math.sin(angle) * ry + "%";
                            let left = 50 + Math.cos(angle) * rx + "%";
                            let delay = Math.random() * 2;
                            document.write(`<div class="mobile-particle ${isGold ? 'gold' : 'cyan'}" style="top: ${top}; left: ${left}; animation-delay: ${delay}s;"></div>`);
                        }
                    </script>"""

html = re.sub(
    r'<script>\s*// Generar 30 partículas.*?document\.write.*?\}\s*</script>',
    new_particles_script,
    html,
    flags=re.DOTALL
)

# Update cache busters to final64 and final80
html = html.replace('portfolio-section.css?v=final63', 'portfolio-section.css?v=final64')
html = html.replace('portfolio-section.js?v=final79', 'portfolio-section.js?v=final80')

with codecs.open('index.html', 'w', 'utf-8') as f:
    f.write(html)

print("index.html updated with 40 particles and cache busters.")
