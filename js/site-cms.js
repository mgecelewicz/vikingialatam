(function () {
    "use strict";

    const state = {
        content: null,
        videos: [],
        saving: false,
        uploadingCount: 0,
        dirtyGroups: new Set()
    };
    const token = window.CMS_LOCAL_TOKEN || "";
    const headers = {
        "Content-Type": "application/json",
        "X-Local-Token": token
    };

    const elements = {
        status: document.getElementById("cms-status"),
        services: document.getElementById("services-editor"),
        portfolio: document.getElementById("portfolio-editor"),
        identity: document.getElementById("identity-editor"),
        save: document.getElementById("save-site-content")
    };

    function escapeHtml(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;");
    }

    function showStatus(message, type, options = {}) {
        elements.status.replaceChildren();
        elements.status.className = `status visible ${type || ""}`.trim();
        const copy = document.createElement("span");
        copy.className = "status-message";
        copy.textContent = message;
        elements.status.appendChild(copy);

        if (options.previewUrl) {
            const action = document.createElement("a");
            action.className = "status-action";
            action.href = options.previewUrl;
            action.target = "_blank";
            action.rel = "noopener noreferrer";
            action.textContent = options.actionLabel || "Ver cambio en el sitio";
            elements.status.appendChild(action);
        }
    }

    function markDirty(target) {
        const card = target && target.closest ? target.closest("[data-group]") : null;
        if (!card) return;
        state.dirtyGroups.add(card.dataset.group);
        card.classList.add("is-dirty");
    }

    function showCardFeedback(card, message, type) {
        if (!card) return;
        const feedback = card.querySelector("[data-card-feedback]");
        if (!feedback) return;
        feedback.className = `card-feedback ${type || ""}`.trim();
        feedback.textContent = message;
    }

    function changeSummary(groups) {
        const labels = {
            services: "Servicios",
            portfolioCollections: "Portfolio",
            about: "Sobre mí",
            contact: "Contacto"
        };
        const names = groups.map((group) => labels[group]).filter(Boolean);
        if (!names.length) return "Contenido";
        return names.join(", ");
    }

    function previewHash(groups) {
        if (groups.includes("services")) return "#servicios";
        if (groups.includes("portfolioCollections")) return "#portfolio-trabajos";
        if (groups.includes("about")) return "#sobre-mi";
        if (groups.includes("contact")) return "#contacto";
        return "#inicio";
    }

    function ugcPosterPicker(item) {
        const videos = state.videos.filter((video) => video && video.poster);
        if (!videos.length) {
            return `<div class="ugc-picker-empty">Publica videos en el CMS UGC para poder elegir sus portadas.</div>`;
        }

        const selected = new Set(Array.isArray(item.ugcPosters) ? item.ugcPosters : []);
        return `
            <div class="ugc-picker">
                <div class="ugc-picker-heading">
                    <span>Portadas UGC de la card</span>
                    <small>
                        <span class="media-size-badge">1080 × 1920 px · 9:16</span>
                        <strong data-ugc-count>${selected.size}</strong>/3 elegidas
                    </small>
                </div>
                <div class="ugc-picker-grid">
                    ${videos.map((video) => `
                        <label class="ugc-poster-option">
                            <input
                                data-ugc-poster
                                type="checkbox"
                                value="${escapeHtml(video.poster)}"
                                ${selected.has(video.poster) ? "checked" : ""}
                            >
                            <img src="${escapeHtml(video.poster)}" alt="${escapeHtml(video.title || "Video UGC")}">
                            <span>${escapeHtml(video.title || video.filename || "Video UGC")}</span>
                        </label>
                    `).join("")}
                </div>
            </div>`;
    }

    function itemEditor(item, group, index, labels) {
        const inputId = `cover-${group}-${index}`;
        const isUgcService = group === "services" && item.id === "ugc";
        const imageSize = "Ideal 1600 × 900 px · mínimo 1280 × 720 · 16:9";
        return `
            <article class="editor-card" data-group="${group}" data-index="${index}">
                <div class="editor-card-header">
                    <div>
                        <h3>${escapeHtml(item.title || item.id)}</h3>
                        <small>${escapeHtml(item.id)}</small>
                    </div>
                    <label class="visibility">
                        <input data-field="visible" type="checkbox" ${item.visible !== false ? "checked" : ""}>
                        Visible
                    </label>
                </div>
                ${labels.kicker ? `
                    <label>${labels.kicker}
                        <input data-field="kicker" type="text" value="${escapeHtml(item.kicker)}">
                    </label>` : ""}
                <label>${labels.title}
                    <input data-field="title" type="text" value="${escapeHtml(item.title)}">
                </label>
                <label>${labels.copy}
                    ${group === "services"
                        ? `<input data-field="subtitle" type="text" value="${escapeHtml(item.subtitle)}">`
                        : `<textarea data-field="description">${escapeHtml(item.description)}</textarea>`}
                </label>
                <div class="media-control">
                    <div class="media-heading">
                        <span class="media-label">Imagen de portada</span>
                        <span class="media-size-badge">${imageSize}</span>
                    </div>
                    <div class="media-preview">
                        <img data-cover-preview src="${escapeHtml(item.cover)}" alt="Vista previa de ${escapeHtml(item.title || item.id)}">
                    </div>
                    <div class="media-actions">
                        <input data-field="cover" type="text" value="${escapeHtml(item.cover)}" aria-label="Ruta de portada">
                        <label class="upload-button" for="${inputId}">Cambiar imagen</label>
                        <input
                            id="${inputId}"
                            class="cover-file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                        >
                        <div class="card-feedback" data-card-feedback aria-live="polite"></div>
                    </div>
                </div>
                ${isUgcService ? ugcPosterPicker(item) : ""}
            </article>`;
    }

    function render() {
        const content = state.content;
        elements.services.innerHTML = content.services.map((item, index) =>
            itemEditor(item, "services", index, {
                title: "Título del servicio",
                copy: "Resumen",
                kicker: ""
            })
        ).join("");

        elements.portfolio.innerHTML = content.portfolioCollections.map((item, index) =>
            itemEditor(item, "portfolioCollections", index, {
                title: "Título de la colección",
                copy: "Descripción",
                kicker: "Identificador"
            })
        ).join("");

        elements.identity.innerHTML = `
            <article class="editor-card" data-group="about">
                <h3>Sobre mí</h3>
                <label>Título
                    <textarea data-field="heading">${escapeHtml(content.about.heading)}</textarea>
                </label>
                <label>Párrafo 1
                    <textarea data-field="paragraph-0">${escapeHtml(content.about.paragraphs[0] || "")}</textarea>
                </label>
                <label>Párrafo 2
                    <textarea data-field="paragraph-1">${escapeHtml(content.about.paragraphs[1] || "")}</textarea>
                </label>
            </article>
            <article class="editor-card" data-group="contact">
                <h3>Contacto</h3>
                <label>Título
                    <input data-field="heading" type="text" value="${escapeHtml(content.contact.heading)}">
                </label>
                <label>Descripción
                    <textarea data-field="description">${escapeHtml(content.contact.description)}</textarea>
                </label>
            </article>`;
    }

    function collect() {
        document.querySelectorAll("[data-group][data-index]").forEach((card) => {
            const group = card.dataset.group;
            const item = state.content[group][Number(card.dataset.index)];
            card.querySelectorAll("[data-field]").forEach((field) => {
                item[field.dataset.field] = field.type === "checkbox" ? field.checked : field.value.trim();
            });
            if (group === "services" && item.id === "ugc") {
                item.ugcPosters = Array.from(card.querySelectorAll("[data-ugc-poster]:checked"))
                    .slice(0, 3)
                    .map((field) => field.value);
            }
        });

        const about = document.querySelector('[data-group="about"]');
        const contact = document.querySelector('[data-group="contact"]');
        state.content.about.heading = about.querySelector('[data-field="heading"]').value.trim();
        state.content.about.paragraphs = [
            about.querySelector('[data-field="paragraph-0"]').value.trim(),
            about.querySelector('[data-field="paragraph-1"]').value.trim()
        ];
        state.content.contact.heading = contact.querySelector('[data-field="heading"]').value.trim();
        state.content.contact.description = contact.querySelector('[data-field="description"]').value.trim();
        return state.content;
    }

    async function load() {
        try {
            const [response, videosResponse] = await Promise.all([
                fetch("/api/site-content", {
                    cache: "no-store",
                    headers: { "X-Local-Token": token }
                }),
                fetch(`/assets/data/portfolio-videos.json?t=${Date.now()}`, {
                    cache: "no-store"
                }).catch(() => null)
            ]);
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || "No se pudo cargar el contenido.");
            state.content = payload.data;
            if (videosResponse && videosResponse.ok) {
                const videosPayload = await videosResponse.json();
                state.videos = Array.isArray(videosPayload)
                    ? videosPayload
                    : (Array.isArray(videosPayload.videos) ? videosPayload.videos : []);
            }
            render();
            state.dirtyGroups.clear();
            showStatus("Contenido cargado. Los cambios solo se aplican al presionar Guardar.", "success");
        } catch (error) {
            showStatus(error.message, "error");
            elements.save.disabled = true;
        }
    }

    function fileToDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
            reader.readAsDataURL(file);
        });
    }

    async function prepareImage(file) {
        const maxUploadBytes = 9 * 1024 * 1024;
        if (file.size <= maxUploadBytes) {
            return { blob: file, filename: file.name, optimized: false };
        }

        let bitmap;
        try {
            bitmap = await createImageBitmap(file);
            const maxWidth = 2400;
            const maxHeight = 1350;
            const scale = Math.min(1, maxWidth / bitmap.width, maxHeight / bitmap.height);
            const width = Math.max(1, Math.round(bitmap.width * scale));
            const height = Math.max(1, Math.round(bitmap.height * scale));
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext("2d", { alpha: true });
            if (!context) throw new Error("El navegador no pudo preparar la imagen.");
            context.drawImage(bitmap, 0, 0, width, height);
            const blob = await new Promise((resolve) => {
                canvas.toBlob(resolve, "image/webp", 0.88);
            });
            if (!blob || blob.size > maxUploadBytes) {
                throw new Error("No se pudo reducir la imagen por debajo de 9 MB.");
            }
            const baseName = file.name.replace(/\.[^.]+$/, "") || "imagen";
            return {
                blob,
                filename: `${baseName}.webp`,
                optimized: true
            };
        } finally {
            if (bitmap) bitmap.close();
        }
    }

    async function uploadCover(input) {
        const file = input.files && input.files[0];
        if (!file || input.dataset.uploading === "true") return;

        const card = input.closest(".editor-card");
        const pathField = card.querySelector('[data-field="cover"]');
        const preview = card.querySelector("[data-cover-preview]");
        input.dataset.uploading = "true";
        state.uploadingCount += 1;
        input.disabled = true;
        elements.save.disabled = true;
        showCardFeedback(card, "Preparando imagen...", "");
        showStatus(`Preparando ${file.name}...`, "");

        try {
            const prepared = await prepareImage(file);
            showCardFeedback(card, "Subiendo imagen...", "");
            const response = await fetch("/api/site-media/upload", {
                method: "POST",
                headers,
                body: JSON.stringify({
                    filename: prepared.filename,
                    dataUrl: await fileToDataUrl(prepared.blob)
                })
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || "No se pudo subir la imagen.");
            pathField.value = payload.path;
            preview.src = `${payload.path}?t=${Date.now()}`;
            markDirty(pathField);
            const optimizationNote = prepared.optimized ? " Se optimizó automáticamente para web." : "";
            showCardFeedback(card, `Imagen lista.${optimizationNote} Falta guardar cambios.`, "success");
            showStatus("Imagen cargada en el CMS. Presiona Guardar cambios para aplicarla al sitio.", "success");
        } catch (error) {
            showCardFeedback(card, error.message, "error");
            showStatus(error.message, "error");
        } finally {
            delete input.dataset.uploading;
            state.uploadingCount = Math.max(0, state.uploadingCount - 1);
            input.disabled = false;
            input.value = "";
            elements.save.disabled = state.saving || state.uploadingCount > 0;
        }
    }

    async function save() {
        if (!state.content || state.saving) return;
        if (state.uploadingCount > 0) {
            showStatus("Espera a que termine de cargarse la imagen antes de guardar.", "error");
            return;
        }
        if (!state.dirtyGroups.size) {
            showStatus("No hay cambios pendientes para aplicar.", "success");
            return;
        }
        const changedGroups = Array.from(state.dirtyGroups);
        state.saving = true;
        elements.save.disabled = true;
        elements.save.textContent = "Guardando...";
        try {
            const response = await fetch("/api/site-content/update", {
                method: "POST",
                headers,
                body: JSON.stringify({ content: collect() })
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || "No se pudieron guardar los cambios.");

            const verificationResponse = await fetch(`/api/site-content?t=${Date.now()}`, {
                cache: "no-store",
                headers: { "X-Local-Token": token }
            });
            const verificationPayload = await verificationResponse.json();
            if (!verificationResponse.ok) {
                throw new Error(verificationPayload.message || "El cambio se guardó, pero no pudo verificarse.");
            }
            if (verificationPayload.data.updatedAt !== payload.data.updatedAt) {
                throw new Error("El servidor no pudo confirmar la última versión guardada.");
            }

            state.content = verificationPayload.data;
            render();
            state.dirtyGroups.clear();
            const time = new Date().toLocaleTimeString("es-AR", {
                hour: "2-digit",
                minute: "2-digit"
            });
            showStatus(
                `Cambio aplicado y verificado en ${changeSummary(changedGroups)} a las ${time}`,
                "success",
                {
                    previewUrl: `/index.html?cmsPreview=${Date.now()}${previewHash(changedGroups)}`,
                    actionLabel: "Ver cambio en el sitio"
                }
            );
            elements.save.textContent = "Cambios aplicados ✓";
        } catch (error) {
            showStatus(error.message, "error");
        } finally {
            state.saving = false;
            elements.save.disabled = false;
            window.setTimeout(() => {
                elements.save.textContent = "Guardar cambios";
            }, 1600);
        }
    }

    document.querySelectorAll(".section-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".section-tab").forEach((item) => {
                item.setAttribute("aria-selected", String(item === tab));
            });
            document.querySelectorAll(".panel").forEach((panel) => {
                panel.hidden = panel.id !== `panel-${tab.dataset.panel}`;
            });
        });
    });

    document.querySelectorAll(".workspace-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".workspace-tab").forEach((item) => {
                item.setAttribute("aria-selected", String(item === tab));
            });
            document.querySelectorAll(".workspace").forEach((workspace) => {
                workspace.hidden = workspace.id !== `workspace-${tab.dataset.workspace}`;
            });

            if (tab.dataset.workspace === "videos") {
                const frame = document.getElementById("ugc-cms-frame");
                if (frame && !frame.src) frame.src = frame.dataset.src;
            }
            history.replaceState(null, "", tab.dataset.workspace === "videos" ? "#videos" : "#site");
        });
    });

    document.addEventListener("change", (event) => {
        if (event.target.matches(".cover-file")) {
            uploadCover(event.target);
            return;
        }

        if (event.target.matches("[data-ugc-poster]")) {
            const picker = event.target.closest(".ugc-picker");
            const selected = picker.querySelectorAll("[data-ugc-poster]:checked");
            if (selected.length > 3) {
                event.target.checked = false;
                showStatus("Puedes elegir hasta tres portadas UGC.", "error");
            }
            picker.querySelector("[data-ugc-count]").textContent =
                picker.querySelectorAll("[data-ugc-poster]:checked").length;
            markDirty(event.target);
        }
    });

    document.addEventListener("input", (event) => {
        if (!event.target.matches("[data-field]")) return;
        markDirty(event.target);
        if (event.target.matches('[data-field="cover"]')) {
            const preview = event.target.closest(".editor-card").querySelector("[data-cover-preview]");
            if (preview) preview.src = event.target.value.trim();
        }
    });

    elements.save.addEventListener("click", save);
    if (window.location.hash === "#videos") {
        const videosTab = document.querySelector('.workspace-tab[data-workspace="videos"]');
        if (videosTab) videosTab.click();
    }
    load();
})();
