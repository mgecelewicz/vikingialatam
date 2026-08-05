(function () {
    "use strict";

    var params = new URLSearchParams(window.location.search);
    var isLocal = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";

    if (!isLocal || params.get("cardTuner") !== "1" || !window.matchMedia("(min-width: 1024px)").matches) {
        return;
    }

    var STORAGE_KEY = "viking-card-layout-tuner-v2";

    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback, { once: true });
        } else {
            callback();
        }
    }

    ready(function () {
        var cards = Array.from(document.querySelectorAll("#portfolio-cards-wrapper .portfolio-card"));
        if (!cards.length) return;

        var labels = cards.map(function (card, index) {
            var title = card.querySelector(".card-title");
            return (index + 1) + ". " + (title ? title.textContent.trim() : "Card " + (index + 1));
        });

        var base = cards.map(function (card) {
            var styles = window.getComputedStyle(card);
            return {
                x: parseFloat(styles.getPropertyValue("--card-shift-x")) || 0,
                y: 0,
                width: 100,
                scale: 100,
                widthPx: card.offsetWidth
            };
        });

        var saved = null;
        try {
            saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
        } catch (error) {
            saved = null;
        }

        var state = base.map(function (item, index) {
            var previous = saved && saved[index] ? saved[index] : {};
            return {
                x: Number.isFinite(previous.x) ? previous.x : item.x,
                y: Number.isFinite(previous.y) ? previous.y : 0,
                width: Number.isFinite(previous.width) ? previous.width : 100,
                scale: Number.isFinite(previous.scale) ? previous.scale : 100,
                widthPx: item.widthPx
            };
        });

        var style = document.createElement("style");
        style.textContent = [
            "body.card-tuner-active #portfolio-cards-wrapper .portfolio-card{transition:none!important;}",
            "body.card-tuner-active #portfolio-cards-wrapper .portfolio-card.card-tuner-group-selected{outline:1px dashed #00e5ff!important;outline-offset:4px;}",
            "body.card-tuner-active #portfolio-cards-wrapper .portfolio-card.card-tuner-selected{outline:2px solid #f4d35e!important;outline-offset:4px;}",
            "#card-layout-tuner{position:fixed;right:18px;bottom:18px;z-index:100000;width:330px;background:rgba(3,8,17,.96);border:1px solid rgba(212,175,55,.55);box-shadow:0 18px 55px rgba(0,0,0,.65);color:#f7f3e8;font-family:Arial,sans-serif;font-size:12px;border-radius:7px;overflow:hidden;}",
            "#card-layout-tuner *{box-sizing:border-box;letter-spacing:0;}",
            "#card-tuner-head{display:flex;align-items:center;justify-content:space-between;padding:11px 12px;background:#090f19;border-bottom:1px solid rgba(255,255,255,.1);cursor:move;user-select:none;}",
            "#card-tuner-head strong{font-size:12px;color:#f4d35e;}",
            "#card-tuner-body{padding:12px;}",
            "#card-tuner-select{width:100%;padding:8px;background:#111a27;color:white;border:1px solid rgba(255,255,255,.18);border-radius:4px;margin-bottom:11px;}",
            ".card-tuner-group{padding:9px;border:1px solid rgba(255,255,255,.12);border-radius:5px;background:rgba(255,255,255,.025);margin-bottom:11px;}",
            ".card-tuner-group-label{display:block;color:#aeb8c7;margin-bottom:7px;}",
            "#card-tuner-chips,#card-tuner-presets{display:flex;gap:5px;flex-wrap:wrap;}",
            "#card-tuner-presets{margin-top:7px;}",
            ".card-tuner-chip,.card-tuner-preset{min-width:30px;padding:5px 7px;border:1px solid rgba(255,255,255,.17);border-radius:4px;background:#111a27;color:#dce4ee;cursor:pointer;}",
            ".card-tuner-chip.is-active{border-color:#00e5ff;color:#00e5ff;background:rgba(0,229,255,.09);}",
            ".card-tuner-chip.is-current{box-shadow:inset 0 0 0 1px #f4d35e;color:#f4d35e;}",
            ".card-tuner-preset{font-size:10px;flex:1;white-space:nowrap;}",
            ".card-tuner-row{display:grid;grid-template-columns:62px 1fr 54px;gap:8px;align-items:center;margin:9px 0;}",
            ".card-tuner-row input[type=range]{width:100%;accent-color:#d4af37;}",
            ".card-tuner-row input[type=number]{width:54px;padding:5px;background:#111a27;color:white;border:1px solid rgba(255,255,255,.18);border-radius:3px;text-align:right;}",
            ".card-tuner-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px;}",
            ".card-tuner-actions button{padding:8px;border-radius:4px;border:1px solid rgba(255,255,255,.17);background:#121c2a;color:#eef2f7;cursor:pointer;}",
            ".card-tuner-actions button:hover{border-color:#d4af37;color:#f4d35e;}",
            "#card-tuner-copy{grid-column:1/-1;background:#d4af37;color:#05080d;font-weight:700;}",
            "#card-tuner-status{min-height:18px;margin-top:9px;color:#91a0b5;line-height:1.4;}",
            "#card-tuner-minimize{border:0;background:transparent;color:white;font-size:18px;cursor:pointer;}",
            "#card-layout-tuner.is-collapsed #card-tuner-body{display:none;}",
            "#card-layout-tuner.is-collapsed{width:210px;}"
        ].join("");
        document.head.appendChild(style);
        document.body.classList.add("card-tuner-active");

        var panel = document.createElement("aside");
        panel.id = "card-layout-tuner";
        panel.innerHTML = [
            '<div id="card-tuner-head"><strong>Ajustador temporal de cards</strong><button id="card-tuner-minimize" type="button" title="Minimizar">-</button></div>',
            '<div id="card-tuner-body">',
            '<select id="card-tuner-select"></select>',
            '<div class="card-tuner-group">',
            '<span class="card-tuner-group-label">Aplicar cambios simultáneamente a:</span>',
            '<div id="card-tuner-chips"></div>',
            '<div id="card-tuner-presets"><button class="card-tuner-preset" data-group="solo" type="button">Solo actual</button><button class="card-tuner-preset" data-group="top" type="button">Fila superior</button><button class="card-tuner-preset" data-group="bottom" type="button">Fila inferior</button><button class="card-tuner-preset" data-group="all" type="button">Todas</button></div>',
            '</div>',
            '<div class="card-tuner-row"><label for="card-tuner-x">X</label><input id="card-tuner-x" type="range" min="-160" max="180" step="1"><input id="card-tuner-x-number" type="number" min="-160" max="180" step="1"></div>',
            '<div class="card-tuner-row"><label for="card-tuner-y">Y</label><input id="card-tuner-y" type="range" min="-100" max="100" step="1"><input id="card-tuner-y-number" type="number" min="-100" max="100" step="1"></div>',
            '<div class="card-tuner-row"><label for="card-tuner-width">Ancho</label><input id="card-tuner-width" type="range" min="65" max="120" step="1"><input id="card-tuner-width-number" type="number" min="65" max="120" step="1"></div>',
            '<div class="card-tuner-row"><label for="card-tuner-scale">Escala</label><input id="card-tuner-scale" type="range" min="75" max="120" step="1"><input id="card-tuner-scale-number" type="number" min="75" max="120" step="1"></div>',
            '<div class="card-tuner-actions">',
            '<button id="card-tuner-reset-one" type="button">Restaurar selección</button>',
            '<button id="card-tuner-reset-all" type="button">Restaurar todas</button>',
            '<button id="card-tuner-copy" type="button">Copiar valores</button>',
            '<button id="card-tuner-exit" type="button">Salir sin aplicar</button>',
            '<button id="card-tuner-clear" type="button">Borrar prueba guardada</button>',
            '</div>',
            '<div id="card-tuner-status">Los cambios se guardan solo en este navegador.</div>',
            '</div>'
        ].join("");
        document.body.appendChild(panel);

        var select = panel.querySelector("#card-tuner-select");
        labels.forEach(function (label, index) {
            var option = document.createElement("option");
            option.value = String(index);
            option.textContent = label;
            select.appendChild(option);
        });

        var chipContainer = panel.querySelector("#card-tuner-chips");
        labels.forEach(function (label, index) {
            var chip = document.createElement("button");
            chip.type = "button";
            chip.className = "card-tuner-chip";
            chip.dataset.index = String(index);
            chip.textContent = String(index + 1);
            chip.title = label;
            chipContainer.appendChild(chip);
        });

        var controls = {
            x: [panel.querySelector("#card-tuner-x"), panel.querySelector("#card-tuner-x-number")],
            y: [panel.querySelector("#card-tuner-y"), panel.querySelector("#card-tuner-y-number")],
            width: [panel.querySelector("#card-tuner-width"), panel.querySelector("#card-tuner-width-number")],
            scale: [panel.querySelector("#card-tuner-scale"), panel.querySelector("#card-tuner-scale-number")]
        };

        var selectedIndex = 0;
        var selectedIndices = new Set([0]);
        var status = panel.querySelector("#card-tuner-status");

        function save() {
            var serializable = state.map(function (item) {
                return { x: item.x, y: item.y, width: item.width, scale: item.scale };
            });
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
        }

        function applyCard(index) {
            var item = state[index];
            var card = cards[index];
            var widthPx = item.widthPx * (item.width / 100);
            var transform = "translateX(" + item.x + "px) translateY(" + item.y + "px) scale(" + (item.scale / 100) + ")";
            card.style.setProperty("width", widthPx.toFixed(1) + "px", "important");
            card.style.setProperty("transform", transform, "important");
            card.style.setProperty("transform-origin", "center center", "important");
        }

        function applyAll() {
            state.forEach(function (_, index) { applyCard(index); });
        }

        function syncGroupUI() {
            panel.querySelectorAll(".card-tuner-chip").forEach(function (chip) {
                var index = Number(chip.dataset.index);
                chip.classList.toggle("is-active", selectedIndices.has(index));
                chip.classList.toggle("is-current", index === selectedIndex);
            });
        }

        function updateSelection(index, preserveGroup) {
            selectedIndex = index;
            if (!preserveGroup) {
                selectedIndices = new Set([index]);
            } else {
                selectedIndices.add(index);
            }
            select.value = String(index);
            cards.forEach(function (card, cardIndex) {
                card.classList.toggle("card-tuner-selected", cardIndex === index);
                card.classList.toggle("card-tuner-group-selected", selectedIndices.has(cardIndex));
            });
            syncGroupUI();
            Object.keys(controls).forEach(function (key) {
                controls[key][0].value = String(state[index][key]);
                controls[key][1].value = String(state[index][key]);
            });
            status.textContent = selectedIndices.size > 1
                ? selectedIndices.size + " cards seleccionadas. Los controles conservan sus distancias relativas."
                : labels[index] + " seleccionada.";
        }

        function setValue(key, rawValue) {
            var value = Number(rawValue);
            if (!Number.isFinite(value)) return;
            var delta = value - state[selectedIndex][key];
            var min = Number(controls[key][0].min);
            var max = Number(controls[key][0].max);
            selectedIndices.forEach(function (index) {
                var nextValue = state[index][key] + delta;
                state[index][key] = Math.max(min, Math.min(max, nextValue));
                applyCard(index);
            });
            controls[key][0].value = String(state[selectedIndex][key]);
            controls[key][1].value = String(state[selectedIndex][key]);
            save();
            status.textContent = "Cambio aplicado a " + selectedIndices.size + " card" + (selectedIndices.size === 1 ? "" : "s") + ".";
        }

        Object.keys(controls).forEach(function (key) {
            controls[key].forEach(function (input) {
                input.addEventListener("input", function () { setValue(key, input.value); });
                input.addEventListener("change", function () { setValue(key, input.value); });
            });
        });

        select.addEventListener("change", function () {
            updateSelection(Number(select.value), false);
        });

        chipContainer.addEventListener("click", function (event) {
            var chip = event.target.closest(".card-tuner-chip");
            if (!chip) return;
            var index = Number(chip.dataset.index);
            if (selectedIndices.has(index)) {
                if (selectedIndices.size === 1) return;
                selectedIndices.delete(index);
                if (selectedIndex === index) selectedIndex = selectedIndices.values().next().value;
            } else {
                selectedIndices.add(index);
                selectedIndex = index;
            }
            updateSelection(selectedIndex, true);
        });

        panel.querySelector("#card-tuner-presets").addEventListener("click", function (event) {
            var button = event.target.closest(".card-tuner-preset");
            if (!button) return;
            var group = button.dataset.group;
            var indices = group === "top" ? [0, 1, 2]
                : group === "bottom" ? [3, 4, 5]
                : group === "all" ? cards.map(function (_, index) { return index; })
                : [selectedIndex];
            selectedIndices = new Set(indices.filter(function (index) { return index < cards.length; }));
            if (!selectedIndices.has(selectedIndex)) selectedIndex = selectedIndices.values().next().value;
            updateSelection(selectedIndex, true);
        });

        cards.forEach(function (card, index) {
            card.addEventListener("click", function (event) {
                event.preventDefault();
                event.stopImmediatePropagation();
                updateSelection(index, false);
            }, true);
        });

        panel.querySelector("#card-tuner-reset-one").addEventListener("click", function () {
            selectedIndices.forEach(function (index) {
                state[index] = {
                    x: base[index].x,
                    y: 0,
                    width: 100,
                    scale: 100,
                    widthPx: base[index].widthPx
                };
                applyCard(index);
            });
            save();
            updateSelection(selectedIndex, true);
        });

        panel.querySelector("#card-tuner-reset-all").addEventListener("click", function () {
            state = base.map(function (item) {
                return { x: item.x, y: 0, width: 100, scale: 100, widthPx: item.widthPx };
            });
            applyAll();
            save();
            updateSelection(selectedIndex, true);
        });

        panel.querySelector("#card-tuner-clear").addEventListener("click", function () {
            window.localStorage.removeItem(STORAGE_KEY);
            status.textContent = "Prueba guardada eliminada.";
        });

        panel.querySelector("#card-tuner-copy").addEventListener("click", function () {
            var text = state.map(function (item, index) {
                return labels[index] + ": X=" + item.x + "px; Y=" + item.y + "px; Ancho=" + item.width + "%; Escala=" + item.scale + "%";
            }).join("\n");

            function copied() {
                status.textContent = "Valores copiados. Pegalos en el chat de Codex.";
            }

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(copied).catch(function () {
                    window.prompt("Copia estos valores:", text);
                });
            } else {
                window.prompt("Copia estos valores:", text);
            }
        });

        panel.querySelector("#card-tuner-exit").addEventListener("click", function () {
            var next = new URL(window.location.href);
            next.searchParams.delete("cardTuner");
            window.location.href = next.toString();
        });

        panel.querySelector("#card-tuner-minimize").addEventListener("click", function () {
            panel.classList.toggle("is-collapsed");
        });

        var head = panel.querySelector("#card-tuner-head");
        var drag = null;
        head.addEventListener("pointerdown", function (event) {
            if (event.target.closest("button")) return;
            var rect = panel.getBoundingClientRect();
            drag = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
            head.setPointerCapture(event.pointerId);
        });
        head.addEventListener("pointermove", function (event) {
            if (!drag) return;
            var left = Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, event.clientX - drag.dx));
            var top = Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, event.clientY - drag.dy));
            panel.style.left = left + "px";
            panel.style.top = top + "px";
            panel.style.right = "auto";
            panel.style.bottom = "auto";
        });
        head.addEventListener("pointerup", function () { drag = null; });
        head.addEventListener("pointercancel", function () { drag = null; });

        applyAll();
        updateSelection(0, false);
    });
})();
