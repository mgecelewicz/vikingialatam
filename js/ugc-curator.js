// Preload Session State & Native COM Selector Integration
let currentPreloadSessionId = null;
let preloadItemsMap = new Map();
let preloadPollInterval = null;
let hidePreloadDuplicates = false;

function getApiHeaders() {
    return {
        'Content-Type': 'application/json',
        'X-Local-Token': window.CMS_LOCAL_TOKEN || ''
    };
}

function openChoiceModal() {
    const modal = document.getElementById('choice-modal');
    if (modal) modal.classList.remove('hidden');
}

function closeChoiceModal() {
    const modal = document.getElementById('choice-modal');
    if (modal) modal.classList.add('hidden');
}

async function triggerNativeSelect(mode) {
    closeChoiceModal();

    // ── Deshabilitar botones para evitar dobles aperturas ──────────────
    const addBtn = document.getElementById('add-content-btn');
    const addMoreBtn = document.querySelector('[onclick="openChoiceModal()"]');
    const disabledBtns = [addBtn, addMoreBtn].filter(Boolean);
    disabledBtns.forEach(b => { b.disabled = true; b.style.opacity = '0.5'; b.style.pointerEvents = 'none'; });

    if (typeof showStatus === 'function') {
        showStatus('⏳ Esperando selección en el Explorador de Windows...', 'info');
    }

    try {
        const resp = await fetch('/api/native_select', {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify({ mode, sessionId: currentPreloadSessionId })
        });
        const data = await resp.json();

        if (data.status === 'cancelled') {
            if (typeof showStatus === 'function') showStatus(data.message || 'Selección cancelada', 'info');
            return;
        }

        if (data.status !== 'success') {
            if (typeof showStatus === 'function') showStatus('Error: ' + (data.message || 'No se pudo abrir el selector'), 'error');
            return;
        }

        currentPreloadSessionId = data.sessionId;
        const modal = document.getElementById('preload-modal');
        if (modal) modal.classList.remove('hidden');

        startPollingPreload();

    } catch (err) {
        if (typeof showStatus === 'function') showStatus('Error al conectar con el backend: ' + err.message, 'error');
    } finally {
        // ── Rehabilitar botones siempre al terminar ────────────────────
        disabledBtns.forEach(b => { b.disabled = false; b.style.opacity = ''; b.style.pointerEvents = ''; });
    }
}

function startPollingPreload() {
    if (preloadPollInterval) clearInterval(preloadPollInterval);
    pollPreloadStatus();
    preloadPollInterval = setInterval(pollPreloadStatus, 800);
}

async function pollPreloadStatus() {
    if (!currentPreloadSessionId) return;
    try {
        const resp = await fetch(`/api/preload_status?sessionId=${currentPreloadSessionId}`, {
            headers: getApiHeaders()
        });
        if (!resp.ok) {
            if (resp.status === 404 || resp.status === 444) {
                stopPollingPreload();
            }
            return;
        }
        const data = await resp.json();
        
        const badge = document.getElementById('preload-status-badge');
        const headerInfo = document.getElementById('preload-header-info');
        
        if (badge) {
            if (data.status === 'scanning') {
                badge.textContent = `Escaneando (${data.processedCount} de ${data.totalFound})...`;
                badge.className = "px-2.5 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs rounded-full animate-pulse font-mono";
            } else if (data.status === 'completed') {
                badge.textContent = `Escaneo finalizado (${data.items.length} videos)`;
                badge.className = "px-2.5 py-0.5 bg-green-950 text-green-300 border border-green-800 text-xs rounded-full font-mono";
                stopPollingPreload();
            } else if (data.status === 'error') {
                badge.textContent = 'Error de precarga';
                badge.className = "px-2.5 py-0.5 bg-red-950 text-red-300 border border-red-800 text-xs rounded-full font-mono";
                stopPollingPreload();
            }
        }

        if (headerInfo) {
            headerInfo.textContent = data.status === 'error'
                ? `No se pudo completar la precarga: ${data.error || 'error desconocido'}`
                : `Analizados ${data.processedCount} de ${data.totalFound} videos encontrados.`;
        }

        if (data.items && Array.isArray(data.items)) {
            data.items.forEach(item => {
                if (!preloadItemsMap.has(item.itemId)) {
                    preloadItemsMap.set(item.itemId, item);
                } else {
                    const existing = preloadItemsMap.get(item.itemId);
                    existing.status = item.status;
                    existing.dupInfo = item.dupInfo;
                }
            });
        }

        renderPreloadTable();

    } catch (err) {
        console.error('Error polling preload status:', err);
    }
}

function stopPollingPreload() {
    if (preloadPollInterval) {
        clearInterval(preloadPollInterval);
        preloadPollInterval = null;
    }
}

function renderPreloadTable() {
    const tbody = document.getElementById('preload-items-tbody');
    if (!tbody) return;

    let html = '';
    preloadItemsMap.forEach(item => {
        const isDup = item.status === 'Duplicado confirmado' || item.status === 'Posible duplicado';
        if (hidePreloadDuplicates && isDup) return;

        let badgeClass = "bg-green-900/60 text-green-300 border-green-700";
        if (item.status === "Posible duplicado") badgeClass = "bg-yellow-900/60 text-yellow-300 border-yellow-700";
        if (item.status === "Duplicado confirmado") badgeClass = "bg-red-900/60 text-red-300 border-red-700";

        html += `
        <tr class="hover:bg-gray-800/60 transition-colors">
            <td class="p-3 text-center">
                <input type="checkbox" class="preload-item-cb w-4 h-4 text-cyan-500 rounded border-gray-700 bg-gray-900" 
                       data-id="${item.itemId}" ${item.checked ? 'checked' : ''} onchange="togglePreloadItemChecked('${item.itemId}', this.checked)">
            </td>
            <td class="p-3">
                <img src="${item.posterUrl}" class="w-16 h-10 object-cover rounded border border-gray-700 bg-black">
            </td>
            <td class="p-3">
                <div class="font-bold text-gray-200 truncate max-w-xs" title="${item.filename}">${item.filename}</div>
                <div class="text-[10px] text-gray-400">📁 ${item.relativeFolder}</div>
                ${item.dupInfo ? `<div class="text-[10px] text-yellow-400 mt-0.5">${item.dupInfo}</div>` : ''}
            </td>
            <td class="p-3 font-mono text-gray-300">${item.duration}</td>
            <td class="p-3 font-mono text-gray-300">${item.sizeMb} MB</td>
            <td class="p-3 uppercase font-bold text-cyan-400">${item.format}</td>
            <td class="p-3">
                <span class="px-2 py-0.5 text-[10px] rounded border font-bold ${badgeClass}">
                    ${item.status}
                </span>
            </td>
        </tr>
        `;
    });

    if (!html) {
        html = `<tr><td colspan="7" class="p-8 text-center text-gray-500">No hay elementos en esta vista.</td></tr>`;
    }

    tbody.innerHTML = html;
}

