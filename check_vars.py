import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        await page.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        
        info = await page.evaluate('''() => {
            return {
                closedEyesImg: !!document.getElementById("viking-closed-eyes"),
                logoReveal: !!document.getElementById("portfolio-logo-reveal"),
                svgRays: !!document.getElementById("portfolio-rays-svg"),
                cardsWrapper: !!document.getElementById("portfolio-cards-wrapper"),
                vikingCanvas: !!document.getElementById("portfolio-viking-canvas"),
                mobileScrollContainer: !!document.getElementById("mobile-scroll-container")
            };
        }''')
        print("VARS:", info)
        
        await page.close()
        await browser.close()

asyncio.run(main())
