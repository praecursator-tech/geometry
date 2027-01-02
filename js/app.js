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
    selectedMacTutorId: null,
    editingElementId: null,
    isPanning: false,
    lastPointer: null
};

const colors = ['#2563eb', '#dc2626', '#059669', '#7c3aed', '#ea580c', '#0891b2'];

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

function createBuiltInModelCard(model) {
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
    category.textContent = model.category;
    card.append(icon, name, category);
    card.addEventListener('click', () => selectModel(model.id));
    drawModelIcon(icon, model);
    return card;
}

function createMacTutorModelCard(curve, equations) {
    const api = window.GeometryMacTutor;
    const wrapper = document.createElement('div');
    wrapper.className = 'model-card-wrapper';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'model-card mactutor-model-card';
    card.dataset.modelId = `mactutor-${curve.id}`;
    const primaryFamily = api.families.find(family => family.id === equations[0].family) || api.families[api.families.length - 1];
    const icon = document.createElement('span');
    icon.className = 'mactutor-model-icon';
    icon.style.color = primaryFamily ? primaryFamily.color : '#64748b';
    icon.textContent = primaryFamily ? primaryFamily.icon : '•';
    const name = document.createElement('span');
    name.textContent = curve.name;
    const category = document.createElement('small');
    const familyLabels = equations
        .map(equation => api.families.find(family => family.id === equation.family))
        .filter(Boolean)
        .map(family => family.label)
        .filter((label, index, labels) => labels.indexOf(label) === index);
    category.textContent = `MacTutor · ${familyLabels.join(' · ')}`;
    card.append(icon, name, category);
    card.addEventListener('click', () => selectMacTutorModel(curve.id));
    const sourceLink = document.createElement('a');
    sourceLink.className = 'model-source';
    sourceLink.href = curve.url;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'Source MacTutor';
    wrapper.append(card, sourceLink);
    return wrapper;
}

function updateModelCardSelection() {
    const selectedId = state.selectedMacTutorId ? `mactutor-${state.selectedMacTutorId}` : state.selectedModelId;
    document.querySelectorAll('.model-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.modelId === selectedId);
    });
}

function renderModelGallery() {
    const gallery = document.getElementById('model-gallery');
    const modelsApi = window.GeometryModels;
    const macTutorApi = window.GeometryMacTutor;
    if (!gallery || !modelsApi) {
        return;
    }
    const selectedFamilies = macTutorApi ? getSelectedMacTutorFamilies() : [];
    gallery.replaceChildren();
    modelsApi.models.forEach(model => {
        gallery.append(createBuiltInModelCard(model));
    });
    let visibleMacTutorCurves = 0;
    if (macTutorApi) {
        macTutorApi.curves.forEach(curve => {
            const equations = curve.equations.filter(equation => selectedFamilies.includes(equation.family));
            if (!equations.length) {
                return;
            }
            visibleMacTutorCurves += 1;
            gallery.append(createMacTutorModelCard(curve, equations));
        });
    }
    const count = document.getElementById('model-gallery-count');
    if (count) {
        count.textContent = `${modelsApi.models.length} modèles interactifs · ${visibleMacTutorCurves} courbe(s) MacTutor`;
    }
    const empty = document.getElementById('model-gallery-empty');
    if (empty) {
        empty.hidden = !macTutorApi || visibleMacTutorCurves > 0;
    }
    updateModelCardSelection();
}

function initializeModelGallery() {
    const gallery = document.getElementById('model-gallery');
    if (!gallery || !window.GeometryModels) {
        return;
    }
    initializeModelFilters();
    renderModelGallery();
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
        equation.tex.forEach(tex => {
            const code = document.createElement('code');
            code.textContent = tex;
            block.append(code);
        });
    } else {
        const note = document.createElement('p');
        note.textContent = 'Aucune équation affichée sur cette fiche.';
        block.append(note);
    }
    return block;
}

function selectMacTutorModel(id) {
    const api = window.GeometryMacTutor;
    const curve = api && api.curves.find(item => item.id === id);
    const container = document.getElementById('model-parameters');
    if (!curve || !container) {
        return;
    }
    state.selectedModelId = null;
    state.selectedMacTutorId = id;
    state.editingElementId = null;
    updateModelCardSelection();
    container.replaceChildren();
    container.hidden = false;
    const title = document.createElement('h4');
    title.textContent = curve.name;
    const variable = document.createElement('p');
    variable.className = 'model-variable';
    variable.textContent = 'Courbe de référence MacTutor';
    const formulaReminder = document.createElement('span');
    formulaReminder.className = 'model-formula-reminder';
    const firstEquation = curve.equations.find(equation => equation.tex.length);
    formulaReminder.textContent = firstEquation ? firstEquation.tex.join(' ; ') : 'Aucune équation affichée sur cette fiche.';
    variable.append(formulaReminder);
    container.append(title, variable);
    const equations = document.createElement('div');
    equations.className = 'mactutor-equations';
    curve.equations.forEach(equation => {
        equations.append(createMacTutorEquationBlock(equation));
    });
    container.append(equations);
    const sourceLink = document.createElement('a');
    sourceLink.className = 'model-source';
    sourceLink.href = curve.url;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'Source MacTutor';
    container.append(sourceLink);
    const note = document.createElement('p');
    note.className = 'model-reference-note';
    note.textContent = 'Cette fiche est une référence géométrique ; consultez les équations et la source MacTutor.';
    container.append(note);
    hideModelDocumentation();
}

function drawModelIcon(canvas, model, overrides = {}) {
    const context = canvas.getContext('2d');
    const points = window.GeometryModels.sampleModel(model.id, overrides, 180);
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

function selectModel(id, parameters = null, elementId = null) {
    const model = window.GeometryModels.getModel(id);
    if (!model) {
        return;
    }
    state.selectedModelId = id;
    state.selectedMacTutorId = null;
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
    formulaReminder.textContent = window.GeometryModels.getFormula(model.id);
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
    const card = document.querySelector(`.model-card[data-model-id="${state.selectedModelId}"]`);
    if (!card) {
        return;
    }
    const model = window.GeometryModels.getModel(state.selectedModelId);
    if (!model) {
        return;
    }
    drawModelIcon(card.querySelector('canvas'), model, getSelectedModelParameters());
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
        description: window.GeometryModels.getFormula(model.id)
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
    return element.description ? `${element.formula} — ${element.description}` : element.formula;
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
        name.textContent = element.formula;
        label.append(name);
        if (element.description) {
            const description = document.createElement('span');
            description.className = 'element-formula';
            description.textContent = element.description;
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
    initializeModelGallery,
    renderModelGallery,
    selectMacTutorModel
};

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.error('Service worker registration failed', error);
        });
    });
}
