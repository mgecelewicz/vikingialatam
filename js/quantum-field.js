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
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_mouseVelocity: { value: new THREE.Vector2(0.0, 0.0) },
        u_mouseEnergy: { value: 0.0 }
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
        uniform vec2 u_mouseVelocity;
        uniform float u_mouseEnergy;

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
            
            // Mouse interaction: directional wake instead of a radial bubble.
            vec2 mouseUV = (u_mouse - 0.5) * (u_resolution.xy / min(u_resolution.y, u_resolution.x));
            vec2 mouseDelta = uv - mouseUV;
            float distToMouse = length(mouseDelta);
            float mouseInfluence = exp(-distToMouse * distToMouse * 5.0);
            vec2 flowDirection = normalize(u_mouseVelocity + vec2(0.00001));
            vec2 flowNormal = vec2(-flowDirection.y, flowDirection.x);
            float wakeAlong = dot(mouseDelta, -flowDirection);
            float wakeAcross = abs(dot(mouseDelta, flowNormal));
            float wake = smoothstep(-0.04, 0.10, wakeAlong)
                * exp(-max(wakeAlong, 0.0) * 2.4)
                * exp(-wakeAcross * 13.0)
                * u_mouseEnergy;

            vec2 p = uv - u_mouseVelocity * mouseInfluence * (0.08 + 0.06 * u_mouseEnergy);
            p += flowNormal
                * sin(wakeAlong * 18.0 - u_time * 2.2)
                * mouseInfluence
                * 0.012
                * u_mouseEnergy;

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
            // Rich Cyan & Gold Palette (Recuperado levemente en Secciones Estáticas)
            vec3 colorGold = vec3(1.0, 0.82, 0.5);
            vec3 colorCyan = vec3(0.0, 0.82, 0.95);
            vec3 colorCopper = vec3(0.8, 0.45, 0.25);
            
            vec3 color = vec3(0.0);
            
            // Add Cosmic Threads with rich Cyan & Gold blend
            vec3 threadColor = mix(colorGold, colorCyan, 0.45 + 0.4 * sin(p.x * 2.5 + t9 * 1.8));
            color += mix(colorCopper, threadColor, min(web, 1.0)) * web * 1.35;
            
            // Add Nodes (star flares) with balanced cyan/gold glow
            vec3 nodeColor = mix(vec3(0.95, 0.85, 0.5), vec3(0.0, 0.85, 1.0), 0.4);
            color += nodeColor * nodes * (0.9 + 0.3 * breath);
            
            // Add Spiral
            color += mix(colorGold, colorCyan, 0.5) * spiral * 0.35;
            
            // Add Dust
            color += mix(colorGold, colorCyan, 0.5) * dust * 0.18;

            // Directional cursor wake: a brief current that follows the gesture.
            color += mix(colorCyan, colorGold, 0.28) * wake * 0.24;
            
            // Deep velvety dark background with subtle cyan/gold depth
            vec3 bg = mix(vec3(0.015, 0.022, 0.032), vec3(0.0), length(uv) * 1.4);
            color += bg;
            
            // Prevent white flare blowout while keeping vibrant colors
            color = min(color, vec3(0.92));
            
            // Post-processing Vignette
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
    let audioCtx, masterGain, filter, compressor, globalGain, oscs = [];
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
        
        globalGain = audioCtx.createGain();
        globalGain.gain.value = 1.0;
        globalGain.connect(audioCtx.destination);
        
        compressor.connect(globalGain);
        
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
        bgMusic.volume = 0.6; // Reduced slightly to avoid clipping

        
        // Route the MP3 through the Web Audio API Compressor to glue it with the frequencies
        try {
            const source = audioCtx.createMediaElementSource(bgMusic);
            source.connect(compressor);
        } catch(e) {
            console.warn("Could not route audio element to AudioContext:", e);
        }
        
        // Store globally to handle tab visibility pausing
        window._vikingBgMusic = bgMusic;
    }

    window.VikingAudioController = {
        isPlaying: function() {
            return window._vikingBgMusic && !window._vikingBgMusic.paused;
        },
        enable: function() {
            if (!audioInitialized) initAudio();
            
            // Only resume if video is not actively playing
            if (!window._vikingVideoAudioActive) {
                if (audioCtx && audioCtx.state === "suspended") {
                    audioCtx.resume();
                }
                if (globalGain) {
                    globalGain.gain.setTargetAtTime(1.0, audioCtx.currentTime, 0.5);
                }
                if (window._vikingBgMusic) {
                    window._vikingBgMusic.play().then(() => {
                        sessionStorage.setItem("viking_music_enabled", "true");
                        this.updateIcon();
                    }).catch(e => {
                        console.log("Autoplay prevented", e);
                        sessionStorage.setItem("viking_music_enabled", "false");
                        this.updateIcon();
                    });
                } else {
                    sessionStorage.setItem("viking_music_enabled", "true");
                    this.updateIcon();
                }
            } else {
                // Video is playing, just save intent
                window._vikingBgMusicWasPlaying = true;
                sessionStorage.setItem("viking_music_enabled", "true");
                this.updateIcon();
            }
        },
        disable: function() {
            window._vikingBgMusicWasPlaying = false;
            if (globalGain && audioCtx) {
                globalGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
                setTimeout(() => {
                    if (window._vikingBgMusic) window._vikingBgMusic.pause();
                    if (audioCtx && audioCtx.state === "running") {
                        audioCtx.suspend();
                    }
                }, 300);
            } else {
                if (window._vikingBgMusic) window._vikingBgMusic.pause();
                if (audioCtx && audioCtx.state === "running") audioCtx.suspend();
            }
            sessionStorage.setItem("viking_music_enabled", "false");
            this.updateIcon();
        },
        pauseTemporarily: function() {
            if (globalGain && audioCtx) {
                // Dip volume gently instead of hard pause
                globalGain.gain.setTargetAtTime(0.05, audioCtx.currentTime, 0.3);
            } else if (window._vikingBgMusic) {
                window._vikingBgMusic.volume = 0.05;
            }
        },
        resumeTemporarily: function() {
            if (sessionStorage.getItem("viking_music_enabled") === "true") {
                if (globalGain && audioCtx) {
                    globalGain.gain.setTargetAtTime(1.0, audioCtx.currentTime, 0.5);
                } else if (window._vikingBgMusic) {
                    window._vikingBgMusic.volume = 0.6;
                }
            }
        },
        toggle: function() {
            if (sessionStorage.getItem("viking_music_enabled") === "true") {
                this.disable();
            } else {
                this.enable();
            }
        },
        updateIcon: function() {
            const btn = document.getElementById("audio-toggle-btn");
            if (!btn) return;
            if (sessionStorage.getItem("viking_music_enabled") === "true") {
                btn.innerHTML = `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>`;
                btn.classList.add("text-viking-gold");
                btn.classList.remove("text-viking-champagne", "opacity-50");
            } else {
                btn.innerHTML = `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/><path stroke-linecap="round" stroke-linejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"/></svg>`;
                btn.classList.add("text-viking-champagne", "opacity-50");
                btn.classList.remove("text-viking-gold");
            }
        }
    };

    // Must start on interaction to comply with browser autoplay policies
    const handleInteraction = (e) => {
        if (e && e.target && e.target.closest("#audio-toggle-btn")) {
            return;
        }
        if (sessionStorage.getItem("viking_music_enabled") === "false") {
            return;
        }
        window.VikingAudioController.enable();
    };

    window.addEventListener("click", handleInteraction, { once: true });
    window.addEventListener("touchstart", handleInteraction, { once: true });

    document.addEventListener("DOMContentLoaded", () => {
        const btn = document.getElementById("audio-toggle-btn");
        if (btn) {
            // Remove any inline onclick if it exists (for safety)
            btn.removeAttribute("onclick");
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (window.VikingAudioController) {
                    window.VikingAudioController.toggle();
                }
            });
        }
        // Update icon based on initial state
        if (window.VikingAudioController) window.VikingAudioController.updateIcon();
    });

    // --- Tracking ---
    let targetMouse = new THREE.Vector2(0.5, 0.5);
    let currentMouse = new THREE.Vector2(0.5, 0.5);
    let lastPointer = new THREE.Vector2(0.5, 0.5);
    let targetVelocity = new THREE.Vector2(0.0, 0.0);
    let currentVelocity = new THREE.Vector2(0.0, 0.0);
    let pointerDelta = new THREE.Vector2(0.0, 0.0);
    let targetMouseEnergy = 0;
    let currentMouseEnergy = 0;

    function onMouseMove(event) {
        let clientX, clientY;
        if (event.touches && event.touches.length > 0) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            clientX = event.clientX;
            clientY = event.clientY;
        }
        const nextX = clientX / window.innerWidth;
        const nextY = 1.0 - (clientY / window.innerHeight);
        pointerDelta.set(nextX - lastPointer.x, nextY - lastPointer.y);
        const gestureSpeed = Math.min(pointerDelta.length() * 14.0, 1.0);

        if (gestureSpeed > 0.001) {
            targetVelocity.lerp(pointerDelta.multiplyScalar(10.0), 0.55);
            if (targetVelocity.length() > 0.7) targetVelocity.setLength(0.7);
            targetMouseEnergy = Math.min(1.0, targetMouseEnergy + gestureSpeed * 0.8);
        }

        lastPointer.set(nextX, nextY);
        targetMouse.set(nextX, nextY);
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
            currentVelocity.lerp(targetVelocity, 0.16);
            targetVelocity.multiplyScalar(0.88);
            currentMouseEnergy += (targetMouseEnergy - currentMouseEnergy) * 0.18;
            targetMouseEnergy *= 0.90;
            
            uniforms.u_mouse.value.copy(currentMouse);
            uniforms.u_mouseVelocity.value.copy(currentVelocity);
            uniforms.u_mouseEnergy.value = currentMouseEnergy;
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
    
    document.addEventListener("visibilitychange", () => {
        isHidden = document.hidden;
        if (isHidden) {
            clock.stop();
            if (audioInitialized && audioCtx && typeof masterGain !== 'undefined' && masterGain) {
                masterGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.1);
            }
            if (window._vikingBgMusic) window._vikingBgMusic.pause();
        } else {
            clock.start();
            if (sessionStorage.getItem("viking_music_enabled") === "true") {
                if (audioInitialized && audioCtx && audioCtx.state === "suspended") {
                     audioCtx.resume();
                }
                if (audioInitialized && audioCtx && typeof masterGain !== 'undefined' && masterGain) {
                    masterGain.gain.setTargetAtTime(1.0, audioCtx.currentTime, 0.1);
                }
                if (window._vikingBgMusic) {
                    if (window._vikingVideoAudioActive) {
                        window._vikingBgMusicWasPlaying = true;
                    } else {
                        window._vikingBgMusic.play().catch(e => {});
                    }
                }
            }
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