function togglePreloadItemChecked(itemId, checked) {
    if (preloadItemsMap.has(itemId)) {
        preloadItemsMap.get(itemId).checked = checked;
    }
}

function togglePreloadSelectAll(checkNewOnly) {
    preloadItemsMap.forEach(item => {
        if (checkNewOnly) {
            item.checked = (item.status === 'Nuevo');
        } else {
            item.checked = false;
        }
    });
    renderPreloadTable();
}

function toggleHidePreloadDuplicates() {
    hidePreloadDuplicates = !hidePreloadDuplicates;
    const btn = document.getElementById('preload-hide-dups-btn');
    if (btn) {
        btn.textContent = hidePreloadDuplicates ? "Mostrar duplicados" : "Ocultar duplicados";
    }
    renderPreloadTable();
}

function removeCheckedPreloadItems() {
    preloadItemsMap.forEach((item, id) => {
        if (item.checked) {
            preloadItemsMap.delete(id);
        }
    });
    renderPreloadTable();
}

async function cancelPreloadSession() {
    stopPollingPreload();
    if (currentPreloadSessionId) {
        try {
            await fetch('/api/cancel_preload', {
                method: 'POST',
                headers: getApiHeaders(),
                body: JSON.stringify({ sessionId: currentPreloadSessionId })
            });
        } catch (e) {
            console.error('Error cancelling preload session:', e);
        }
    }
    currentPreloadSessionId = null;
    preloadItemsMap.clear();
    const modal = document.getElementById('preload-modal');
    if (modal) modal.classList.add('hidden');
}

async function startSequentialImport() {
    const selectedItems = [];
    preloadItemsMap.forEach(item => {
        if (item.checked) selectedItems.push(item);
    });

    if (selectedItems.length === 0) {
        if (typeof showStatus === 'function') showStatus('No hay videos seleccionados para importar', 'error');
        return;
    }

    const progressContainer = document.getElementById('import-progress-container');
    const progressTxt = document.getElementById('import-progress-txt');
    const progressPct = document.getElementById('import-progress-pct');
    const progressBar = document.getElementById('import-progress-bar');
    const importBtn = document.getElementById('import-selected-btn');

    if (progressContainer) progressContainer.classList.remove('hidden');
    if (importBtn) importBtn.disabled = true;

    let successCount = 0;
    const importErrors = [];
    const total = selectedItems.length;

    for (let i = 0; i < total; i++) {
        const item = selectedItems[i];
        const currentNum = i + 1;
        const pct = Math.round((currentNum / total) * 100);

        if (progressTxt) progressTxt.textContent = `Importando ${currentNum} de ${total}: ${item.filename}`;
        if (progressPct) progressPct.textContent = `${pct}%`;
        if (progressBar) progressBar.style.width = `${pct}%`;

        try {
            const resp = await fetch('/api/import_item', {
                method: 'POST',
                headers: getApiHeaders(),
                body: JSON.stringify({ sessionId: currentPreloadSessionId, itemId: item.itemId })
            });
            const resData = await resp.json();
            if (resp.ok && resData.status === 'success') {
                successCount++;
            } else {
                importErrors.push(`${item.filename}: ${resData.message || resData.status || 'Error desconocido'}`);
            }
        } catch (err) {
            console.error(`Error importing item ${item.itemId}:`, err);
            importErrors.push(`${item.filename}: ${err.message || 'Error de red'}`);
        }
    }

    try {
        await fetch('/api/finalize_preload', {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify({ sessionId: currentPreloadSessionId })
        });
    } catch (e) {
        console.error('Error finalizing preload session:', e);
    }

    stopPollingPreload();
    currentPreloadSessionId = null;
    preloadItemsMap.clear();

    if (progressContainer) progressContainer.classList.add('hidden');
    if (importBtn) importBtn.disabled = false;

    const modal = document.getElementById('preload-modal');
    if (modal) modal.classList.add('hidden');

    await loadData();

    if (typeof showStatus === 'function') {
        if (successCount === total) {
            showStatus(`Importación completada: ${successCount} de ${total} videos agregados a la lista`, 'success');
        } else {
            const detail = importErrors.length ? ` ${importErrors.join(' | ')}` : '';
            showStatus(`Importación incompleta: ${successCount} de ${total}.${detail}`, 'error');
        }
    }
}


const API_BASE = '';
let allVideos = [];
let filteredVideos = [];
let selectedIds = new Set();
let currentPage = 1;
let itemsPerPage = 24;
let currentView = localStorage.getItem('ugc_view') || 'list';
let currentPlayingVideo = null;
let uploadQueue = [];

const TAXONOMIES = [
    "Unboxing",
    "Problema / Solución",
    "Reseña / Testimonio",
    "Tutorial / How-To",
    "Vlog / Rutina",
    "Antes y Después",
    "Demo de producto",
    "Educativo / Explicativo",
    "Marca personal",
    "IA / Inteligencia artificial",
    "Otro / Sin clasificar"
];

