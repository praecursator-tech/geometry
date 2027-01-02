const state = {
    elements: [],
    canvas: null,
    ctx: null,
    scale: 50,
    minScale: 5,
    maxScale: 500,
    originX: 500,
    originY: 350,
    nextId: 1,
    selectedModelId: null,
    editingElementId: null,
    galleryView: 'genre',
    engineParameters: {},
    enginePreset: {},
    engineOpen: { A: true },
    enginePreview: null,
    animationFrame: null,
    isPanning: false,
    lastPointer: null
};

const colors = ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#ea580c', '#0891b2'];

function formatMath(value) {
    if (value === null || value === undefined) {
        return '';
    }
    const exponentCharacters = {
        '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
        '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
        '-': '⁻', '+': '⁺', '/': '⁄', '.': '·',
        a: 'ᵃ', b: 'ᵇ', d: 'ᵈ', e: 'ᵉ', g: 'ᵍ', i: 'ⁱ', j: 'ʲ',
        k: 'ᵏ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ',
        t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
        θ: 'ᶿ', '₁': '₁', '₂': '₂', '₃': '₃'
    };
    const formatExponent = exponent => {
        const normalized = exponent.replace(/\s/g, '').replace(/−/g, '-');
        const characters = normalized.split('').map(character => exponentCharacters[character]);
        return characters.every(character => character !== undefined)
            ? characters.join('')
            : `^(${exponent})`;
    };
    let text = String(value)
        .replace(/\\Large/g, '')
        .replace(/\\left/g, '')
        .replace(/\\right/g, '')
        .replace(/\\cosh/g, 'cosh')
        .replace(/\\sinh/g, 'sinh')
        .replace(/\\tanh/g, 'tanh')
        .replace(/\\cos/g, 'cos')
        .replace(/\\sin/g, 'sin')
        .replace(/\\tan/g, 'tan')
        .replace(/\\cot/g, 'cot')
        .replace(/\\sec/g, 'sec')
        .replace(/\\exp/g, 'exp')
        .replace(/\\log/g, 'log')
        .replace(/\\ln/g, 'ln')
        .replace(/\\sqrt/g, '√');
    for (let index = 0; index < 3; index += 1) {
        text = text.replace(/\\?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1/$2)');
    }
    text = text
        .replace(/\^\{([^{}]+)\}/g, (match, exponent) => formatExponent(exponent))
        .replace(/\^\(([^()]*)\)/g, (match, exponent) => formatExponent(exponent))
        .replace(/\^(-?\d+)/g, (match, exponent) => formatExponent(exponent))
        .replace(/\^([A-Za-z])/g, (match, exponent) => exponentCharacters[exponent] || match)
        .replace(/\\/g, '')
        .replace(/[{}]/g, '')
        .replace(/[ \t]+/g, ' ')
        .trim();
    return text;
}

document.addEventListener('DOMContentLoaded', initializeApp);

function initializeApp() {
    state.canvas = document.getElementById('geometry-canvas');
    state.ctx = state.canvas.getContext('2d');
    setupEventListeners();
    initializeModelGallery();
    updateElementsList();
    drawCanvas();
}

function setupEventListeners() {
    const addButton = document.getElementById('add-btn');
    const formulaInput = document.getElementById('formula');
    const calculator = document.getElementById('formula-keypad');
    const canvas = state.canvas;
    const zoomInButton = document.getElementById('zoom-in');
    const zoomOutButton = document.getElementById('zoom-out');
    const resetViewButton = document.getElementById('reset-view');

    addButton.addEventListener('click', addFormula);
    formulaInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            addFormula();
        }
    });
    formulaInput.addEventListener('click', showCalculator);
    formulaInput.addEventListener('focus', showCalculator);
    calculator.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) {
            return;
        }
        if (button.dataset.insert) {
            insertIntoCalculator(button.dataset.insert);
        }
        if (button.dataset.action) {
            handleCalculatorAction(button.dataset.action);
        }
    });
    canvas.addEventListener('pointerdown', startPan);
    canvas.addEventListener('pointermove', pan);
    canvas.addEventListener('pointerup', stopPan);
    canvas.addEventListener('pointercancel', stopPan);
    canvas.addEventListener('wheel', zoomWithWheel, { passive: false });
    if (zoomInButton) {
        zoomInButton.addEventListener('click', () => zoomAt(1.25));
    }
    if (zoomOutButton) {
        zoomOutButton.addEventListener('click', () => zoomAt(0.8));
    }
    if (resetViewButton) {
        resetViewButton.addEventListener('click', resetView);
    }
    const closeDocumentationButton = document.getElementById('close-documentation');
    if (closeDocumentationButton) {
        closeDocumentationButton.addEventListener('click', hideModelDocumentation);
    }
    const closeVisualizationButton = document.getElementById('close-model-visualization');
    if (closeVisualizationButton) {
        closeVisualizationButton.addEventListener('click', hideModelVisualization);
    }
    const genreViewButton = document.getElementById('gallery-view-genre');
    const nameViewButton = document.getElementById('gallery-view-name');
    if (genreViewButton) {
        genreViewButton.addEventListener('click', () => setGalleryView('genre'));
    }
    if (nameViewButton) {
        nameViewButton.addEventListener('click', () => setGalleryView('name'));
    }
}

function initializeModelFilters() {
    const api = window.GeometryMacTutor;
    const filters = document.getElementById('model-filters');
    if (!api || !filters) {
        return;
    }
    filters.replaceChildren();
    api.families.forEach(family => {
        const label = document.createElement('label');
        label.className = `family-filter family-${family.id}`;
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = family.id;
        checkbox.checked = true;
        checkbox.addEventListener('change', renderModelGallery);
        const icon = document.createElement('span');
        icon.className = 'family-icon';
        icon.style.color = family.color;
        icon.textContent = family.icon;
        const text = document.createElement('span');
        text.textContent = family.label;
        label.append(checkbox, icon, text);
        filters.append(label);
    });
}

function getSelectedMacTutorFamilies() {
    return Array.from(document.querySelectorAll('#model-filters input[type="checkbox"]:checked')).map(input => input.value);
}

function createBuiltInModelCard(model, variant = false) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'model-card';
    card.dataset.modelId = model.id;
    const icon = document.createElement('canvas');
    icon.width = 64;
    icon.height = 64;
    icon.className = 'model-icon';
    const name = document.createElement('span');
    name.textContent = model.name;
    const category = document.createElement('small');
    category.textContent = variant ? 'Modèle d’origine' : model.category;
    card.append(icon, name, category);
    card.addEventListener('click', () => selectModel(model.id));
    drawModelIcon(icon, model);
    return card;
}

