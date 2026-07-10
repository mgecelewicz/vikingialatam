/**
 * Quantum Field WebGL & Web Audio Background
 * A purely generative, living mathematical system.
 * Zero static textures. Visuals and Audio synchronized.
 */

(function() {
    if (window._quantumFieldInitialized) return;
    window._quantumFieldInitialized = true;

    // Create Canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'quantum-field-canvas';
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        zIndex: '-1',
        pointerEvents: 'none'
    });
    document.body.appendChild(canvas);

    // Initialize Three.js Renderer
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    // Uniforms (No textures, purely math-driven)
    const uniforms = {
        u_time: { value: 0.0 },
        u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) }
    };

    const vertexShader = `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        precision highp float;
        
        uniform float u_time;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;

        #define PI 3.14159265359

        // 2D Random
        float random (in vec2 st) {
            return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
        }

        // Lens Flare / Node Singularity
        float flare(vec2 p, vec2 pos, float rot, float size, float intensity) {
            vec2 dp = p - pos;
            float s = sin(rot); float c = cos(rot);
            dp = vec2(dp.x * c - dp.y * s, dp.x * s + dp.y * c);
            float dist = length(dp);
            float star = max(0.0, (size * 0.0001) / (abs(dp.x * dp.y) + 0.00001));
            float core = (size * 0.002) / (dist * dist + 0.001);
            return (core + star) * intensity;
        }

        // Recursive Sine-Warped Cosmic Threads (The Neural Web)
        float cosmicThreads(vec2 p, float t) {
            float threads = 0.0;
            vec2 q = p * 1.5; // Scale
            for(float i = 1.0; i <= 5.0; i++) {
                // Smooth recursive domain warping
                float a = q.x * 1.5 * i + t * 0.1;
                float b = q.y * 1.5 * i - t * 0.15;
                q.x += sin(b) * 0.4;
                q.y += cos(a) * 0.4;
                
                // Draw extremely fine, sweeping lines based on warped space
                float lineX = 0.0005 / (abs(q.x) + 0.001);
                float lineY = 0.0005 / (abs(q.y) + 0.001);
                
                // Fade out higher iterations to keep it subtle
                threads += (lineX + lineY) * (1.0 - i * 0.15);
            }
            return threads;
        }

        // A subtle, tight mathematical spiral (like the one in the reference image)
        float subtleSpiral(vec2 p, vec2 center, float t) {
            vec2 dp = p - center;
            float r = length(dp);
            float a = atan(dp.y, dp.x);
            float spiral = sin(r * 150.0 - a * 2.0 - t * 2.0);
            float line = smoothstep(0.9, 1.0, spiral);
            return line * exp(-r * 8.0); // Fades quickly
        }

        void main() {
            // Normalized coordinates centered at 0
            vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.y, u_resolution.x);
            
            // Time and breath variables
            float t9 = u_time * 0.04;
            float breath = 0.5 + 0.5 * sin(t9 * 9.0);
            
            // Mouse Interaction (gravity pull)
            vec2 mouseUV = (u_mouse - 0.5) * (u_resolution.xy / min(u_resolution.y, u_resolution.x));
            float distToMouse = length(uv - mouseUV);
            // The mouse pulls the fabric of space slightly
            vec2 p = uv + normalize(uv - mouseUV + 0.0001) * exp(-distToMouse * 3.0) * 0.02 * sin(u_time * 0.5);

            // 1. The Cosmic Threads (Hilos Cósmicos)
            // Exactly replicating the smooth, sweeping, intersecting fine lines
            float threadsRaw = cosmicThreads(p, t9 * 3.0);
            float web = pow(threadsRaw, 1.2) * 2.0;

            // 2. Specific Nodes / Flares from the image
            float nodes = 0.0;
            // Top left flare
            nodes += flare(p, vec2(-0.4, 0.3) + vec2(sin(t9*2.0)*0.05), 0.2, 1.2, 1.0);
            // Bottom left flare
            nodes += flare(p, vec2(-0.5, -0.2) + vec2(cos(t9*1.5)*0.05), -0.1, 0.8, 0.8);
            // Middle right node (the center of the spiral)
            vec2 spiralCenter = vec2(0.35, 0.05) + vec2(sin(t9*1.2)*0.05);
            nodes += flare(p, spiralCenter, 0.5, 1.5, 1.0);
            // Far right flare
            nodes += flare(p, vec2(0.7, 0.2) + vec2(cos(t9)*0.05), -0.3, 1.0, 0.9);

            // 3. The Subtle Spiral (matching the specific reference feature)
            float spiral = subtleSpiral(p, spiralCenter, t9 * 5.0);

            // 4. Subtle background particle dust (stardust)
            float dust = pow(random(p + t9), 20.0) * 2.0;
            
            // 5. Coloring & Composition
            // Beautiful Champagne / Warm Gold Palette matching reference
            vec3 colorGold = vec3(1.0, 0.82, 0.6);
            vec3 colorCopper = vec3(0.8, 0.45, 0.25);
            
            vec3 color = vec3(0.0);
            
            // Add Cosmic Threads
            color += mix(colorCopper, colorGold, min(web, 1.0)) * web * 0.8;
            
            // Add Nodes (star flares)
            color += vec3(1.0, 0.95, 0.85) * nodes * (0.8 + 0.2 * breath);
            
            // Add Spiral
            color += colorGold * spiral * 0.15;
            
            // Add Dust
            color += colorGold * dust * 0.1;
            
            // Deep velvety dark background (nearly black but warm)
            vec3 bg = mix(vec3(0.015, 0.012, 0.008), vec3(0.0), length(uv) * 1.5);
            color += bg;
            
            // Post-processing Vignette (soft optical degradation at edges)
            color *= smoothstep(1.5, 0.2, length(uv));
            
            gl_FragColor = vec4(color, 1.0);
        }
    `;

    const material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: uniforms,
        depthWrite: false,
        depthTest: false
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // --- Web Audio API System (Ethereal Pineal Pad) ---
    let audioCtx, masterGain, filter, compressor, oscs = [];
    let audioInitialized = false;
    let audioStartTime = 0;

    function initAudio() {
        if (audioInitialized) return;
        audioInitialized = true;
        
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        audioCtx = new AudioContext();
        audioStartTime = audioCtx.currentTime;
        
        // Master Compressor to "glue" the music and the frequencies, preventing ANY distortion
        compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -12; // Start compressing early
        compressor.knee.value = 30; // Soft knee for transparent compression
        compressor.ratio.value = 12; // Heavy limiting on peaks
        compressor.attack.value = 0.003; // Fast attack to catch transients
        compressor.release.value = 0.25; // Smooth release
        
        compressor.connect(audioCtx.destination);
        
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.0;
        masterGain.connect(compressor);
        
        // Very gentle lowpass to remove harshness, keeping the angelic warmth distant and subtle
        filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 250; // Dropped to 250Hz so it's purely a subliminal vibration, not a tone
        filter.Q.value = 0.5;
        
        // Harmonic Musical Pad (Solfeggio C Major 7th tuning)
        // Volumes significantly lowered to make them completely subliminal
        const frequencies = [
            { freq: 264, type: 'sine', detune: 0, gain: 0.04 },   // Root (warm body)
            { freq: 396, type: 'sine', detune: -1, gain: 0.03 },  // Solfeggio 396Hz (Liberation)
            { freq: 528, type: 'sine', detune: 0, gain: 0.03 },   // Core Love frequency (Pure Sine)
            { freq: 528, type: 'sine', detune: 2, gain: 0.03 },   // Core Love frequency (Chorusing)
            { freq: 660, type: 'sine', detune: -2, gain: 0.02 },  // Major 3rd (Musical warmth/Love)
            { freq: 792, type: 'sine', detune: 1, gain: 0.02 },   // Perfect 5th
            { freq: 963, type: 'sine', detune: 0, gain: 0.01 }    // Divine frequency
        ];
        
        frequencies.forEach(f => {
            const osc = audioCtx.createOscillator();
            osc.type = f.type;
            osc.frequency.value = f.freq;
            osc.detune.value = f.detune;
            
            const g = audioCtx.createGain();
            g.gain.value = f.gain;
            
            osc.connect(g);
            g.connect(filter);
            osc.start();
            oscs.push(osc);
        });
        
        filter.connect(masterGain);

        // --- Ambient Track Integration ---
        // Load the external music track
        const bgMusic = new Audio('assets/ambient-track.mp3');
        bgMusic.crossOrigin = "anonymous";
        bgMusic.loop = true;
        bgMusic.volume = 0.7; // Can be louder now because compressor handles the mix
        
        // Route the MP3 through the Web Audio API Compressor to glue it with the frequencies
        try {
            const source = audioCtx.createMediaElementSource(bgMusic);
            source.connect(compressor);
        } catch(e) {
            console.warn("Could not route audio element to AudioContext:", e);
        }
        
        bgMusic.play().catch(e => {
            // File might not exist yet, which is fine.
        });
        
        // Store globally to handle tab visibility pausing
        window._vikingBgMusic = bgMusic;
    }

    // Must start on interaction to comply with browser autoplay policies
    const handleInteraction = () => {
        if (!audioInitialized) {
            initAudio();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    };
    
    // Listen for the first click/touch anywhere (or specifically the Enter button) to unlock audio
    window.addEventListener('click', handleInteraction, { once: true });
    window.addEventListener('touchstart', handleInteraction, { once: true });

    // --- Tracking ---
    let targetMouse = new THREE.Vector2(0.5, 0.5);
    let currentMouse = new THREE.Vector2(0.5, 0.5);

    function onMouseMove(event) {
        let clientX, clientY;
        if (event.touches && event.touches.length > 0) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            clientX = event.clientX;
            clientY = event.clientY;
        }
        targetMouse.x = clientX / window.innerWidth;
        targetMouse.y = 1.0 - (clientY / window.innerHeight);
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onMouseMove, { passive: true });

    // --- Resize Handling ---
    function onWindowResize() {
        renderer.setSize(window.innerWidth, window.innerHeight);
        uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onWindowResize, { passive: true });
    onWindowResize();

    // --- Animation Loop ---
    let animationFrameId;
    let isHidden = false;
    const clock = new THREE.Clock();

    function render() {
        if (!isHidden) {
            const time = clock.getElapsedTime();
            currentMouse.lerp(targetMouse, 0.05);
            
            uniforms.u_mouse.value.copy(currentMouse);
            uniforms.u_time.value = time;
            
            // --- Audio Modulation (Synchronized with Visuals & Numerology) ---
            if (audioInitialized && audioCtx && audioCtx.state === 'running') {
                const t9 = time * 0.09;
                
                // The sacred sequence: 9 9 9 8 11 8
                const sequence = [9.0, 9.0, 9.0, 8.0, 11.0, 8.0];
                // Cycle through the sequence every few seconds
                const seqIndex = Math.floor(time * 0.5) % 6;
                const activeResonance = sequence[seqIndex];
                
                // The breathing of the sound follows the mathematical sequence
                const breath = 0.5 + 0.5 * Math.sin(t9 * activeResonance);
                
                // Slow fade-in over 45 seconds for a permeable, gentle entry
                const elapsed = audioCtx.currentTime - audioStartTime;
                const fadeIn = Math.min(elapsed / 45.0, 1.0);
                
                // Loving, delicate volume swells, scaled by the very slow fade-in
                // Lowered significantly to operate at a purely subliminal/subconscious level
                const targetVol = (0.01 + breath * 0.015) * fadeIn;
                masterGain.gain.setTargetAtTime(targetVol, audioCtx.currentTime, 1.0);
                
                // Filter sweeps gently based on the sequence
                const cutoff = 300 + breath * 400;
                filter.frequency.setTargetAtTime(cutoff, audioCtx.currentTime, 1.0);
                
                // Ethereal chorusing undulates with the same sequence rhythm
                if (oscs.length >= 5) {
                    oscs[0].detune.setTargetAtTime(-1.5 + Math.sin(t9 * activeResonance) * 0.5, audioCtx.currentTime, 1.0);
                    oscs[1].detune.setTargetAtTime(1.5 + Math.cos(t9 * activeResonance) * 0.5, audioCtx.currentTime, 1.0);
                }
            }

            renderer.render(scene, camera);
        }
        animationFrameId = requestAnimationFrame(render);
    }
    
    document.addEventListener('visibilitychange', () => {
        isHidden = document.hidden;
        if (isHidden) {
            clock.stop();
            // Mute audio when tab is hidden
            if (audioInitialized && audioCtx && masterGain) {
                masterGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.1);
            }
            if (window._vikingBgMusic) window._vikingBgMusic.pause();
        } else {
            clock.start();
            // Restore audio volume on return
            if (audioInitialized && audioCtx && audioCtx.state === 'suspended') {
                 audioCtx.resume();
            }
            if (window._vikingBgMusic) window._vikingBgMusic.play().catch(e => {});
        }
    });

    render();

    // --- Cleanup ---
    window._quantumFieldDispose = function() {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('touchmove', onMouseMove);
        window.removeEventListener('resize', onWindowResize);
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
        
        if (audioCtx) {
            audioCtx.close();
            audioCtx = null;
        }

        scene.remove(mesh);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        window._quantumFieldInitialized = false;
    };
})();
