import asyncio
from playwright.async_api import async_playwright
import os

async def main():
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            context = await browser.new_context(
                viewport={'width': 390, 'height': 844},
                user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)"
            )
            page = await context.new_page()
            
            # Load local index.html
            path = os.path.abspath("index.html")
            url = f"file:///{path.replace('\\', '/')}"
            print(f"Loading URL: {url}")
            
            await page.goto(url, wait_until="domcontentloaded")
            
            # Hide lock screen and loader to immediately unlock
            await page.evaluate("""() => {
                const lock = document.getElementById('viking-lock-screen');
                if (lock) lock.style.display = 'none';
                const loader = document.getElementById('loader');
                if (loader) loader.style.display = 'none';
                document.body.style.overflow = 'auto';
            }""")
            await page.wait_for_timeout(500)
            
            # Get offsets and dimensions for progress computation
            container_info = await page.evaluate("""() => {
                const scrollContainer = document.getElementById("mobile-scroll-container");
                if (!scrollContainer) return null;
                return {
                    offsetTop: scrollContainer.offsetTop,
                    offsetHeight: scrollContainer.offsetHeight,
                    innerHeight: window.innerHeight
                };
            }""")
            
            if not container_info:
                print("Error: #mobile-scroll-container not found!")
                return
                
            print("Container Info:", container_info)
            
            offsetTop = container_info['offsetTop']
            scrollable_height = container_info['offsetHeight'] - container_info['innerHeight']
            
            targets = [0.65, 0.745, 0.83, 0.90, 1.0]
            artifact_dir = r"C:\Users\mgece\.gemini\antigravity-ide\brain\357d160a-cf89-4ab4-962c-11732cf5729f"
            
            print("\n=== STARTING QA SCROLL STEPS ===")
            for progress in targets:
                # Scroll to target scroll position corresponding to this progress
                target_scrollY = offsetTop + (progress * scrollable_height)
                await page.evaluate(f"window.scrollTo(0, {target_scrollY})")
                await page.wait_for_timeout(500)  # Wait for requestAnimationFrame and potential renders
                
                # Verify actual computed scroll progress, mask properties, and restored elements
                actual_state = await page.evaluate("""() => {
                    const scrollContainer = document.getElementById("mobile-scroll-container");
                    const layerDigi = document.getElementById("mobile-layer-digi-wrapper");
                    const textSeq = document.getElementById("mobile-text-sequence");
                    const logoMain = document.getElementById("mobile-logo-main");
                    const energyField = document.getElementById("mobile-energy-field");
                    const startScroll = window.scrollY - scrollContainer.offsetTop;
                    const scrollableHeight = scrollContainer.offsetHeight - window.innerHeight;
                    const actual_p = startScroll / scrollableHeight;
                    
                    const styleDigi = window.getComputedStyle(layerDigi);
                    const styleTextSeq = textSeq ? window.getComputedStyle(textSeq) : null;
                    
                    return {
                        scrollY: window.scrollY,
                        actualProgress: actual_p,
                        maskImage: styleDigi.maskImage,
                        webkitMaskImage: styleDigi.webkitMaskImage,
                        digiOpacity: styleDigi.opacity,
                        textSeqExists: !!textSeq,
                        textSeqOpacity: styleTextSeq ? styleTextSeq.opacity : null,
                        textSeqTransform: styleTextSeq ? styleTextSeq.transform : null,
                        logoMainText: logoMain ? logoMain.innerText.trim().replace(/\\n/g, ' ') : null,
                        energyFieldExists: !!energyField
                    };
                }""")
                
                # Capture screenshot to artifacts directory
                screenshot_name = f"qa_mobile_scroll_{str(progress).replace('.', '_')}.png"
                screenshot_path = os.path.join(artifact_dir, screenshot_name)
                await page.screenshot(path=screenshot_path)
                
                print(f"Target Progress: {progress}")
                print(f"  Actual scrollY: {actual_state['scrollY']}")
                print(f"  Computed Progress: {actual_state['actualProgress']:.4f}")
                print(f"  Digi Opacity: {actual_state['digiOpacity']}")
                print(f"  maskImage: {actual_state['maskImage']}")
                print(f"  webkitMaskImage: {actual_state['webkitMaskImage']}")
                print(f"  #mobile-text-sequence Exists: {actual_state['textSeqExists']}")
                if actual_state['textSeqExists']:
                    print(f"  #mobile-text-sequence Opacity: {actual_state['textSeqOpacity']}")
                    print(f"  #mobile-text-sequence Transform: {actual_state['textSeqTransform']}")
                    print(f"  #mobile-logo-main Text: '{actual_state['logoMainText']}'")
                print(f"  #mobile-energy-field Exists (Should be False): {actual_state['energyFieldExists']}")
                print(f"  Saved screenshot: {screenshot_name}\n")
                
            await context.close()
            await browser.close()
    finally:
        # Self-delete this script to keep the workspace clean
        try:
            os.remove(__file__)
            print("Temporary QA script run_qa.py has been deleted successfully.")
        except Exception as e:
            print(f"Error during self-deletion: {e}")

if __name__ == "__main__":
    asyncio.run(main())