function createMacTutorModelCard(model, variant = false) {
    const api = window.GeometryMacTutor;
    const curve = model.curve;
    const equation = model.equation;
    const family = api.families.find(item => item.id === equation.family);
    const wrapper = document.createElement('div');
    wrapper.className = 'model-card-wrapper';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'model-card mactutor-model-card';
    card.dataset.modelId = model.id;
    const icon = document.createElement('canvas');
    icon.width = 64;
    icon.height = 64;
    icon.className = 'model-icon';
    const name = document.createElement('span');
    name.textContent = curve.name;
    const category = document.createElement('small');
    category.textContent = `${variant ? 'Variante MacTutor' : 'MacTutor'} · ${family ? family.label : equation.family}`;
    card.append(icon, name, category);
    card.addEventListener('click', () => selectModel(model.id));
    const sourceLink = document.createElement('a');
    sourceLink.className = 'model-source';
    sourceLink.href = model.source;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'Source MacTutor';
    wrapper.append(card, sourceLink);
    drawModelIcon(icon, model);
    return wrapper;
}

function createCurveTree(engine, variants, selectedFamilies) {
    const details = document.createElement('details');
    details.className = 'model-tree';
    details.open = true;
    const summary = document.createElement('summary');
    summary.className = 'model-tree-summary';
    const icon = document.createElement('canvas');
    icon.width = 64;
    icon.height = 64;
    icon.className = 'model-icon';
    const title = document.createElement('span');
    title.className = 'model-tree-title';
    title.textContent = engine.name;
    const category = document.createElement('small');
    category.textContent = `Modèle moteur · ${variants.length + 1} variantes`;
    summary.append(icon, title, category);
    const children = document.createElement('div');
    children.className = 'model-tree-children';
    children.append(createBuiltInModelCard(engine, true));
    let visibleVariants = 0;
    variants.forEach(model => {
        if (!selectedFamilies.includes(model.equation.family)) {
            return;
        }
        visibleVariants += 1;
        children.append(createMacTutorModelCard(model, true));
    });
    details.append(summary, children);
    drawModelIcon(icon, engine);
    return { element: details, visibleVariants };
}

function updateModelCardSelection() {
    const selectedId = state.selectedModelId;
    document.querySelectorAll('.model-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.modelId === selectedId);
    });
}

function setGalleryView(view) {
    state.galleryView = view === 'name' ? 'name' : 'genre';
    const genreButton = document.getElementById('gallery-view-genre');
    const nameButton = document.getElementById('gallery-view-name');
    if (genreButton) {
        genreButton.setAttribute('aria-pressed', String(state.galleryView === 'genre'));
    }
    if (nameButton) {
        nameButton.setAttribute('aria-pressed', String(state.galleryView === 'name'));
    }
    const filters = document.getElementById('model-filters');
    if (filters) {
        filters.hidden = state.galleryView === 'genre';
    }
    const nameIndex = document.getElementById('name-index');
    if (nameIndex) {
        nameIndex.hidden = state.galleryView !== 'name';
    }
    const gallery = document.getElementById('model-gallery');
    if (gallery) {
        gallery.hidden = state.galleryView === 'name';
    }
    renderModelGallery();
}

function renderModelGallery() {
    if (state.galleryView === 'genre') {
        const gallery = document.getElementById('model-gallery');
        if (gallery) {
            gallery.hidden = false;
        }
        renderEngineGallery();
        return;
    }
    const gallery = document.getElementById('model-gallery');
    if (gallery) {
        gallery.replaceChildren();
        gallery.hidden = true;
    }
    renderNameIndex();
}

function openEnginePreset(engineId, presetId) {
    const api = window.GeometryCurveEngines;
    if (!api || !api.getEngine(engineId) || !api.getPreset(engineId, presetId)) {
        return;
    }
    state.engineOpen[engineId] = true;
    state.enginePreset[engineId] = presetId;
    state.engineParameters[engineId] = api.getPresetParameters(engineId, presetId);
    setGalleryView('genre');
    selectModel(presetId);
    const card = document.querySelector(`details[data-engine-id="${engineId}"]`);
    if (card && card.scrollIntoView) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function renderNameIndex() {
    const container = document.getElementById('name-index');
    const api = window.GeometryCurveEngines;
    if (!container || !api) {
        return;
    }
    container.replaceChildren();
    const allEntries = api.getFunctionIndex();
    const selectedFamilies = window.GeometryMacTutorModels ? getSelectedMacTutorFamilies() : [];
    const entries = allEntries.filter(entry => entry.kind !== 'mactutor' || selectedFamilies.includes(entry.family));
    const title = document.createElement('h5');
    title.textContent = `Index alphabétique des ${allEntries.length} fonctions`;
    const list = document.createElement('div');
    list.className = 'name-index-list';
    entries.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'name-index-item';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'name-index-link';
        button.textContent = `${entry.name} → ${entry.engineId} · ${entry.engineName}`;
        button.addEventListener('click', () => openEnginePreset(entry.engineId, entry.id));
        const parameters = document.createElement('small');
        const values = api.getPresetParameters(entry.engineId, entry.id);
        parameters.textContent = Object.entries(values)
            .map(([name, value]) => `${name}=${value}`)
            .join(', ');
        const kind = document.createElement('small');
        kind.textContent = entry.kind === 'mactutor' ? 'Preset MacTutor' : 'Modèle interactif';
        item.append(button, parameters, kind);
        const formula = window.GeometryModels.getFormula(entry.id);
        if (formula) {
            const equation = document.createElement('small');
            equation.className = 'name-index-formula';
            equation.textContent = formatMath(formula);
            item.append(equation);
        }
        if (entry.memberships.length > 1) {
            const memberships = document.createElement('small');
            memberships.textContent = `Moteurs : ${entry.memberships.join(', ')}`;
            item.append(memberships);
        }
        if (entry.source) {
            const source = document.createElement('a');
            source.href = entry.source;
            source.target = '_blank';
            source.rel = 'noopener noreferrer';
            source.textContent = 'MacTutor · CC BY-SA 4.0';
            item.append(source);
        }
        list.append(item);
    });
    container.append(title, list);
    const count = document.getElementById('model-gallery-count');
    if (count) {
        count.textContent = `${entries.length} fonctions affichées · ${allEntries.length} fonctions au total`;
    }
    const empty = document.getElementById('model-gallery-empty');
    if (empty) {
        empty.hidden = entries.length > 0;
    }
}

function getEngineValues(engine) {
    const api = window.GeometryCurveEngines;
    const presetId = state.enginePreset[engine.id] || engine.presets[0].id;
    return state.engineParameters[engine.id] || api.getPresetParameters(engine.id, presetId);
}