const DOM = {
    container: document.getElementById('cms-container'),
    listHeaders: document.getElementById('list-headers'),
    healthWarning: document.getElementById('health-warning'),
    statusMessage: document.getElementById('status-message'),
    autoAnalyzeToggle: document.getElementById('auto-analyze-toggle'),
    
    // Filters
    search: document.getElementById('filter-search'),
    status: document.getElementById('filter-status'),
    dest: document.getElementById('filter-dest'),
    nature: document.getElementById('filter-nature'),
    sort: document.getElementById('filter-sort'),
    typesContainer: document.getElementById('filter-types-container'),
    
    // Stats & View
    stats: document.getElementById('stats'),
    viewListBtn: document.getElementById('view-list-btn'),
    viewGridBtn: document.getElementById('view-grid-btn'),
    
    // Pagination
    limit: document.getElementById('pagination-limit'),
    selectPageCb: document.getElementById('select-page-cb'),
    selectAllBtn: document.getElementById('select-all-filtered-btn'),
    
    // Bulk
    bulkBar: document.getElementById('bulk-actions-bar'),
    bulkCount: document.getElementById('bulk-selected-count'),
    bulkHiddenCount: document.getElementById('bulk-hidden-count'),
    bulkActionSelect: document.getElementById('bulk-action-select'),
    bulkActionSecContainer: document.getElementById('bulk-action-secondary-container'),
    bulkActionSec: document.getElementById('bulk-action-secondary'),
    
    // Modal
    modal: document.getElementById('edit-modal'),
    modalId: document.getElementById('modal-id'),
    modalTitle: document.getElementById('modal-title'),
    modalDesc: document.getElementById('modal-desc'),
    modalStatus: document.getElementById('modal-status'),
    modalDest: document.getElementById('modal-dest'),
    modalNature: document.getElementById('modal-nature'),
    modalTypesContainer: document.getElementById('modal-types-container'),
    modalVideoContainer: document.getElementById('modal-video-container'),
    modalVideoHash: document.getElementById('modal-video-hash')
};

// INITIALIZATION
async function init() {
    checkHealth();
    buildTaxonomyFilters();
    buildTaxonomyBulk();
    setupEventListeners();
    updateViewButtons();
    await loadData();
}

async function checkHealth() {
    try {
        const res = await fetch(`${API_BASE}/api/health`);
        if (!res.ok) throw new Error("Health error");
        DOM.healthWarning.classList.add('hidden');
    } catch (e) {
        DOM.healthWarning.classList.remove('hidden');
        DOM.healthWarning.textContent = "Servidor backend no disponible. Inicie el servidor (INICIAR-CMS.bat).";
    }
}

async function loadData() {
    try {
        const res = await fetch(`assets/data/ugc-curation.json?t=${Date.now()}`);
        if (!res.ok) throw new Error("Error cargando JSON");
        allVideos = await res.json();
        applyFilters();
    } catch (e) {
        showStatus(`Error cargando datos: ${e.message}`, "error");
    }
}

// TAXONOMIES
function buildTaxonomyFilters() {
    DOM.typesContainer.innerHTML = TAXONOMIES.map(t => `
        <label class="cursor-pointer relative">
            <input type="checkbox" class="filter-type-cb sr-only tag-checkbox" value="${t}">
            <span class="px-2 py-1 text-[10px] bg-gray-800 border border-gray-600 rounded text-gray-400 hover:text-white transition-colors block">${t}</span>
        </label>
    `).join('');
    
    document.querySelectorAll('.filter-type-cb').forEach(cb => {
        cb.addEventListener('change', () => {
            currentPage = 1;
            applyFilters();
        });
    });
}

function buildTaxonomyBulk() {
    DOM.bulkActionSec.innerHTML = TAXONOMIES.map(t => `<option value="${t}">${t}</option>`).join('');
}

function buildTaxonomyModal(selectedTypes = [], primaryType = "") {
    DOM.modalTypesContainer.innerHTML = TAXONOMIES.map((t, idx) => {
        const isChecked = selectedTypes.includes(t);
        const isPrimary = primaryType === t;
        return `
        <div class="flex items-center gap-2 bg-gray-800 border border-gray-700 p-2 rounded">
            <input type="checkbox" id="mod-type-${idx}" value="${t}" class="modal-type-cb w-4 h-4 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500" ${isChecked ? 'checked' : ''}>
            <label for="mod-type-${idx}" class="text-xs text-gray-300 flex-1 cursor-pointer">${t}</label>
            <input type="radio" name="primaryType" value="${t}" class="w-3 h-3 text-viking-gold bg-gray-700 border-gray-600 focus:ring-viking-gold" title="Tipo Principal" ${isPrimary ? 'checked' : ''}>
        </div>
        `;
    }).join('');
}

// LISTENERS
function setupEventListeners() {
    DOM.search.addEventListener('input', () => { currentPage = 1; applyFilters(); });
    DOM.status.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    DOM.dest.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    DOM.nature.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    DOM.sort.addEventListener('change', () => { currentPage = 1; applyFilters(); });
    
    document.getElementById('clear-filters-btn').addEventListener('click', () => {
        DOM.search.value = '';
        DOM.status.value = 'all';
        DOM.dest.value = 'all';
        DOM.nature.value = 'all';
        DOM.sort.value = 'newest';
        document.querySelectorAll('.filter-type-cb').forEach(cb => cb.checked = false);
        currentPage = 1;
        applyFilters();
    });

    DOM.viewListBtn.addEventListener('click', () => { currentView = 'list'; localStorage.setItem('ugc_view', 'list'); updateViewButtons(); renderPage(); });
    DOM.viewGridBtn.addEventListener('click', () => { currentView = 'grid'; localStorage.setItem('ugc_view', 'grid'); updateViewButtons(); renderPage(); });

    DOM.limit.addEventListener('change', (e) => {
        itemsPerPage = parseInt(e.target.value);
        currentPage = 1;
        renderPage();
    });

    document.querySelectorAll('.prev-page').forEach(btn => btn.addEventListener('click', () => {
        if (currentPage > 1) { currentPage--; renderPage(); }
    }));
    document.querySelectorAll('.next-page').forEach(btn => btn.addEventListener('click', () => {
        const total = Math.ceil(filteredVideos.length / itemsPerPage);
        if (currentPage < total) { currentPage++; renderPage(); }
    }));

    DOM.selectPageCb.addEventListener('change', (e) => {
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const pageItems = filteredVideos.slice(start, end);
        
        if (e.target.checked) {
            pageItems.forEach(v => selectedIds.add(v.id));
        } else {
            pageItems.forEach(v => selectedIds.delete(v.id));
        }
        updateBulkBar();
        renderPage();
    });

    DOM.selectAllBtn.addEventListener('click', () => {
        filteredVideos.forEach(v => selectedIds.add(v.id));
        updateBulkBar();
        renderPage();
    });

    DOM.bulkActionSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'add-type' || val === 'remove-type') {
            DOM.bulkActionSecContainer.classList.remove('hidden');
        } else {
            DOM.bulkActionSecContainer.classList.add('hidden');
        }
    });
}

