const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const expressions = require('../js/expression.js');
const models = require('../js/models.js');
const macTutor = require('../js/mactutor.js');
const macTutorModels = require('../js/mactutor-models.js');
const curveEngines = require('../js/engines.js');

const operations = [];
const context2d = new Proxy({}, {
    get(target, property) {
        if (property in target) {
            return target[property];
        }
        return (...args) => operations.push([property, ...args]);
    },
    set(target, property, value) {
        target[property] = value;
        return true;
    }
});

function createInput(value = '') {
    return {
        value,
        attributes: {},
        setAttribute(name, value) {
            this.attributes[name] = value;
        },
        selectionStart: value.length,
        selectionEnd: value.length,
        focus() {},
        setSelectionRange(start, end) {
            this.selectionStart = start;
            this.selectionEnd = end;
        }
    };
}

function createList() {
    return {
        children: [],
        replaceChildren() {
            this.children = [];
        },
        appendChild(child) {
            this.children.push(child);
        },
        append(...children) {
            this.children.push(...children);
        }
    };
}

function createElement(tagName = 'div') {
    const element = {
        tagName: tagName.toUpperCase(),
        children: [],
        style: {},
        dataset: {},
        textContent: '',
        listeners: {},
        append(...children) {
            this.children.push(...children);
        },
        appendChild(child) {
            this.children.push(child);
        },
        replaceChildren() {
            this.children = [];
        },
        addEventListener(type, callback) {
            this.listeners[type] = callback;
        },
        setAttribute() {},
        getContext() {
            return context2d;
        },
        querySelector(selector) {
            if (selector === 'canvas') {
                return this.children.find(child => child.tagName === 'CANVAS') || null;
            }
            return null;
        }
    };
    element.classList = {
        toggle(name, force) {
            const classes = new Set((element.className || '').split(/\s+/).filter(Boolean));
            if (force) {
                classes.add(name);
            } else {
                classes.delete(name);
            }
            element.className = Array.from(classes).join(' ');
        },
        add(name) {
            const classes = new Set((element.className || '').split(/\s+/).filter(Boolean));
            classes.add(name);
            element.className = Array.from(classes).join(' ');
        }
    };
    return element;
}

const elements = {
    'formula-keypad': { hidden: true },
    'model-gallery-section': { hidden: false },
    'model-documentation': { hidden: true },
    'documentation-content': createList(),
    'model-visualization': Object.assign(createList(), { hidden: true }),
    'model-preview': Object.assign(createElement('canvas'), { width: 480, height: 260 }),
    'model-effective-equation': { textContent: '' },
    'close-model-visualization': createElement('button'),
    'model-gallery': createList(),
    'gallery-view-genre': createElement('button'),
    'gallery-view-name': createElement('button'),
    'name-index': Object.assign(createList(), { hidden: true }),
    'model-filters': createList(),
    'model-gallery-count': { textContent: '' },
    'model-gallery-empty': { hidden: true },
    'model-parameters': createList(),
    'calculator-result': { textContent: '' },
    formula: createInput(),
    'form-error': { textContent: '' },
    elements: createList()
};
const document = {
    addEventListener() {},
    getElementById(id) {
        return elements[id];
    },
    createElement
};
const browserWindow = { GeometryExpression: expressions, GeometryModels: models, GeometryMacTutor: macTutor, GeometryMacTutorModels: macTutorModels, GeometryCurveEngines: curveEngines };
const context = vm.createContext({ window: browserWindow, document, console });
vm.runInContext(fs.readFileSync(`${__dirname}/../js/app.js`, 'utf8'), context);
const app = browserWindow.GeometryApp;
app.state.canvas = { width: 1000, height: 700 };
app.state.ctx = context2d;