function substituteEquationParameters(formula, values) {
    let text = formula || '';
    const functionNames = new Set([
        'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'sqrt', 'abs',
        'exp', 'floor', 'ceil', 'round', 'pow', 'cosh', 'sinh', 'tanh', 'max', 'min'
    ]);
    Object.entries(values || {}).forEach(([name, value]) => {
        const asciiName = name.replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
        const subscriptDigits = '₀₁₂₃₄₅₆₇₈₉';
        const variants = new Set([
            name,
            asciiName,
            asciiName.replace(/[0-9]/g, digit => subscriptDigits[Number(digit)])
        ]);
        const greekNames = { delta: 'δ', theta: 'θ', phi: 'φ', pi: 'π', lambda: 'λ', mu: 'μ', sigma: 'σ' };
        if (greekNames[asciiName]) {
            variants.add(greekNames[asciiName]);
        }
        variants.forEach(variant => {
            const escaped = variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const expression = new RegExp(`(^|[^A-Za-z_])${escaped}(?=$|[^A-Za-z0-9_]|[txyθ])`, 'g');
            text = text.replace(expression, (match, prefix, offset, whole) => {
                const parameterStart = offset + prefix.length;
                const beforeWord = (whole.slice(0, parameterStart).match(/([A-Za-z_]+)$/) || [])[1] || '';
                const afterWord = (whole.slice(parameterStart + variant.length).match(/^[A-Za-z_]+/) || [])[0] || '';
                if (functionNames.has(`${beforeWord}${variant}${afterWord}`)) {
                    return match;
                }
                const numericValue = Number(value);
                if (!Number.isFinite(numericValue)) {
                    return match;
                }
                const numeric = formatNumber(numericValue);
                const before = whole.slice(0, parameterStart).trimEnd();
                const wrapped = /\d$/.test(before) || (numericValue < 0 && /[-+]$/.test(before))
                    ? `(${numeric})`
                    : numeric;
                return `${prefix}${wrapped}`;
            });
        });
    });
    return text;
}

function updateEngineEquation(engine) {
    const element = document.querySelector(`[data-engine-equation="${engine.id}"]`);
    if (!element) {
        return;
    }
    const api = window.GeometryCurveEngines;
    const presetId = state.enginePreset[engine.id] || engine.presets[0].id;
    const values = getEngineValues(engine);
    const equation = api.getEngineEquation(engine.id, presetId, values);
    element.textContent = equation
        ? `Équation tracée : ${formatMath(substituteEquationParameters(equation, values))}`
        : 'Équation générique du moteur.';
}

function drawEnginePreview(canvas, engine) {
    const api = window.GeometryCurveEngines;
    const presetId = state.enginePreset[engine.id] || engine.presets[0].id;
    const points = api.sampleEngine(engine.id, getEngineValues(engine), 180, presetId);
    drawPointsIcon(canvas, points);
}

function updateEnginePreset(engine, preset) {
    const api = window.GeometryCurveEngines;
    state.enginePreset[engine.id] = preset.id;
    state.engineParameters[engine.id] = api.getPresetParameters(engine.id, preset.id);
    const values = state.engineParameters[engine.id];
    document.querySelectorAll(`input[data-engine-id="${engine.id}"]`).forEach(input => {
        const value = values[input.dataset.engineParameter];
        if (value === undefined) {
            return;
        }
        input.value = value;
        const output = input.parentNode && input.parentNode.querySelector('output');
        if (output) {
            output.textContent = formatNumber(Number(value));
        }
    });
    const preview = document.querySelector(`canvas[data-engine-preview="${engine.id}"]`);
    if (preview) {
        drawEnginePreview(preview, engine);
    }
    updateEngineEquation(engine);
}

function renderEngineGallery() {
    const gallery = document.getElementById('model-gallery');
    const api = window.GeometryCurveEngines;
    if (!gallery || !api) {
        return;
    }
    gallery.replaceChildren();
    api.engines.forEach(engine => {
        const details = document.createElement('details');
        details.className = 'engine-card';
        details.dataset.engineId = engine.id;
        details.open = Boolean(state.engineOpen[engine.id]);
        details.addEventListener('toggle', () => {
            state.engineOpen[engine.id] = details.open;
        });
        const summary = document.createElement('summary');
        summary.className = 'engine-summary';
        const title = document.createElement('span');
        title.textContent = `Moteur ${engine.id} — ${engine.name}`;
        const count = document.createElement('small');
        count.textContent = `${engine.presets.length} presets`;
        summary.append(title, count);
        const content = document.createElement('div');
        content.className = 'engine-content';
        const description = document.createElement('p');
        description.textContent = engine.description;
        const equation = document.createElement('p');
        equation.className = 'engine-equation';
        equation.dataset.engineEquation = engine.id;
        const preview = document.createElement('canvas');
        preview.width = 320;
        preview.height = 180;
        preview.className = 'engine-preview';
        preview.dataset.enginePreview = engine.id;
        const presetId = state.enginePreset[engine.id] || engine.presets[0].id;
        state.enginePreset[engine.id] = presetId;
        if (!state.engineParameters[engine.id]) {
            state.engineParameters[engine.id] = api.getPresetParameters(engine.id, presetId);
        }
        const fields = document.createElement('div');
        fields.className = 'model-parameter-fields';
        engine.parameters.forEach(definition => {
            const label = document.createElement('label');
            label.textContent = definition.label;
            const { input, output } = createParameterSlider(definition, state.engineParameters[engine.id][definition.name] ?? definition.value, () => {
                state.engineParameters[engine.id][definition.name] = Number(input.value);
                drawEnginePreview(preview, engine);
                updateEngineEquation(engine);
            });
            input.dataset.engineId = engine.id;
            input.dataset.engineParameter = definition.name;
            label.append(input, output);
            fields.append(label);
        });
        const presetList = document.createElement('div');
        presetList.className = 'engine-preset-list';
        engine.presets.forEach(preset => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'engine-preset-button';
            button.textContent = preset.name;
            button.addEventListener('click', () => {
                updateEnginePreset(engine, preset);
                selectModel(preset.id);
            });
            presetList.append(button);
        });
        const actions = document.createElement('div');
        actions.className = 'calculator-actions';
        const traceButton = document.createElement('button');
        traceButton.type = 'button';
        traceButton.textContent = 'Tracer le preset';
        traceButton.addEventListener('click', () => {
            const selectedPreset = state.enginePreset[engine.id] || engine.presets[0].id;
            selectModel(selectedPreset);
            addSelectedModel();
        });
        actions.append(traceButton);
        if (['A', 'B', 'G'].includes(engine.id)) {
            const animateButton = document.createElement('button');
            animateButton.type = 'button';
            animateButton.textContent = 'Animer la transition';
            animateButton.addEventListener('click', () => animateEngine(engine));
            actions.append(animateButton);
        }
        content.append(description, equation, preview, fields, presetList, actions);
        details.append(summary, content);
        gallery.append(details);
        drawEnginePreview(preview, engine);
        updateEngineEquation(engine);
    });
    const count = document.getElementById('model-gallery-count');
    if (count) {
        count.textContent = `${api.engines.length} moteurs · ${api.stats.macTutorPresets} presets MacTutor · ${api.stats.interactiveModels} modèles interactifs`;
    }
    const empty = document.getElementById('model-gallery-empty');
    if (empty) {
        empty.hidden = true;
    }
    updateModelCardSelection();
}

