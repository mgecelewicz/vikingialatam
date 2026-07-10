import re

with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()

logo_html = """
            <div id="mobile-text-sequence" class="absolute inset-0 z-[30] flex flex-col items-center justify-center px-6 text-center opacity-0 pointer-events-none transform translate-y-8 will-change-transform">
                <h2 id="mobile-logo-main" class="text-[26px] font-bold tracking-[0.2em] uppercase mb-4 flex justify-center flex-wrap">
                    <div class="word mr-2">
                        <span class="letter" style="--delay: 0.0s">V</span><span class="letter" style="--delay: 0.1s">I</span><span class="letter" style="--delay: 0.2s">K</span><span class="letter" style="--delay: 0.3s">I</span><span class="letter" style="--delay: 0.4s">N</span><span class="letter" style="--delay: 0.5s">G</span>
                    </div>
                    <div class="word mr-2 text-viking-cyan font-extrabold">
                        <span class="letter" style="--delay: 0.6s">I</span><span class="letter" style="--delay: 0.7s">A</span>
                    </div>
                    <div class="word">
                        <span class="letter" style="--delay: 0.8s">L</span><span class="letter" style="--delay: 0.9s">A</span><span class="letter" style="--delay: 1.0s">T</span><span class="letter" style="--delay: 1.1s">A</span><span class="letter" style="--delay: 1.2s">M</span>
                    </div>
                </h2>
                <h3 id="mobile-logo-sub" class="text-[10px] tracking-[0.25em] uppercase text-viking-champagne mb-6 font-semibold drop-shadow-md">
                    CREATIVIDAD · TECNOLOGÍA · ESTRATEGIA
                </h3>
                <!-- Conector -->
                <div id="mobile-connector-line" class="absolute bottom-[-10vh] left-1/2 w-[2px] h-[15vh] -translate-x-1/2 opacity-0">
                    <div class="w-full h-full bg-gradient-to-b from-[#00E5FF] to-transparent"></div>
                    <div class="connector-pulse absolute top-0 left-[-1px] w-[4px] h-[10px] bg-white rounded-full shadow-[0_0_8px_#00E5FF]"></div>
                </div>
            </div>"""

start_idx = html.find('<div id="mobile-text-sequence"')
end_idx = html.find('<div id="mobile-scrolldown-indicator"')

if start_idx != -1 and end_idx != -1:
    html = html[:start_idx] + logo_html + '\n            ' + html[end_idx:]
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(html)
    print("Logo HTML replaced.")
else:
    print("Tags not found.")