// FILTERING & RENDERING
function applyFilters() {
    const term = DOM.search.value.toLowerCase().trim();
    const st = DOM.status.value;
    const dst = DOM.dest.value;
    const nat = DOM.nature.value;
    const srt = DOM.sort.value;
    
    const selTypes = Array.from(document.querySelectorAll('.filter-type-cb:checked')).map(cb => cb.value);

    filteredVideos = allVideos.filter(v => {
        const isDeleted = v.deleted === true || v.status === "Eliminado";
        
        // Status filter:
        if (st === "trash") {
            if (!isDeleted) return false;
        } else {
            if (isDeleted) return false;
            if (st !== "all" && v.status !== st) return false;
        }

        if (dst !== "all" && v.destination !== dst) return false;
        if (nat !== "all" && v.contentNature !== nat) return false;
        
        // Search term filter:
        if (term) {
            const inTitle = (v.title || "").toLowerCase().includes(term);
            const inDesc = (v.description || "").toLowerCase().includes(term);
            const inPath = (v.video || "").toLowerCase().includes(term);
            if (!inTitle && !inDesc && !inPath) return false;
        }
        
        // Types filter (Matches if ANY selected type is in ugcTypes or primaryUgcType):
        if (selTypes.length > 0) {
            const vTypes = v.ugcTypes || [];
            if (!selTypes.some(t => vTypes.includes(t) || v.primaryUgcType === t)) return false;
        }
        
        return true;
    });

    // Sort
    filteredVideos.sort((a, b) => {
        if (srt === 'newest') return new Date(b.addedAt || b.createdAt || 0) - new Date(a.addedAt || a.createdAt || 0);
        if (srt === 'oldest') return new Date(a.addedAt || a.createdAt || 0) - new Date(b.addedAt || b.createdAt || 0);
        if (srt === 'az') return (a.title || '').localeCompare(b.title || '');
        if (srt === 'za') return (b.title || '').localeCompare(a.title || '');
        return 0;
    });

    DOM.stats.textContent = `${filteredVideos.length} resultados`;
    renderPage();
}

function updateViewButtons() {
    if (currentView === 'list') {
        DOM.viewListBtn.classList.replace('text-gray-400', 'text-white');
        DOM.viewListBtn.classList.replace('hover:text-white', 'bg-gray-700');
        DOM.viewGridBtn.classList.replace('text-white', 'text-gray-400');
        DOM.viewGridBtn.classList.replace('bg-gray-700', 'hover:text-white');
        DOM.listHeaders.classList.add('hidden');
    } else {
        DOM.viewGridBtn.classList.replace('text-gray-400', 'text-white');
        DOM.viewGridBtn.classList.replace('hover:text-white', 'bg-gray-700');
        DOM.viewListBtn.classList.replace('text-white', 'text-gray-400');
        DOM.viewListBtn.classList.replace('bg-gray-700', 'hover:text-white');
        DOM.listHeaders.classList.add('hidden');
    }
}

function renderPage() {
    const totalPages = Math.max(1, Math.ceil(filteredVideos.length / itemsPerPage));
    if (currentPage > totalPages) currentPage = totalPages;
    
    document.querySelectorAll('.page-info').forEach(el => el.textContent = `${currentPage} / ${totalPages}`);
    document.querySelectorAll('.prev-page').forEach(btn => btn.disabled = currentPage === 1);
    document.querySelectorAll('.next-page').forEach(btn => btn.disabled = currentPage === totalPages);

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageItems = filteredVideos.slice(start, end);

    // Update select page cb
    const allOnPageSelected = pageItems.length > 0 && pageItems.every(v => selectedIds.has(v.id));
    DOM.selectPageCb.checked = allOnPageSelected;

    DOM.container.className = currentView === 'list' 
        ? "grid grid-cols-1 lg:grid-cols-2 gap-4 p-4" 
        : "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-4";

    if (pageItems.length === 0) {
        DOM.container.innerHTML = `<div class="p-10 text-center text-gray-500 col-span-full">No hay videos que coincidan con los filtros.</div>`;
        updateBulkBar();
        return;
    }

    DOM.container.innerHTML = pageItems.map(v => currentView === 'list' ? renderCompactListItem(v) : renderGridItem(v)).join('');
    updateBulkBar();
}

