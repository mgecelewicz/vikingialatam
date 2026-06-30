import asyncio
from playwright.async_api import async_playwright

async def main():
    print("Iniciando prueba de red móvil con Playwright Python...")
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        
        # Emulate Mobile
        context = await browser.new_context(
            viewport={"width": 393, "height": 852},
            is_mobile=True,
            has_touch=True,
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1"
        )
        
        page = await context.new_page()
        
        video_requests = []
        
        def handle_request(request):
            if request.url.endswith(".mp4"):
                video_requests.append(request.url)
                
        page.on("request", handle_request)
        
        print("Navegando a la página (Mobile)...")
        await page.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        
        print("Esperando e interactuando...")
        await asyncio.sleep(2)
        await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        await asyncio.sleep(2)
        
        print("\nResultados de peticiones de red (.mp4):")
        if not video_requests:
            print("✅ EXCELENTE: No se cargaron videos MP4 en la versión móvil.")
        else:
            print("❌ ADVERTENCIA: Se detectaron las siguientes peticiones MP4:")
            for r in video_requests:
                print(f" - {r}")
                
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