const index = fs.readFileSync(`${__dirname}/../index.html`, 'utf8');
assert.match(index, /<div id="formula-keypad"[^>]*hidden>/);
assert.ok(index.includes('aria-controls="formula-keypad"'));
assert.ok(!index.includes('id="calculator-display"'));
assert.ok(!index.includes('<section id="calculator"'));
assert.ok(index.includes('<footer id="examples"'));
assert.match(index, /<h1>Geometry <span id="cache-version" class="cache-version">Cache v20<\/span><\/h1>/);
assert.ok(index.indexOf('id="model-parameters"') < index.indexOf('id="model-visualization"'));
assert.ok(index.indexOf('id="model-visualization"') < index.indexOf('id="canvas-container"'));
assert.ok(index.includes('width="1000" height="700"'));
assert.ok(index.includes('js/models.js?v=20'));
assert.ok(index.includes('js/mactutor.js?v=20'));
assert.ok(index.includes('js/mactutor-models.js?v=20'));
assert.ok(index.includes('js/engines.js?v=20'));
assert.ok(index.includes('id="gallery-view-genre"'));
assert.ok(index.includes('id="gallery-view-name"'));
assert.ok(index.includes('id="name-index"'));
assert.ok(!index.includes('id="mactutor-catalog"'));
assert.ok(!index.includes('id="mactutor-grid"'));
assert.ok(index.includes('id="model-filters"'));
assert.ok(index.includes('CC BY-SA 4.0'));
assert.ok(index.includes('id="model-gallery"'));
assert.ok(index.includes('id="model-parameters"'));
assert.ok(index.includes('id="model-documentation"'));
assert.ok(index.includes('id="model-visualization"'));
assert.ok(index.includes('id="model-preview"'));
assert.ok(index.includes('id="model-effective-equation"'));
assert.ok(index.includes('© Praecursator - Tristan Mermoud — Vibe Coding'));
assert.ok(index.includes('class="calculator-close"'));
assert.ok(index.includes('id="close-documentation"'));
assert.ok(index.includes('            </div>\n            <div id="model-gallery-section">'));
assert.equal(
    app.getElementLabel({ formula: 'Cardioïde', description: 'r = a(1 + cos θ)' }),
    'Cardioïde — r = a(1 + cos θ)'
);
assert.equal(app.getElementLabel({ formula: 'sin(x)' }), 'sin(x)');
assert.equal(app.formatMath('x^2 + y^{3}'), 'x² + y³');
assert.equal(app.formatMath('x^(2/3) + y^{2/3}'), 'x²⁄³ + y²⁄³');
assert.equal(app.formatMath('\\\\frac{x^2}{a^2}'), '(x²/a²)');
assert.equal(app.substituteEquationParameters('x^2/a^2', { a: 2 }), 'x^2/2^2');
assert.equal(app.substituteEquationParameters('2a + a', { a: 2 }), '2(2) + 2');
assert.equal(
    app.substituteEquationParameters('x = sin(nt + c), y = b sin(t)', { n: 2, c: 0.5, b: 3 }),
    'x = sin(2t + 0.5), y = 3 sin(t)'
);
assert.equal(app.substituteEquationParameters('exp(x) + et', { e: 2 }), 'exp(x) + 2t');
assert.equal(app.substituteEquationParameters('n₁ + δ', { n1: 2, delta: 0.5 }), '2 + 0.5');
const slider = app.createParameterSlider({ name: 'delta', min: -Math.PI, max: Math.PI, step: 0.1 }, 0, () => {}, () => {});
assert.equal(slider.input.type, 'range');
assert.equal(slider.input.min, -Math.PI);
assert.equal(slider.input.max, Math.PI);
slider.input.value = -1;
slider.input.listeners.input();
assert.equal(slider.output.textContent, '-1');

const functionElement = app.parseFormula('sin(x)');
assert.equal(functionElement.type, 'function');
assert.ok(Math.abs(functionElement.evaluate(0)) < 1e-9);

const lineElement = app.parseFormula('y = 2x + 1');
assert.equal(lineElement.type, 'function');
assert.equal(lineElement.evaluate(3), 7);

const identityElement = app.parseFormula('x = y');
assert.equal(identityElement.type, 'function');
assert.equal(identityElement.evaluate(3), 3);

const directIdentityElement = app.parseFormula('y = x');
assert.equal(directIdentityElement.type, 'function');
assert.equal(directIdentityElement.evaluate(3), 3);

const pointElement = app.parseFormula('(3, 4)');
assert.equal(pointElement.type, 'point');
assert.equal(pointElement.x, 3);
assert.equal(pointElement.y, 4);

const circleElement = app.parseFormula('cercle(0, 0, 5)');
assert.equal(circleElement.type, 'circle');
assert.equal(circleElement.r, 5);

const verticalElement = app.parseFormula('x = 3');
assert.equal(verticalElement.type, 'vline');
assert.equal(verticalElement.x, 3);

app.state.elements.push(functionElement, lineElement, pointElement, circleElement, verticalElement);
app.drawCanvas();
assert.ok(operations.some(operation => operation[0] === 'lineTo'));
assert.ok(operations.some(operation => operation[0] === 'arc'));

assert.throws(() => app.parseFormula('sin('));
assert.throws(() => app.parseFormula('cercle(0, 0, -2)'));
assert.throws(() => app.parseFormula('x^2 + y^2 = -1'));

app.zoomAt(2, { x: 0, y: 0 });
assert.equal(app.state.scale, 100);
assert.equal(app.state.originX, 1000);
assert.equal(app.state.originY, 700);
app.resetView();
assert.equal(app.state.scale, 50);
assert.equal(app.state.originX, 500);
assert.equal(app.state.originY, 350);
app.panBy(25, -10);
assert.equal(app.state.originX, 525);
assert.equal(app.state.originY, 340);
app.resetView();

