import asyncio
from playwright.async_api import async_playwright

async def unlock_page(page):
    try:
        await page.wait_for_selector('#viking-lock-input', state='visible', timeout=5000)
        await page.fill('#viking-lock-input', 'VIKINGIA-V1')
        await page.click('#viking-lock-btn')
        await asyncio.sleep(2)
    except Exception as e:
        print(f"Unlock error: {e}")

async def check_validation():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        
        # Check Mobile Portfolio Card
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        await page_m.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        await unlock_page(page_m)
        
        await page_m.evaluate('window.scrollTo(0, 4000)') # Scroll to portfolio
        await asyncio.sleep(1)
        
        card_rect = await page_m.evaluate('''
            () => {
                const card = document.querySelector('.portfolio-card');
                return card ? card.getBoundingClientRect() : null;
            }
        ''')
        print(f"Mobile Card Rect: {card_rect}")
        
        # Check 0.88 progress layers opacity
        # Scroll distance is rect.height - 852. Let's assume height is 4260.
        scroll_dist = 4260 - 852
        target_scroll = int(scroll_dist * 0.88)
        await page_m.evaluate(f'window.scrollTo(0, {target_scroll})')
        await asyncio.sleep(1)
        
        layers_op = await page_m.evaluate('''
            () => {
                return {
                    real: document.getElementById('mobile-layer-real').style.opacity,
                    trans: document.getElementById('mobile-layer-trans-wrapper').style.opacity,
                    digi: document.getElementById('mobile-layer-digi-wrapper').style.opacity,
                    text: document.getElementById('mobile-text-sequence').style.opacity
                }
            }
        ''')
        print(f"Layers at 0.88: {layers_op}")
        
        await page_m.close()
        
        # Check Desktop Baseline
        page_d = await browser.new_page(viewport={"width": 1440, "height": 900})
        await page_d.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        await unlock_page(page_d)
        
        # Desktop check: verify mobile block is hidden and desktop elements visible
        desktop_check = await page_d.evaluate('''
            () => {
                const mobileBlock = document.querySelector('.mobile-only-block');
                const scrollWrapper = document.getElementById('scroll-wrapper');
                return {
                    mobileBlockDisplay: mobileBlock ? window.getComputedStyle(mobileBlock).display : null,
                    scrollWrapperHeight: scrollWrapper ? scrollWrapper.style.height || window.getComputedStyle(scrollWrapper).height : null
                }
            }
        ''')
        print(f"Desktop Check: {desktop_check}")
        
        await page_d.close()
        await browser.close()

if __name__ == "__main__":
    asyncio.run(check_validation())