function animateEngine(engine) {
    const api = window.GeometryCurveEngines;
    const sequence = engine.id === 'A'
        ? ['mactutor-Astroid', 'mactutor-Tricuspoid', 'mactutor-Nephroid']
        : [engine.presets[0].id, engine.presets[1] ? engine.presets[1].id : engine.presets[0].id];
    const request = typeof requestAnimationFrame === 'function'
        ? callback => requestAnimationFrame(callback)
        : callback => setTimeout(() => callback(Date.now()), 16);
    let segment = 0;
    let started = null;
    const step = timestamp => {
        if (started === null) {
            started = timestamp;
        }
        const progress = Math.min(1, (timestamp - started) / 1200);
        const from = sequence[segment];
        const to = sequence[segment + 1] || sequence[segment];
        const values = api.interpolateParameters(engine.id, from, to, progress);
        state.enginePreset[engine.id] = to;
        state.engineParameters[engine.id] = values;
        document.querySelectorAll(`input[data-engine-id="${engine.id}"]`).forEach(input => {
            const value = values[input.dataset.engineParameter];
            if (value === undefined) {
                return;
            }
            input.value = value;
            const output = input.parentNode && input.parentNode.querySelector('output');
            if (output) {
                output.textContent = formatNumber(Number(value));
            }
        });
        state.enginePreview = {
            points: api.sampleEngine(engine.id, values, 500, to),
            color: '#ea580c'
        };
        drawCanvas();
        updateEngineEquation(engine);
        if (progress < 1) {
            state.animationFrame = request(step);
        } else if (segment < sequence.length - 2) {
            segment += 1;
            started = null;
            state.animationFrame = request(step);
        } else {
            state.animationFrame = null;
        }
    };
    state.animationFrame = request(step);
}

function renderNameGallery() {
    const gallery = document.getElementById('model-gallery');
    const modelsApi = window.GeometryModels;
    const macTutorModelsApi = window.GeometryMacTutorModels;
    if (!gallery || !modelsApi) {
        return;
    }
    const selectedFamilies = macTutorModelsApi ? getSelectedMacTutorFamilies() : [];
    const curveTrees = macTutorModelsApi ? macTutorModelsApi.curveTrees : {};
    gallery.replaceChildren();
    let visibleMacTutorCurves = 0;
    modelsApi.models.forEach(model => {
        const variants = curveTrees[model.id];
        if (variants) {
            const tree = createCurveTree(model, variants, selectedFamilies);
            visibleMacTutorCurves += tree.visibleVariants;
            gallery.append(tree.element);
            return;
        }
        gallery.append(createBuiltInModelCard(model));
    });
    if (macTutorModelsApi) {
        macTutorModelsApi.models.forEach(model => {
            if (model.engineId || !selectedFamilies.includes(model.equation.family)) {
                return;
            }
            visibleMacTutorCurves += 1;
            gallery.append(createMacTutorModelCard(model));
        });
    }
    const count = document.getElementById('model-gallery-count');
    if (count) {
        count.textContent = `${modelsApi.models.length + visibleMacTutorCurves} modèles traçables · ${visibleMacTutorCurves} variantes MacTutor`;
    }
    const empty = document.getElementById('model-gallery-empty');
    if (empty) {
        empty.hidden = !macTutorModelsApi || visibleMacTutorCurves > 0;
    }
    updateModelCardSelection();
}

function initializeModelGallery() {
    const gallery = document.getElementById('model-gallery');
    if (!gallery || !window.GeometryModels) {
        return;
    }
    initializeModelFilters();
    setGalleryView(state.galleryView);
}

function createMacTutorEquationBlock(equation) {
    const api = window.GeometryMacTutor;
    const block = document.createElement('div');
    block.className = `mactutor-equation family-${equation.family}`;
    const meta = document.createElement('div');
    meta.className = 'mactutor-equation-meta';
    const label = document.createElement('span');
    label.className = 'mactutor-equation-label';
    label.textContent = equation.label;
    const family = api.families.find(item => item.id === equation.family);
    const badge = document.createElement('span');
    badge.className = 'mactutor-family-badge';
    badge.style.color = family ? family.color : '#64748b';
    badge.textContent = family ? family.label : equation.family;
    meta.append(label, badge);
    block.append(meta);
    if (equation.tex.length) {
        const code = document.createElement('code');
        code.textContent = formatMath(equation.tex.join(', '));
        block.append(code);
    } else {
        const note = document.createElement('p');
        note.textContent = 'Aucune équation affichée sur cette fiche.';
        block.append(note);
    }
    return block;
}

function selectMacTutorModel(id) {
    selectModel(`mactutor-${id}`);
}

function drawPointsIcon(canvas, points) {
    const context = canvas.getContext('2d');
    const finitePoints = points.filter(Boolean);
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!finitePoints.length) {
        return;
    }
    const xs = finitePoints.map(point => point.x);
    const ys = finitePoints.map(point => point.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(maxX - minX, 1e-6);
    const spanY = Math.max(maxY - minY, 1e-6);
    const scale = Math.min((canvas.width - 8) / spanX, (canvas.height - 8) / spanY);
    const xOffset = (canvas.width - spanX * scale) / 2;
    const yOffset = (canvas.height - spanY * scale) / 2;
    context.strokeStyle = '#2563eb';
    context.lineWidth = 1.5;
    context.beginPath();
    let previous = false;
    points.forEach(point => {
        if (!point) {
            previous = false;
            return;
        }
        const x = xOffset + (point.x - minX) * scale;
        const y = canvas.height - yOffset - (point.y - minY) * scale;
        if (previous) {
            context.lineTo(x, y);
        } else {
            context.moveTo(x, y);
        }
        previous = true;
    });
    context.stroke();
}

