import asyncio
from playwright.async_api import async_playwright

async def main():
    print("Validando sitio restaurado con Playwright...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1920, "height": 1080})
        
        await page.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await asyncio.sleep(2)
        
        print("Ingresando password y desbloqueando...")
        await page.fill("#viking-lock-input", "VIKINGIA-V1")
        await page.click("#viking-lock-btn")
        await asyncio.sleep(2)
        
        print("Tomando captura del Hero 1...")
        await page.screenshot(path="screenshot_desktop_hero_unlocked.png")
        
        print("Haciendo scroll suave para ver la transición...")
        for i in range(1, 6):
            await page.evaluate(f"window.scrollTo(0, {i * 1000})")
            await asyncio.sleep(1)
        
        print("Tomando captura en plena transición o Hero 2...")
        await page.screenshot(path="screenshot_desktop_transition_unlocked.png")
        
        print("Haciendo scroll a la sección Portfolio...")
        await page.evaluate("window.scrollTo(0, 6000)")
        await asyncio.sleep(2)
        
        is_portfolio_active = await page.evaluate('document.body.classList.contains("portfolio-active")')
        print(f"¿body tiene class portfolio-active?: {is_portfolio_active}")
        
        print("Tomando captura del Portfolio...")
        await page.screenshot(path="screenshot_desktop_portfolio_unlocked.png")

        print("Forzando clase eyes-closed-mode para la captura de CSS...")
        await page.evaluate('document.getElementById("portfolio").classList.add("eyes-closed-mode")')
        await asyncio.sleep(2)
        
        is_eyes_closed = await page.evaluate('document.getElementById("portfolio").classList.contains("eyes-closed-mode")')
        print(f"¿Hover activado (eyes-closed-mode)?: {is_eyes_closed}")
        await asyncio.sleep(2)
        
        is_eyes_closed = await page.evaluate('document.getElementById("portfolio").classList.contains("eyes-closed-mode")')
        print(f"¿Hover activado (eyes-closed-mode)?: {is_eyes_closed}")
        
        print("Tomando captura del Hover de Ojos...")
        await page.screenshot(path="screenshot_desktop_hover_ojos.png")
        
        await browser.close()
        print("Pruebas finalizadas.")

if __name__ == "__main__":
    asyncio.run(main())