const display = elements.formula;
const result = elements['calculator-result'];
app.handleCalculatorAction('clear');
for (const token of ['2', '+', '3', '*', '4']) {
    app.insertIntoCalculator(token);
}
assert.equal(display.value, '2+3*4');
app.evaluateCalculator();
assert.equal(result.textContent, '= 14');

app.handleCalculatorAction('clear');
for (const token of ['x', '^', '2']) {
    app.insertIntoCalculator(token);
}
const elementCount = app.state.elements.length;
app.handleCalculatorAction('plot');
assert.equal(app.state.elements.length, elementCount + 1);
assert.equal(app.state.elements.at(-1).expression, 'x^2');
assert.equal(result.textContent, 'Élément ajouté au canevas.');

app.handleCalculatorAction('clear');
app.insertIntoCalculator('x');
app.evaluateCalculator();
assert.match(result.textContent, /Tracer/);

const keypad = elements['formula-keypad'];
app.showCalculator();
assert.equal(keypad.hidden, false);
assert.equal(display.attributes['aria-expanded'], 'true');
app.handleCalculatorAction('close');
assert.equal(keypad.hidden, true);
assert.equal(display.attributes['aria-expanded'], 'false');
assert.equal(elements['model-gallery-section'].hidden, false);

app.showModelDocumentation('cardioid');
assert.equal(elements['model-documentation'].hidden, false);
assert.equal(elements['documentation-content'].children.length, 6);
app.hideModelDocumentation();
assert.equal(elements['model-documentation'].hidden, true);

document.querySelectorAll = selector => {
    if (selector === '#model-filters input[type="checkbox"]:checked') {
        return elements['model-filters'].children
            .flatMap(label => label.children)
            .filter(child => child.type === 'checkbox' && child.checked);
    }
    if (selector === '.model-card') {
        const cards = [];
        const visit = node => {
            if (!node) {
                return;
            }
            if ((node.className || '').split(/\s+/).includes('model-card')) {
                cards.push(node);
            }
            (node.children || []).forEach(visit);
        };
        visit(elements['model-gallery']);
        return cards;
    }
    return [];
};
document.querySelector = selector => {
    const match = selector.match(/^\.model-card\[data-model-id="(.+)"\]$/);
    if (match) {
        return document.querySelectorAll('.model-card').find(card => card.dataset.modelId === match[1]) || null;
    }
    const engineEquationMatch = selector.match(/^\[data-engine-equation="(.+)"\]$/);
    const enginePreviewMatch = selector.match(/^canvas\[data-engine-preview="(.+)"\]$/);
    const engineCardMatch = selector.match(/^details\[data-engine-id="(.+)"\]$/);
    const expected = engineEquationMatch ? 'engineEquation' : enginePreviewMatch ? 'enginePreview' : engineCardMatch ? 'engineId' : null;
    const expectedValue = engineEquationMatch?.[1] || enginePreviewMatch?.[1] || engineCardMatch?.[1];
    if (expected) {
        let found = null;
        const visit = node => {
            if (!node || found) {
                return;
            }
            if (node.dataset && node.dataset[expected] === expectedValue) {
                found = node;
                return;
            }
            (node.children || []).forEach(visit);
        };
        visit(elements['model-gallery']);
        return found;
    }
    return null;
};
app.initializeModelGallery();
assert.equal(elements['model-gallery'].children.length, 7);
assert.match(elements['model-gallery-count'].textContent, /7 moteurs · 63 presets MacTutor · 20 modèles interactifs/);
assert.equal(elements['name-index'].hidden, true);
const engineCard = id => elements['model-gallery'].children.find(card => card.className === 'engine-card' && card.children[0].children[0].textContent.startsWith(`Moteur ${id} `));
const engineA = engineCard('A');
const engineE = engineCard('E');
engineA.open = false;
engineA.listeners.toggle();
engineE.open = true;
engineE.listeners.toggle();
const hyperbolaButton = engineE.children[1].children[4].children.find(button => button.textContent === 'Hyperbola');
assert.ok(hyperbolaButton);
hyperbolaButton.listeners.click();
assert.equal(engineCard('E'), engineE);
assert.equal(engineCard('E').open, true);
assert.equal(engineCard('A').open, false);
assert.equal(app.state.enginePreset.E, 'mactutor-Hyperbola');
assert.equal(app.state.selectedModelId, 'mactutor-Hyperbola');
assert.match(engineE.children[1].children[1].textContent, /Équation tracée/);
assert.ok(!engineE.children[1].children[1].textContent.includes('^2'));
let animationCallback = null;
context.requestAnimationFrame = callback => {
    animationCallback = callback;
    return 1;
};
app.animateEngine(curveEngines.getEngine('A'));
assert.equal(typeof animationCallback, 'function');
animationCallback(0);
assert.ok(app.state.enginePreview.points.some(Boolean));
app.state.enginePreview = null;
app.setGalleryView('name');
assert.equal(elements['name-index'].hidden, false);
assert.equal(elements['name-index'].children[1].children.length, 83);
assert.equal(elements['model-filters'].hidden, false);
assert.equal(elements['model-filters'].children.length, 4);
assert.equal(elements['model-gallery'].children.length, 0);
assert.equal(elements['model-gallery'].hidden, true);
assert.match(elements['model-gallery-count'].textContent, /83 fonctions affichées · 83 fonctions au total/);
assert.ok(elements['name-index'].children[1].children.some(item => item.children.some(child => child.className === 'name-index-formula' && child.textContent.includes('²'))));
assert.equal(elements['model-gallery'].children.filter(child => child.className === 'model-tree').length, 0);
const hyperbolaIndexEntry = curveEngines.getFunctionIndex().find(entry => entry.id === 'mactutor-Hyperbola');
const hyperbolaIndexItem = elements['name-index'].children[1].children
    .find(item => item.children[0].textContent.startsWith(hyperbolaIndexEntry.name));