function drawModelIcon(canvas, model, overrides = {}) {
    drawPointsIcon(canvas, window.GeometryModels.sampleModel(model.id, overrides, 180));
}

function createParameterSlider(definition, currentValue, onInput, onChange = onInput) {
    const input = document.createElement('input');
    input.type = 'range';
    input.name = definition.name;
    input.min = definition.min;
    input.max = definition.max;
    input.step = definition.step;
    input.value = Math.min(definition.max, Math.max(definition.min, currentValue));
    const output = document.createElement('output');
    output.className = 'model-parameter-value';
    output.textContent = formatNumber(Number(input.value));
    input.addEventListener('input', () => {
        output.textContent = formatNumber(Number(input.value));
        onInput();
    });
    input.addEventListener('change', onChange);
    return { input, output };
}

function showModelDocumentation(id) {
    const panel = document.getElementById('model-documentation');
    const content = document.getElementById('documentation-content');
    if (!panel || !content || !window.GeometryModels) {
        return;
    }
    const documentation = window.GeometryModels.getDocumentation(id);
    content.replaceChildren();
    [
        ['Histoire', documentation.history],
        ['Découverte', documentation.discovery],
        ['Premières applications', documentation.applications]
    ].forEach(([title, text]) => {
        const heading = document.createElement('h4');
        heading.textContent = title;
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        content.append(heading, paragraph);
    });
    panel.hidden = false;
}

function hideModelDocumentation() {
    const panel = document.getElementById('model-documentation');
    if (panel) {
        panel.hidden = true;
    }
}

function hideModelVisualization() {
    const panel = document.getElementById('model-visualization');
    if (panel) {
        panel.hidden = true;
    }
}

function updateModelVisualization(model = null, values = null) {
    if (!state.selectedModelId) {
        return;
    }
    const selectedModel = model || window.GeometryModels.getModel(state.selectedModelId);
    if (!selectedModel) {
        return;
    }
    const panel = document.getElementById('model-visualization');
    const canvas = document.getElementById('model-preview');
    const equationElement = document.getElementById('model-effective-equation');
    if (!panel || !canvas || !equationElement) {
        return;
    }
    const currentValues = values || getSelectedModelParameters();
    drawPointsIcon(canvas, window.GeometryModels.sampleModel(selectedModel.id, currentValues, 500));
    const sourceFormula = window.GeometryModels.getFormula(selectedModel.id)
        || (selectedModel.equation && selectedModel.equation.tex.join(', '))
        || '';
    const parametricFormula = window.GeometryModels.getParametricFormula(selectedModel.id);
    const formula = parametricFormula || sourceFormula;
    const equationLabel = parametricFormula
        ? 'Équation paramétrique'
        : selectedModel.variable === 'x, y' ? 'Équation implicite' : 'Équation du modèle';
    equationElement.textContent = formula
        ? `${selectedModel.name} — ${equationLabel} avec les paramètres actuels : ${formatMath(substituteEquationParameters(formula, currentValues))}`
        : `${selectedModel.name} — aucune équation paramétrique disponible sur cette fiche.`;
    panel.hidden = false;
}