function renderListItem(v) {
    const isSelected = selectedIds.has(v.id);
    const isDeleted = v.deleted === true || v.status === 'Eliminado';
    const typesBadge = (v.ugcTypes || []).slice(0,3).join(', ') + (v.ugcTypes?.length > 3 ? '...' : '');
    
    let aiBadge = '';
    const st = v.aiStatus || (v.aiResult ? 'analyzed' : 'unanalyzed');
    if (st === 'analyzed') {
        aiBadge = `<span class="px-2 py-0.5 bg-indigo-900/60 text-indigo-300 rounded text-[9px] border border-indigo-700">✓ Analizado IA</span>`;
    } else if (st === 'analyzing') {
        aiBadge = `<span class="px-2 py-0.5 bg-purple-900/60 text-purple-300 rounded text-[9px] border border-purple-700 animate-pulse">Analizando...</span>`;
    } else if (st === 'error') {
        const errTxt = (v.aiError || 'Error').replace(/"/g, '&quot;');
        aiBadge = `<span class="px-2 py-0.5 bg-red-900/60 text-red-300 rounded text-[9px] border border-red-700 cursor-help" title="${errTxt}">❌ Error IA</span>`;
    } else {
        aiBadge = `<span class="px-2 py-0.5 bg-gray-800 text-gray-400 rounded text-[9px] border border-gray-700">Sin analizar</span>`;
    }

    let pubBadge = '';
    if (isDeleted) {
        pubBadge = `<span class="px-2 py-0.5 bg-red-900/60 text-red-300 rounded text-[10px] font-bold border border-red-800">🗑️ Eliminado (Papelera)</span>`;
    } else if (v.status === 'published') {
        pubBadge = `<span class="px-2 py-0.5 bg-green-900/50 text-green-400 rounded text-[10px]">Pub: ${v.destination}</span>`;
    } else {
        pubBadge = `<span class="px-2 py-0.5 bg-gray-700 text-gray-400 rounded text-[10px]">${v.status}</span>`;
    }

    let actionButtons = '';
    const safeTitle = (v.title || '').replace(/'/g, "\\'");
    if (isDeleted) {
        actionButtons = `<button onclick="restoreVideo('${v.id}')" class="px-3 py-1.5 bg-green-700 hover:bg-green-600 rounded text-xs text-white font-bold transition-colors shadow cursor-pointer">Restaurar</button>`;
    } else {
        actionButtons = `
            <button onclick="openEditModal('${v.id}')" class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs text-white transition-colors border border-gray-600 cursor-pointer">Editar</button>
            <button onclick="deleteSingleVideo('${v.id}', '${safeTitle}')" class="px-3 py-1.5 bg-red-900/60 hover:bg-red-800 rounded text-xs text-red-200 transition-colors border border-red-700 cursor-pointer">Eliminar</button>
        `;
    }
    
    return `
    <div class="grid grid-cols-12 gap-4 p-4 hover:bg-gray-750 items-center transition-colors ${isSelected ? 'bg-cyan-900/20' : ''}">
        <div class="col-span-1 flex justify-center">
            <input type="checkbox" class="w-4 h-4 rounded border-gray-600 bg-gray-800 text-cyan-500 focus:ring-cyan-500 cursor-pointer" 
                   ${isSelected ? 'checked' : ''} onchange="toggleSelection('${v.id}', this.checked)">
        </div>
        <div class="col-span-2 relative aspect-video bg-black rounded overflow-hidden cursor-pointer border border-gray-700" onclick="playPreview('${v.id}', '${v.video}')">
            <img src="${v.poster}" class="w-full h-full object-contain" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBpbWFnZTwvdGV4dD48L3N2Zz4='">
            <div class="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <svg width="24" height="24" fill="white" viewBox="0 0 16 16"><path d="M11.596 8.697l-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"/></svg>
            </div>
            <div id="player-container-${v.id}" class="absolute inset-0 hidden bg-black"></div>
        </div>
        <div class="col-span-4 flex flex-col justify-center">
            <h3 class="font-bold text-sm text-gray-200 truncate" title="${v.title}">${v.title}</h3>
            <p class="text-[10px] text-gray-400 truncate" title="${v.video}">${v.video}</p>
            <div class="mt-1 flex flex-wrap items-center gap-1.5">
                <span class="px-2 py-0.5 bg-cyan-900/30 text-cyan-400 border border-cyan-800 rounded text-[9px] truncate max-w-full">${typesBadge || 'Sin tipo'}</span>
                ${aiBadge}
            </div>
        </div>
        <div class="col-span-3 flex flex-col justify-center gap-1">
            <div class="flex">${pubBadge}</div>
            <div class="text-[10px] text-gray-400">${v.contentNature || 'Otro'}</div>
        </div>
        <div class="col-span-2 flex justify-end gap-2 items-center">
            ${actionButtons}
        </div>
    </div>
    `;
}

function renderCompactListItem(v) {
    const isSelected = selectedIds.has(v.id);
    const isDeleted = v.deleted === true || v.status === 'Eliminado';
    const escapeValue = value => String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const safeTitle = (v.title || '').replace(/'/g, "\\'");

    if (isDeleted) {
        return `
        <article class="rounded-lg border border-red-900/60 bg-gray-900/80 p-4 flex items-center justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-gray-300">${escapeValue(v.title)}</p>
                <p class="text-xs text-red-300 mt-1">Eliminado del CMS</p>
            </div>
            <button onclick="restoreVideo('${v.id}')" class="px-3 py-2 bg-green-700 hover:bg-green-600 rounded text-xs text-white font-bold cursor-pointer">Restaurar</button>
        </article>`;
    }

    const taxonomyOptions = TAXONOMIES.map(type =>
        `<option value="${escapeValue(type)}" ${type === (v.primaryUgcType || v.category) ? 'selected' : ''}>${escapeValue(type)}</option>`
    ).join('');

    return `
    <article id="inline-card-${v.id}" class="rounded-lg border ${isSelected ? 'border-cyan-500 ring-1 ring-cyan-500' : 'border-gray-700'} bg-gray-900/90 p-3 hover:border-gray-500 transition-colors">
        <div class="flex gap-3">
            <div class="relative w-32 shrink-0 aspect-[9/16] bg-black rounded overflow-hidden border border-gray-700 group cursor-pointer" onclick="playPreview('${v.id}', '${v.video}')">
                <img src="${v.poster}" class="w-full h-full object-cover" alt="">
                <div class="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg width="28" height="28" fill="white" viewBox="0 0 16 16"><path d="M11.596 8.697l-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"/></svg>
                </div>
                <div id="player-container-${v.id}" class="absolute inset-0 hidden bg-black"></div>
                <button type="button" onclick="event.stopPropagation(); openEditModal('${v.id}')" title="Ampliar video" class="absolute top-2 right-2 z-20 w-7 h-7 flex items-center justify-center rounded bg-black/70 text-white hover:bg-cyan-700 border border-white/20">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>
                </button>
            </div>

            <div class="min-w-0 flex-1 grid grid-cols-2 gap-2 content-start">
                <div class="col-span-2 flex items-center justify-between gap-2">
                    <span class="text-[9px] uppercase tracking-wider text-gray-500">Edición rápida</span>
                    <div class="flex items-center gap-2">
                        <span class="text-[9px] ${v.status === 'published' ? 'text-green-400' : 'text-gray-500'}">${v.status === 'published' ? 'Publicado' : 'Borrador'}</span>
                        <input type="checkbox" class="w-4 h-4 rounded border-gray-600 bg-gray-800 text-cyan-500 cursor-pointer" ${isSelected ? 'checked' : ''} onchange="toggleSelection('${v.id}', this.checked)">
                    </div>
                </div>

                <input id="inline-title-${v.id}" value="${escapeValue(v.title)}" aria-label="Título" class="col-span-2 w-full bg-gray-800 border border-gray-600 rounded px-2.5 py-2 text-sm font-semibold text-gray-100 focus:outline-none focus:border-cyan-500">
                <textarea id="inline-description-${v.id}" rows="2" aria-label="Descripción" placeholder="Descripción breve" class="col-span-2 w-full resize-none bg-gray-800 border border-gray-600 rounded px-2.5 py-2 text-xs text-gray-300 focus:outline-none focus:border-cyan-500">${escapeValue(v.description)}</textarea>

                <div>
                    <label class="text-[9px] uppercase tracking-wider text-gray-500 block mb-1">Tipo principal</label>
                    <select id="inline-type-${v.id}" class="w-full bg-gray-800 border border-gray-600 rounded px-2 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-500">${taxonomyOptions}</select>
                </div>
                <div>
                    <label class="text-[9px] uppercase tracking-wider text-gray-500 block mb-1">Publicación</label>
                    <select id="inline-destination-${v.id}" class="w-full bg-gray-800 border border-gray-600 rounded px-2 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-500">
                        <option value="none" ${v.destination === 'none' ? 'selected' : ''}>No publicado</option>
                        <option value="carousel" ${v.destination === 'carousel' ? 'selected' : ''}>Carrusel</option>
                        <option value="portfolio" ${v.destination === 'portfolio' ? 'selected' : ''}>Portfolio</option>
                        <option value="both" ${v.destination === 'both' ? 'selected' : ''}>Carrusel y portfolio</option>
                    </select>
                </div>

                <div class="col-span-2 flex items-center justify-end gap-2 pt-1">
                    <button onclick="deleteSingleVideo('${v.id}', '${safeTitle}')" class="px-2.5 py-2 text-[10px] text-red-300 hover:text-white border border-red-900 hover:bg-red-900/60 rounded cursor-pointer">Eliminar</button>
                    <button onclick="saveInlineVideo('${v.id}')" class="px-4 py-2 bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-bold rounded cursor-pointer">Guardar cambios</button>
                </div>
            </div>
        </div>
    </article>`;
}

function renderGridItem(v) {
    const isSelected = selectedIds.has(v.id);
    const isDeleted = v.deleted === true || v.status === 'Eliminado';
    
    let pubBadge = '';
    if (isDeleted) {
        pubBadge = `<div class="absolute top-2 right-2 px-1.5 py-0.5 bg-red-900/90 text-red-300 rounded text-[9px] backdrop-blur font-bold border border-red-700 uppercase tracking-wider">ELIMINADO</div>`;
    } else if (v.status === 'published') {
        pubBadge = `<div class="absolute top-2 right-2 px-1.5 py-0.5 bg-green-900/80 text-green-400 rounded text-[9px] backdrop-blur font-bold border border-green-700 uppercase tracking-wider">PUB</div>`;
    }

    let aiBadge = '';
    const st = v.aiStatus || (v.aiResult ? 'analyzed' : 'unanalyzed');
    if (st === 'analyzed') {
        aiBadge = `<span class="px-1.5 py-0.5 bg-indigo-900/80 text-indigo-300 rounded text-[8px] font-bold">IA</span>`;
    } else if (st === 'error') {
        aiBadge = `<span class="px-1.5 py-0.5 bg-red-900/80 text-red-300 rounded text-[8px] font-bold" title="${(v.aiError || '').replace(/"/g, '&quot;')}">Err IA</span>`;
    }

    let actionButtons = '';
    const safeTitle = (v.title || '').replace(/'/g, "\\'");
    if (isDeleted) {
        actionButtons = `<button onclick="restoreVideo('${v.id}')" class="w-full py-1 bg-green-700 hover:bg-green-600 text-white font-bold text-[10px] rounded transition-colors shadow cursor-pointer">Restaurar</button>`;
    } else {
        actionButtons = `
            <div class="grid grid-cols-2 gap-1 w-full">
                <button onclick="openEditModal('${v.id}')" class="py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-[10px] rounded border border-gray-600 transition-colors cursor-pointer">Editar</button>
                <button onclick="deleteSingleVideo('${v.id}', '${safeTitle}')" class="py-1 bg-red-900/60 hover:bg-red-800 text-red-200 text-[10px] rounded border border-red-700 transition-colors cursor-pointer">Eliminar</button>
            </div>
        `;
    }

    return `
    <div class="bg-gray-900 border ${isSelected ? 'border-cyan-500 ring-1 ring-cyan-500' : 'border-gray-700'} rounded-lg overflow-hidden flex flex-col relative transition-all hover:border-gray-500">
        <div class="absolute top-2 left-2 z-10">
            <input type="checkbox" class="w-4 h-4 rounded border-gray-600 bg-gray-800 text-cyan-500 focus:ring-cyan-500 cursor-pointer shadow-md" 
                   ${isSelected ? 'checked' : ''} onchange="toggleSelection('${v.id}', this.checked)">
        </div>
        ${pubBadge}
        <div class="relative aspect-[9/16] bg-black cursor-pointer border-b border-gray-700 group" onclick="playPreview('${v.id}', '${v.video}')">
            <img src="${v.poster}" class="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMzMzMiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBpbWFnZTwvdGV4dD48L3N2Zz4='">
            <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <svg width="32" height="32" fill="white" viewBox="0 0 16 16"><path d="M11.596 8.697l-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"/></svg>
            </div>
            <div id="player-container-${v.id}" class="absolute inset-0 hidden bg-black"></div>
        </div>
        <div class="p-2 flex-1 flex flex-col">
            <div class="flex items-start justify-between gap-1 mb-1">
                <h3 class="font-bold text-[11px] text-gray-200 leading-tight line-clamp-2 cursor-pointer hover:text-cyan-400" onclick="openEditModal('${v.id}')">${v.title}</h3>
                ${aiBadge}
            </div>
            <p class="text-[9px] text-gray-500 mb-2 truncate">${v.primaryUgcType || 'Sin clasificar'}</p>
            <div class="mt-auto">
                ${actionButtons}
            </div>
        </div>
    </div>
    `;
}

async function saveInlineVideo(vidId) {
    const title = document.getElementById(`inline-title-${vidId}`);
    const description = document.getElementById(`inline-description-${vidId}`);
    const type = document.getElementById(`inline-type-${vidId}`);
    const destination = document.getElementById(`inline-destination-${vidId}`);
    if (!title || !description || !type || !destination) return;

    const payload = {
        id: vidId,
        title: title.value.trim(),
        description: description.value.trim(),
        primaryUgcType: type.value,
        category: type.value,
        ugcTypes: [type.value],
        destination: destination.value,
        status: destination.value === 'none' ? 'draft' : 'published'
    };

    try {
        showStatus('Guardando cambios...', 'info');
        const response = await fetch(`${API_BASE}/api/update`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify([payload])
        });
        const data = await response.json();
        if (!response.ok || data.status !== 'success') {
            throw new Error(data.message || 'No se pudo guardar');
        }
        await loadData();
        showStatus('Cambios actualizados en el CMS y el sitio', 'success');
    } catch (error) {
        showStatus(`Error al guardar: ${error.message}`, 'error');
    }
}

// PREVIEW LOGIC
function playPreview(vidId, videoUrl) {
    if (currentPlayingVideo && currentPlayingVideo.id !== vidId) {
        stopPreview(currentPlayingVideo.id);
    }
    
    const container = document.getElementById(`player-container-${vidId}`);
    if (!container) return;
    
    if (currentPlayingVideo && currentPlayingVideo.id === vidId) {
        stopPreview(vidId);
        return;
    }
    
    container.innerHTML = `<video src="${videoUrl}" autoplay controls controlsList="nodownload" class="w-full h-full object-contain"></video>`;
    container.classList.remove('hidden');
    currentPlayingVideo = { id: vidId, container };
}

function stopPreview(vidId) {
    const container = document.getElementById(`player-container-${vidId}`);
    if (container) {
        container.innerHTML = '';
        container.classList.add('hidden');
    }
    currentPlayingVideo = null;
}

// SELECTION & BULK ACTIONS
function toggleSelection(id, isSelected) {
    if (isSelected) selectedIds.add(id);
    else selectedIds.delete(id);
    updateBulkBar();
    renderPage();
}

function clearSelection() {
    selectedIds.clear();
    updateBulkBar();
    renderPage();
}

function updateBulkBar() {
    if (selectedIds.size > 0) {
        DOM.bulkBar.classList.remove('hidden');
        DOM.bulkCount.textContent = `${selectedIds.size} seleccionado${selectedIds.size > 1 ? 's' : ''}`;
        
        let visibleSelected = 0;
        const start = (currentPage - 1) * itemsPerPage;
        const pageItems = filteredVideos.slice(start, start + itemsPerPage);
        
        pageItems.forEach(v => {
            if (selectedIds.has(v.id)) visibleSelected++;
        });
        
        const hiddenCount = selectedIds.size - visibleSelected;
        if (hiddenCount > 0) {
            DOM.bulkHiddenCount.textContent = `(${hiddenCount} fuera de esta pág.)`;
            DOM.bulkHiddenCount.classList.remove('hidden');
        } else {
            DOM.bulkHiddenCount.classList.add('hidden');
        }
    } else {
        DOM.bulkBar.classList.add('hidden');
    }
}

async function executeBulkAction() {
    if (selectedIds.size === 0) return;
    
    const action = DOM.bulkActionSelect.value;
    const sec = DOM.bulkActionSec.value;
    
    if (!action) {
        alert("Selecciona una acción masiva");
        return;
    }

    if (action === 'analyze-bulk') {
        const count = selectedIds.size;
        if (!confirm(`Se analizarán ${count} video(s) mediante Gemini. ¿Desea continuar?`)) return;

        let successCount = 0;
        let errorCount = 0;
        const ids = Array.from(selectedIds);

        for (let i = 0; i < ids.length; i++) {
            const vidId = ids[i];
            showStatus(`Analizando video ${i + 1} de ${count} mediante Gemini...`, 'info');
            try {
                const res = await fetch(`${API_BASE}/api/analyze`, {
                    method: 'POST',
                    headers: getApiHeaders(),
                    body: JSON.stringify({ id: vidId, force_overwrite: false })
                });
                const data = await res.json();
                if (data.status === 'success') {
                    successCount++;
                } else {
                    errorCount++;
                }
            } catch (e) {
                errorCount++;
            }
        }

        showStatus(`Análisis masivo completado. ${successCount} exitosos, ${errorCount} con error.`, successCount > 0 ? 'success' : 'error');
        selectedIds.clear();
        await loadData();
        return;
    }

    if (action === 'restore') {
        if (!confirm(`¿Restaurar ${selectedIds.size} video(s) de la papelera?`)) return;
        try {
            showStatus(`Restaurando ${selectedIds.size} videos...`, 'info');
            const res = await fetch(`${API_BASE}/api/restore`, {
                method: 'POST',
                headers: getApiHeaders(),
                body: JSON.stringify({ ids: Array.from(selectedIds) })
            });
            const data = await res.json();
            if (data.status === 'success') {
                showStatus(`${data.count || selectedIds.size} video(s) restaurado(s) del CMS exitosamente.`, 'success');
                selectedIds.clear();
                await loadData();
            } else throw new Error(data.message);
        } catch (e) {
            showStatus(`Error en restauración masiva: ${e.message}`, 'error');
        }
        return;
    }

    if (action === 'delete') {
        if (!confirm(`¿Estás seguro de eliminar ${selectedIds.size} video(s) del CMS?\n(No se borrarán los archivos físicos de la computadora)`)) return;
        
        try {
            showStatus(`Eliminando ${selectedIds.size} videos...`, 'info');
            const res = await fetch(`${API_BASE}/api/delete`, {
                method: 'POST',
                headers: getApiHeaders(),
                body: JSON.stringify({ ids: Array.from(selectedIds) })
            });
            
            const data = await res.json();
            if (data.status === 'success') {
                showStatus(`${data.count || selectedIds.size} videos eliminados del CMS.`, 'success');
                selectedIds.clear();
                await loadData();
            } else throw new Error(data.message);
        } catch (e) {
            showStatus(`Error en borrado masivo: ${e.message}`, 'error');
        }
        return;
    }
    
    // Updates
    const updates = [];
    const ids = Array.from(selectedIds);
    
    for (const vid of ids) {
        const v = allVideos.find(x => x.id === vid);
        if (!v) continue;
        
        const payload = { id: vid };
        
        if (action === 'publish') {
            payload.status = 'published';
            payload.destination = v.destination && v.destination !== 'none' ? v.destination : 'both';
        }
        else if (action === 'unpublish') {
            payload.status = 'draft';
            payload.destination = 'none';
        }
        else if (action === 'dest-carousel') {
            payload.destination = 'carousel';
            payload.status = 'published';
        }
        else if (action === 'dest-portfolio') {
            payload.destination = 'portfolio';
            payload.status = 'published';
        }
        else if (action === 'dest-both') {
            payload.destination = 'both';
            payload.status = 'published';
        }
        else if (action === 'nature-commercial') payload.contentNature = 'UGC comercial';
        else if (action === 'nature-personal') payload.contentNature = 'Marca personal';
        else if (action === 'add-type') {
            const arr = new Set(v.ugcTypes || []);
            arr.add(sec);
            payload.ugcTypes = Array.from(arr);
        }
        else if (action === 'remove-type') {
            const arr = new Set(v.ugcTypes || []);
            arr.delete(sec);
            payload.ugcTypes = Array.from(arr);
        }
        
        updates.push(payload);
    }
    
    if (updates.length === 0) return;
    
    try {
        showStatus(`Actualizando ${updates.length} videos...`, 'info');
        const res = await fetch(`${API_BASE}/api/update`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify(updates)
        });
        
        const data = await res.json();
        if (data.status === 'success') {
            showStatus(`Actualización masiva exitosa.`, 'success');
            await loadData();
        } else throw new Error(data.message);
    } catch (e) {
        showStatus(`Error masivo: ${e.message}`, 'error');
    }
}

// INDIVIDUAL DELETE & RESTORE
async function deleteSingleVideo(vidId, title = "") {
    const msg = title 
        ? `¿Estás seguro de eliminar "${title}" del CMS?\n(El video original NO se borrará de la computadora)` 
        : "¿Estás seguro de eliminar este video del CMS?";
    if (!confirm(msg)) return;

    try {
        showStatus("Eliminando video del CMS...", "info");
        const res = await fetch(`${API_BASE}/api/delete`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify({ id: vidId })
        });
        
        const data = await res.json();
        if (data.status === 'success') {
            showStatus("1 video eliminado del CMS.", "success");
            selectedIds.delete(vidId);
            await loadData();
        } else throw new Error(data.message || "Error al eliminar");
    } catch (e) {
        showStatus(`Error al eliminar: ${e.message}`, "error");
    }
}

async function restoreVideo(vidId) {
    try {
        showStatus("Restaurando video...", "info");
        const res = await fetch(`${API_BASE}/api/restore`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify({ id: vidId })
        });

        const data = await res.json();
        if (data.status === 'success') {
            showStatus("Video restaurado como borrador exitosamente.", "success");
            selectedIds.delete(vidId);
            await loadData();
        } else throw new Error(data.message || "Error al restaurar");
    } catch (e) {
        showStatus(`Error al restaurar: ${e.message}`, "error");
    }
}

