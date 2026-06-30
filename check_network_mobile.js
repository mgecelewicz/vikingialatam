const { chromium, devices } = require('playwright');

(async () => {
    console.log('Iniciando prueba de red móvil...');
    const browser = await chromium.launch();
    const context = await browser.newContext(
        devices['iPhone 12'] // Emulate mobile
    );
    const page = await context.newPage();

    let videoRequests = [];

    page.on('request', request => {
        const url = request.url();
        if (url.endsWith('.mp4')) {
            videoRequests.push(url);
        }
    });

    try {
        console.log('Navegando a la página (servidor local asumido)...');
        // Necesitamos servir la carpeta localmente para Playwright
        // Para simplificar, usaremos un servidor http simple o abriremos el archivo con file://
        await page.goto('file:///' + __dirname.replace(/\\/g, '/') + '/index.html', { waitUntil: 'networkidle' });
        
        // Simular un scroll para desencadenar cualquier lazy loading
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });
        
        // Esperar un poco
        await page.waitForTimeout(2000);
        
        console.log('Resultados de peticiones de red (.mp4):');
        if (videoRequests.length === 0) {
            console.log('✅ EXCELENTE: No se cargaron videos MP4 en la versión móvil.');
        } else {
            console.log('❌ ADVERTENCIA: Se detectaron las siguientes peticiones MP4:');
            videoRequests.forEach(r => console.log(' - ' + r));
        }

    } catch (e) {
        console.error('Error durante la prueba:', e);
    } finally {
        await browser.close();
    }
})();