function selectModel(id, parameters = null, elementId = null) {
    const model = window.GeometryModels.getModel(id);
    if (!model) {
        return;
    }
    state.enginePreview = null;
    state.selectedModelId = model.id;
    state.editingElementId = elementId;
    updateModelCardSelection();
    const container = document.getElementById('model-parameters');
    container.replaceChildren();
    container.hidden = false;
    const title = document.createElement('h4');
    title.textContent = model.name;
    const variable = document.createElement('p');
    variable.className = 'model-variable';
    variable.textContent = `Variable liée : ${model.variable}`;
    const formulaReminder = document.createElement('span');
    formulaReminder.className = 'model-formula-reminder';
    formulaReminder.textContent = formatMath(
        window.GeometryModels.getParametricFormula(model.id) || window.GeometryModels.getFormula(model.id)
    );
    variable.appendChild(formulaReminder);
    const fields = document.createElement('div');
    fields.className = 'model-parameter-fields';
    const values = parameters || window.GeometryModels.parameterDefaults(model);
    model.parameters.forEach(definition => {
        const label = document.createElement('label');
        label.textContent = definition.label;
        const currentValue = values[definition.name] ?? definition.value;
        const { input, output } = createParameterSlider(definition, currentValue, () => {
            updateSelectedModelIcon();
            updateEditedModel(400);
        }, () => updateEditedModel(1200));
        label.append(input, output);
        fields.appendChild(label);
    });
    const actions = document.createElement('div');
    actions.className = 'calculator-actions';
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.textContent = elementId ? 'Mettre à jour le modèle' : 'Tracer le modèle';
    addButton.addEventListener('click', addSelectedModel);
    actions.appendChild(addButton);
    container.append(title, variable, fields, actions);
    if (model.curve) {
        const equations = document.createElement('div');
        equations.className = 'mactutor-equations';
        equations.append(createMacTutorEquationBlock(model.equation));
        container.append(equations);
        const sourceLink = document.createElement('a');
        sourceLink.className = 'model-source';
        sourceLink.href = model.source;
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener noreferrer';
        sourceLink.textContent = 'Source MacTutor';
        container.append(sourceLink);
    }
    if (elementId && container.scrollIntoView) {
        container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    updateSelectedModelIcon();
    showModelDocumentation(id);
}

function getSelectedModelParameters() {
    const values = {};
    document.querySelectorAll('#model-parameters input[name]').forEach(input => {
        values[input.name] = Number(input.value);
    });
    return values;
}

function updateSelectedModelIcon() {
    if (!state.selectedModelId) {
        return;
    }
    const model = window.GeometryModels.getModel(state.selectedModelId);
    if (!model) {
        return;
    }
    const values = getSelectedModelParameters();
    updateModelVisualization(model, values);
    const card = document.querySelector(`.model-card[data-model-id="${state.selectedModelId}"]`);
    if (card) {
        drawModelIcon(card.querySelector('canvas'), model, values);
    }
}

function updateEditedModel(resolution = 1200) {
    if (!state.editingElementId) {
        return;
    }
    const element = state.elements.find(item => item.id === state.editingElementId);
    if (!element) {
        return;
    }
    const parameters = getSelectedModelParameters();
    element.parameters = parameters;
    element.points = window.GeometryModels.sampleModel(element.modelId, parameters, resolution);
    drawCanvas();
}

function addSelectedModel() {
    const model = window.GeometryModels.getModel(state.selectedModelId);
    if (!model) {
        return;
    }
    const result = document.getElementById('calculator-result');
    if (state.editingElementId) {
        updateEditedModel(1200);
        if (result) {
            result.textContent = 'Modèle mis à jour.';
        }
        return;
    }
    const parameters = getSelectedModelParameters();
    const points = window.GeometryModels.sampleModel(model.id, parameters, 1200);
    const element = createElement('model', model.name, {
        modelId: model.id,
        parameters,
        points,
        variable: model.variable,
        description: window.GeometryModels.getParametricFormula(model.id) || window.GeometryModels.getFormula(model.id)
    });
    state.elements.push(element);
    updateElementsList();
    drawCanvas();
    if (result) {
        result.textContent = 'Modèle ajouté au canevas.';
    }
}

function showCalculator() {
    const panel = document.getElementById('formula-keypad');
    if (!panel) {
        return;
    }
    panel.hidden = false;
    document.getElementById('formula').setAttribute('aria-expanded', 'true');
}

function hideCalculator() {
    const panel = document.getElementById('formula-keypad');
    if (!panel) {
        return;
    }
    panel.hidden = true;
    document.getElementById('formula').setAttribute('aria-expanded', 'false');
}

function addFormula() {
    const formulaInput = document.getElementById('formula');
    const errorElement = document.getElementById('form-error');
    const formula = formulaInput.value.trim();
    errorElement.textContent = '';
    if (!formula) {
        errorElement.textContent = 'Saisissez une fonction ou un élément géométrique.';
        return false;
    }
    try {
        const element = parseFormula(formula);
        state.elements.push(element);
        formulaInput.value = '';
        updateElementsList();
        drawCanvas();
        return true;
    } catch (error) {
        errorElement.textContent = error.message;
        return false;
    }
}

function createElement(type, formula, properties = {}) {
    const id = state.nextId;
    state.nextId += 1;
    return {
        id,
        type,
        formula,
        color: colors[(id - 1) % colors.length],
        ...properties
    };
}

function parseFormula(formula) {
    const source = String(formula).trim();
    if (!source) {
        throw new Error('Expression vide.');
    }

    if (source.startsWith('(') && source.endsWith(')')) {
        const args = splitTopLevel(source.slice(1, -1));
        if (args.length === 2) {
            return createElement('point', source, {
                x: parseNumericArgument(args[0]),
                y: parseNumericArgument(args[1])
            });
        }
    }

    const circleMatch = source.match(/^cercle\s*\((.*)\)$/i);
    if (circleMatch) {
        const args = splitTopLevel(circleMatch[1]);
        if (args.length !== 3) {
            throw new Error('Un cercle attend trois paramètres : cercle(cx, cy, r).');
        }
        const radius = parseNumericArgument(args[2]);
        if (radius < 0) {
            throw new Error('Le rayon d’un cercle doit être positif.');
        }
        return createElement('circle', source, {
            cx: parseNumericArgument(args[0]),
            cy: parseNumericArgument(args[1]),
            r: radius
        });
    }

    const normalized = source.replace(/²/g, '^2').replace(/\s+/g, '');
    const originCircleMatch = normalized.match(/^x\^2\+y\^2=(.+)$/i);
    if (originCircleMatch) {
        const radiusSquared = parseNumericArgument(originCircleMatch[1]);
        if (radiusSquared < 0) {
            throw new Error('Le membre de droite d’un cercle doit être positif.');
        }
        return createElement('circle', source, {
            cx: 0,
            cy: 0,
            r: Math.sqrt(radiusSquared)
        });
    }

    const inverseIdentityMatch = source.match(/^x\s*=\s*y$/i);
    if (inverseIdentityMatch) {
        const compiled = window.GeometryExpression.compile('x');
        return createElement('function', source, {
            expression: 'x',
            evaluate: compiled.evaluate,
            hasVariable: compiled.hasVariable
        });
    }

    const verticalLineMatch = source.match(/^x\s*=\s*(.+)$/i);
    if (verticalLineMatch) {
        return createElement('vline', source, {
            x: parseNumericArgument(verticalLineMatch[1])
        });
    }

    const functionMatch = source.match(/^(?:y|f\s*\(\s*x\s*\))\s*=\s*(.+)$/i);
    const expression = functionMatch ? functionMatch[1] : source;
    const compiled = window.GeometryExpression.compile(expression);
    return createElement('function', source, {
        expression,
        evaluate: compiled.evaluate,
        hasVariable: compiled.hasVariable
    });
}

function splitTopLevel(input) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < input.length; index += 1) {
        const char = input[index];
        if (char === '(') {
            depth += 1;
        } else if (char === ')') {
            depth -= 1;
            if (depth < 0) {
                throw new Error('Parenthèses déséquilibrées.');
            }
        } else if (char === ',' && depth === 0) {
            parts.push(input.slice(start, index).trim());
            start = index + 1;
        }
    }
    if (depth !== 0) {
        throw new Error('Parenthèses déséquilibrées.');
    }
    parts.push(input.slice(start).trim());
    if (parts.some(part => !part)) {
        throw new Error('Argument vide.');
    }
    return parts;
}

function parseNumericArgument(expression) {
    const compiled = window.GeometryExpression.compile(expression);
    if (compiled.hasVariable) {
        throw new Error('Une valeur numérique est attendue.');
    }
    const value = compiled.evaluate(0);
    if (!Number.isFinite(value)) {
        throw new Error('La valeur numérique est invalide.');
    }
    return value;
}

function getElementLabel(element) {
    return element.description
        ? `${formatMath(element.formula)} — ${formatMath(element.description)}`
        : formatMath(element.formula);
}

function updateElementsList() {
    const elementsList = document.getElementById('elements');
    elementsList.replaceChildren();
    if (!state.elements.length) {
        const emptyItem = document.createElement('li');
        emptyItem.className = 'empty';
        emptyItem.textContent = 'Aucun élément';
        elementsList.appendChild(emptyItem);
        return;
    }
    state.elements.forEach(element => {
        const item = document.createElement('li');
        const label = document.createElement('span');
        label.className = 'element-label';
        label.style.color = element.color;
        const name = document.createElement('span');
        name.className = 'element-name';
        name.textContent = formatMath(element.formula);
        label.append(name);
        if (element.description) {
            const description = document.createElement('span');
            description.className = 'element-formula';
            description.textContent = formatMath(element.description);
            label.append(description);
        }
        if (element.type === 'model') {
            const editModel = () => selectModel(element.modelId, element.parameters, element.id);
            label.classList.add('model-link');
            label.tabIndex = 0;
            label.setAttribute('role', 'button');
            label.setAttribute('aria-label', `Modifier ${getElementLabel(element)}`);
            label.addEventListener('click', editModel);
            label.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    editModel();
                }
            });
        }
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = '×';
        deleteButton.setAttribute('aria-label', `Supprimer ${getElementLabel(element)}`);
        deleteButton.addEventListener('click', () => removeElement(element.id));
        item.append(label, deleteButton);
        elementsList.appendChild(item);
    });
}