// EDIT MODAL
function openEditModal(vidId) {
    const v = allVideos.find(x => x.id === vidId);
    if (!v) return;
    
    DOM.modalId.value = v.id;
    DOM.modalTitle.value = v.title || '';
    DOM.modalDesc.value = v.description || '';
    DOM.modalStatus.value = v.status || 'draft';
    DOM.modalDest.value = v.destination || 'none';
    DOM.modalNature.value = v.contentNature || 'Otro';
    
    buildTaxonomyModal(v.ugcTypes || [], v.primaryUgcType || '');
    
    DOM.modalVideoContainer.innerHTML = `<video src="${v.video}" controls class="w-full h-full object-contain"></video>`;
    DOM.modalVideoHash.textContent = `ID: ${v.id} | Hash: ${v.contentHash}`;
    
    DOM.modal.classList.remove('hidden');
}

function closeEditModal() {
    DOM.modal.classList.add('hidden');
    DOM.modalVideoContainer.innerHTML = '';
}

async function saveEditModal() {
    const vidId = DOM.modalId.value;
    const destination = DOM.modalDest.value;
    
    const checkedTypes = Array.from(document.querySelectorAll('.modal-type-cb:checked')).map(cb => cb.value);
    const primaryRb = document.querySelector('input[name="primaryType"]:checked');
    const primary = primaryRb ? primaryRb.value : (checkedTypes.length > 0 ? checkedTypes[0] : "Otro / Sin clasificar");
    
    const updatePayload = {
        id: vidId,
        title: DOM.modalTitle.value,
        description: DOM.modalDesc.value,
        status: destination === 'none' ? 'draft' : 'published',
        destination,
        contentNature: DOM.modalNature.value,
        ugcTypes: checkedTypes,
        primaryUgcType: primary
    };
    
    try {
        showStatus("Guardando cambios...", "info");
        const res = await fetch(`${API_BASE}/api/update`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify([updatePayload])
        });
        
        const data = await res.json();
        if (data.status === 'success') {
            showStatus("Video actualizado exitosamente", "success");
            closeEditModal();
            await loadData();
        } else throw new Error(data.message);
    } catch (e) {
        showStatus(`Error al guardar: ${e.message}`, "error");
    }
}