hyperbolaIndexItem.children[0].listeners.click();
assert.equal(app.state.galleryView, 'genre');
assert.equal(app.state.engineOpen.E, true);
assert.equal(app.state.enginePreset.E, 'mactutor-Hyperbola');
assert.equal(app.state.selectedModelId, 'mactutor-Hyperbola');
assert.equal(elements['model-gallery'].hidden, false);
app.setGalleryView('name');
app.selectMacTutorModel('Circle');
assert.equal(app.state.selectedModelId, 'mactutor-Circle');
assert.equal(elements['model-parameters'].hidden, false);
assert.ok(elements['model-parameters'].children.length >= 5);
assert.equal(elements['model-visualization'].hidden, false);
assert.match(elements['model-effective-equation'].textContent, /Équation paramétrique/);
assert.match(elements['model-effective-equation'].textContent, /Circle/);
assert.ok(!elements['model-effective-equation'].textContent.includes('^2'));
const equationPanel = elements['model-parameters'].children.find(child => child.className === 'mactutor-equations');
assert.equal(equationPanel.children.length, 1);
assert.equal(equationPanel.children[0].children.filter(child => child.tagName === 'CODE').length, 1);
const elementCountBeforeMacTutorTrace = app.state.elements.length;
app.addSelectedModel();
assert.equal(app.state.elements.length, elementCountBeforeMacTutorTrace + 1);
assert.equal(app.state.elements.at(-1).modelId, 'mactutor-Circle');
assert.ok(app.state.elements.at(-1).points.some(Boolean));
const cartesianCheckbox = elements['model-filters'].children
    .flatMap(label => label.children)
    .find(child => child.type === 'checkbox' && child.value === 'cartesian');
cartesianCheckbox.checked = false;
app.renderModelGallery();
assert.ok(elements['name-index'].children[1].children.length < 83);
assert.ok(elements['name-index'].children[1].children.length >= 20);
assert.equal(elements['model-gallery'].children.length, 0);
elements['model-filters'].children
    .flatMap(label => label.children)
    .filter(child => child.type === 'checkbox')
    .forEach(checkbox => {
        checkbox.checked = false;
    });
app.renderModelGallery();
assert.equal(elements['name-index'].children[1].children.length, 20);
assert.equal(elements['model-gallery-empty'].hidden, true);
assert.equal(elements['model-gallery'].children.length, 0);

operations.length = 0;
app.state.elements = [{
    id: 999,
    type: 'model',
    formula: 'Test model',
    color: '#2563eb',
    points: [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }]
}];
app.drawCanvas();
assert.ok(operations.some(operation => operation[0] === 'lineTo'));

document.querySelectorAll = () => [{ name: 'a', value: '2' }];
const editableModel = {
    id: 1000,
    type: 'model',
    modelId: 'cardioid',
    formula: 'Cardioïde',
    description: 'r = a(1 + cos θ)',
    color: '#2563eb',
    parameters: { a: 1 },
    points: []
};
app.state.elements = [editableModel];
app.state.editingElementId = 1000;
app.updateEditedModel(64);
assert.equal(editableModel.parameters.a, 2);
assert.ok(editableModel.points.length > 64);
assert.equal(app.state.elements.length, 1);

console.log('Canvas, formula and calculator tests passed');
