import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 1920, 'height': 1080})
        # Use commit to prevent hanging on slow videos at all
        await page.goto('http://localhost:8000', wait_until='commit')
        await page.wait_for_timeout(3000)
        
        # Ocultar pantallas de carga para ver el sitio
        await page.evaluate("if(document.getElementById('viking-lock-screen')) document.getElementById('viking-lock-screen').style.display = 'none'")
        await page.evaluate("if(document.getElementById('loader')) document.getElementById('loader').style.display = 'none'")
        
        # Scroll para ver un poco del contenido con el fondo
        await page.evaluate("window.scrollTo(0, 1000)")
        await page.wait_for_timeout(1000)
        
        # Tomar captura completa
        await page.screenshot(path='C:/Users/mgece/.gemini/antigravity/brain/cba4adef-c623-4670-b26a-9a47fc5d1331/screenshots/quantum_field_procedural_context.png', full_page=False)
        
        await browser.close()

if __name__ == '__main__':
    asyncio.run(main())