function removeElement(id) {
    if (state.editingElementId === id) {
        state.editingElementId = null;
    }
    state.elements = state.elements.filter(element => element.id !== id);
    updateElementsList();
    drawCanvas();
}

function drawCanvas() {
    const ctx = state.ctx;
    const canvas = state.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width, canvas.height);
    drawAxes(ctx, canvas.width, canvas.height);
    state.elements.filter(element => element.type === 'function').forEach(element => drawElement(ctx, element));
    state.elements.filter(element => element.type !== 'function').forEach(element => drawElement(ctx, element));
    if (state.enginePreview) {
        drawModel(ctx, { points: state.enginePreview.points, color: state.enginePreview.color });
    }
}

function getGridStep() {
    const target = 50 / state.scale;
    const exponent = Math.floor(Math.log10(target));
    const fraction = target / Math.pow(10, exponent);
    let niceFraction = 10;
    if (fraction <= 1) {
        niceFraction = 1;
    } else if (fraction <= 2) {
        niceFraction = 2;
    } else if (fraction <= 5) {
        niceFraction = 5;
    }
    return niceFraction * Math.pow(10, exponent);
}

function getVisibleTicks(min, max, step) {
    const ticks = [];
    const first = Math.ceil(min / step);
    const last = Math.floor(max / step);
    for (let index = first; index <= last && ticks.length < 200; index += 1) {
        ticks.push({ index, value: index * step });
    }
    return ticks;
}

function formatTick(value, step) {
    const decimals = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step))));
    return String(Number(value.toFixed(decimals)));
}

function drawGrid(ctx, width, height) {
    const step = getGridStep();
    const xTicks = getVisibleTicks(toMathX(0), toMathX(width), step);
    const yTicks = getVisibleTicks(toMathY(height), toMathY(0), step);
    ctx.strokeStyle = '#edf0f2';
    ctx.lineWidth = 1;
    xTicks.forEach(({ value }) => {
        const x = toCanvasX(value);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    });
    yTicks.forEach(({ value }) => {
        const y = toCanvasY(value);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    });
}

function drawAxes(ctx, width, height) {
    const step = getGridStep();
    const xTicks = getVisibleTicks(toMathX(0), toMathX(width), step);
    const yTicks = getVisibleTicks(toMathY(height), toMathY(0), step);
    const xAxisVisible = state.originY >= 0 && state.originY <= height;
    const yAxisVisible = state.originX >= 0 && state.originX <= width;
    ctx.save();
    ctx.strokeStyle = '#4a5568';
    ctx.fillStyle = '#4a5568';
    ctx.lineWidth = 1.5;
    if (xAxisVisible) {
        ctx.beginPath();
        ctx.moveTo(0, state.originY);
        ctx.lineTo(width, state.originY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(width - 10, state.originY - 5);
        ctx.lineTo(width, state.originY);
        ctx.lineTo(width - 10, state.originY + 5);
        ctx.fill();
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText('x', width - 8, state.originY - 10);
    }
    if (yAxisVisible) {
        ctx.beginPath();
        ctx.moveTo(state.originX, 0);
        ctx.lineTo(state.originX, height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(state.originX - 5, 10);
        ctx.lineTo(state.originX, 0);
        ctx.lineTo(state.originX + 5, 10);
        ctx.fill();
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('y', state.originX + 10, 18);
    }
    ctx.font = '10px Arial';
    ctx.fillStyle = '#718096';
    if (xAxisVisible) {
        ctx.textAlign = 'center';
        xTicks.forEach(({ index, value }) => {
            if (index === 0) {
                return;
            }
            const x = toCanvasX(value);
            ctx.beginPath();
            ctx.moveTo(x, state.originY - 3);
            ctx.lineTo(x, state.originY + 3);
            ctx.stroke();
            ctx.fillText(formatTick(value, step), x, state.originY + 16);
        });
    }
    if (yAxisVisible) {
        yTicks.forEach(({ index, value }) => {
            if (index === 0) {
                return;
            }
            const y = toCanvasY(value);
            ctx.beginPath();
            ctx.moveTo(state.originX - 3, y);
            ctx.lineTo(state.originX + 3, y);
            ctx.stroke();
            ctx.textAlign = 'left';
            ctx.fillText(formatTick(value, step), state.originX + 7, y + 3);
        });
    }
    if (xAxisVisible && yAxisVisible) {
        ctx.textAlign = 'right';
        ctx.fillText('0', state.originX - 7, state.originY + 14);
    }
    ctx.restore();
}

function toMathX(canvasX) {
    return (canvasX - state.originX) / state.scale;
}

function toMathY(canvasY) {
    return (state.originY - canvasY) / state.scale;
}

function toCanvasX(mathX) {
    return state.originX + mathX * state.scale;
}

function toCanvasY(mathY) {
    return state.originY - mathY * state.scale;
}

function getCanvasPoint(event) {
    const rect = state.canvas.getBoundingClientRect();
    const scaleX = rect.width ? state.canvas.width / rect.width : 1;
    const scaleY = rect.height ? state.canvas.height / rect.height : 1;
    return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
    };
}

function startPan(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
        return;
    }
    event.preventDefault();
    state.isPanning = true;
    state.lastPointer = getCanvasPoint(event);
    state.canvas.style.cursor = 'grabbing';
    if (state.canvas.setPointerCapture) {
        state.canvas.setPointerCapture(event.pointerId);
    }
}

function pan(event) {
    if (!state.isPanning) {
        return;
    }
    event.preventDefault();
    const point = getCanvasPoint(event);
    const previous = state.lastPointer;
    state.lastPointer = point;
    panBy(point.x - previous.x, point.y - previous.y);
}

function stopPan(event) {
    if (!state.isPanning) {
        return;
    }
    state.isPanning = false;
    state.lastPointer = null;
    state.canvas.style.cursor = 'grab';
    if (state.canvas.hasPointerCapture && state.canvas.hasPointerCapture(event.pointerId)) {
        state.canvas.releasePointerCapture(event.pointerId);
    }
}

function panBy(deltaX, deltaY) {
    state.originX += deltaX;
    state.originY += deltaY;
    drawCanvas();
}

function zoomAt(factor, point = { x: state.canvas.width / 2, y: state.canvas.height / 2 }) {
    const nextScale = Math.min(state.maxScale, Math.max(state.minScale, state.scale * factor));
    if (nextScale === state.scale) {
        return;
    }
    const mathX = toMathX(point.x);
    const mathY = toMathY(point.y);
    state.scale = nextScale;
    state.originX = point.x - mathX * nextScale;
    state.originY = point.y + mathY * nextScale;
    drawCanvas();
}