async function analyzeVideoModal() {
    const vidId = DOM.modalId.value;
    const btn = document.getElementById('modal-analyze-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Analizando con IA...`;
    }

    try {
        showStatus("Analizando video con IA...", "info");
        const res = await fetch(`${API_BASE}/api/analyze`, {
            method: 'POST',
            headers: getApiHeaders(),
            body: JSON.stringify({ id: vidId, force_overwrite: true })
        });
        
        const data = await res.json();
        if (data.status === 'success') {
            showStatus("Análisis IA completado exitosamente", "success");
            await loadData();
            openEditModal(vidId);
        } else {
            throw new Error(data.message || "Error en análisis IA");
        }
    } catch (e) {
        showStatus(`Error en IA: ${e.message}`, "error");
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `🤖 Analizar y completar con IA`;
        }
    }
}

// HELPERS
function showStatus(message, type = 'info') {
    DOM.statusMessage.textContent = message;
    DOM.statusMessage.className = 'mb-4 p-4 rounded text-sm font-semibold sticky top-0 z-[60] shadow-xl ';
    
    if (type === 'success') DOM.statusMessage.classList.add('bg-green-900', 'text-green-100', 'border', 'border-green-500');
    else if (type === 'error') DOM.statusMessage.classList.add('bg-red-900', 'text-red-100', 'border', 'border-red-500');
    else if (type === 'warning') DOM.statusMessage.classList.add('bg-yellow-900', 'text-yellow-100', 'border', 'border-yellow-500');
    else DOM.statusMessage.classList.add('bg-blue-900', 'text-blue-100', 'border', 'border-blue-500');
    
    DOM.statusMessage.classList.remove('hidden');
    
    setTimeout(() => {
        DOM.statusMessage.classList.add('hidden');
    }, 5000);
}

// Start
document.addEventListener('DOMContentLoaded', init);