function zoomWithWheel(event) {
    event.preventDefault();
    const factor = Math.max(0.5, Math.min(2, Math.exp(-event.deltaY * 0.001)));
    zoomAt(factor, getCanvasPoint(event));
}

function resetView() {
    state.scale = 50;
    state.originX = state.canvas.width / 2;
    state.originY = state.canvas.height / 2;
    state.isPanning = false;
    state.lastPointer = null;
    drawCanvas();
}

function drawElement(ctx, element) {
    switch (element.type) {
        case 'point':
            drawPoint(ctx, element);
            break;
        case 'circle':
            drawCircle(ctx, element);
            break;
        case 'vline':
            drawVerticalLine(ctx, element);
            break;
        case 'function':
            drawFunction(ctx, element);
            break;
        case 'model':
            drawModel(ctx, element);
            break;
    }
}

function drawPoint(ctx, point) {
    const x = toCanvasX(point.x);
    const y = toCanvasY(point.y);
    ctx.fillStyle = point.color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.font = '12px Arial';
    ctx.fillText(`(${point.x}, ${point.y})`, x + 10, y - 10);
}

function drawCircle(ctx, circle) {
    const x = toCanvasX(circle.cx);
    const y = toCanvasY(circle.cy);
    const radius = circle.r * state.scale;
    ctx.strokeStyle = circle.color;
    ctx.fillStyle = circle.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fill();
}

function drawVerticalLine(ctx, line) {
    const x = toCanvasX(line.x);
    ctx.strokeStyle = line.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, state.canvas.height);
    ctx.stroke();
}

function drawFunction(ctx, element) {
    const width = state.canvas.width;
    const height = state.canvas.height;
    const maximumJump = height * 2;
    let previous = null;
    ctx.save();
    ctx.strokeStyle = element.color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let pixelX = 0; pixelX <= width; pixelX += 1) {
        const mathX = toMathX(pixelX);
        let mathY;
        try {
            mathY = element.evaluate(mathX);
        } catch {
            previous = null;
            continue;
        }
        if (!Number.isFinite(mathY)) {
            previous = null;
            continue;
        }
        const pixelY = toCanvasY(mathY);
        if (!Number.isFinite(pixelY)) {
            previous = null;
            continue;
        }
        if (previous && Math.abs(pixelY - previous.y) <= maximumJump) {
            ctx.lineTo(pixelX, pixelY);
        } else {
            ctx.moveTo(pixelX, pixelY);
        }
        previous = { x: pixelX, y: pixelY };
    }
    ctx.stroke();
    ctx.restore();
}

function drawModel(ctx, element) {
    const maximumJump = state.canvas.height * 2;
    let previous = null;
    ctx.save();
    ctx.strokeStyle = element.color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    element.points.forEach(point => {
        if (!point) {
            previous = null;
            return;
        }
        const x = toCanvasX(point.x);
        const y = toCanvasY(point.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            previous = null;
            return;
        }
        if (previous && Math.abs(x - previous.x) <= state.canvas.width * 2 && Math.abs(y - previous.y) <= maximumJump) {
            ctx.lineTo(x, y);
        } else {
            ctx.moveTo(x, y);
        }
        previous = { x, y };
    });
    ctx.stroke();
    ctx.restore();
}

function insertIntoCalculator(token) {
    const display = document.getElementById('formula');
    const start = display.selectionStart === null ? display.value.length : display.selectionStart;
    const end = display.selectionEnd === null ? start : display.selectionEnd;
    display.value = display.value.slice(0, start) + token + display.value.slice(end);
    const cursor = start + token.length;
    display.focus();
    display.setSelectionRange(cursor, cursor);
    document.getElementById('calculator-result').textContent = '';
}

function handleCalculatorAction(action) {
    const display = document.getElementById('formula');
    const result = document.getElementById('calculator-result');
    if (action === 'close') {
        hideCalculator();
        return;
    }
    if (action === 'clear') {
        display.value = '';
        result.textContent = '';
        display.focus();
        return;
    }
    if (action === 'backspace') {
        const start = display.selectionStart === null ? display.value.length : display.selectionStart;
        const end = display.selectionEnd === null ? start : display.selectionEnd;
        if (start !== end) {
            display.value = display.value.slice(0, start) + display.value.slice(end);
            display.setSelectionRange(start, start);
        } else if (start > 0) {
            display.value = display.value.slice(0, start - 1) + display.value.slice(start);
            display.setSelectionRange(start - 1, start - 1);
        }
        result.textContent = '';
        display.focus();
        return;
    }
    if (action === 'evaluate') {
        evaluateCalculator();
        return;
    }
    if (action === 'plot') {
        result.textContent = '';
        if (addFormula()) {
            result.textContent = 'Élément ajouté au canevas.';
        }
    }
}

function evaluateCalculator() {
    const display = document.getElementById('formula');
    const result = document.getElementById('calculator-result');
    try {
        const compiled = window.GeometryExpression.compile(display.value);
        if (compiled.hasVariable) {
            throw new Error('Utilisez « Tracer » pour une expression contenant x.');
        }
        const value = compiled.evaluate(0);
        if (!Number.isFinite(value)) {
            throw new Error('Le résultat n’est pas fini.');
        }
        result.textContent = `= ${formatNumber(value)}`;
    } catch (error) {
        result.textContent = error.message;
    }
}

function formatNumber(value) {
    const normalized = Object.is(value, -0) ? 0 : value;
    const absolute = Math.abs(normalized);
    if (absolute >= 1e12 || (absolute > 0 && absolute < 1e-6)) {
        return normalized.toExponential(6);
    }
    return String(Number(normalized.toFixed(10)));
}

window.GeometryApp = {
    state,
    addFormula,
    drawCanvas,
    parseFormula,
    evaluateCalculator,
    handleCalculatorAction,
    insertIntoCalculator,
    panBy,
    zoomAt,
    resetView,
    showCalculator,
    hideCalculator,
    selectModel,
    addSelectedModel,
    getElementLabel,
    updateEditedModel,
    createParameterSlider,
    showModelDocumentation,
    hideModelDocumentation,
    hideModelVisualization,
    updateModelVisualization,
    substituteEquationParameters,
    formatMath,
    openEnginePreset,
    initializeModelGallery,
    renderModelGallery,
    renderEngineGallery,
    renderNameIndex,
    setGalleryView,
    animateEngine,
    selectMacTutorModel
};

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.error('Service worker registration failed', error);
        });
    });
}
