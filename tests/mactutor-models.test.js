const assert = require('node:assert/strict');
const models = require('../js/models.js');
const catalog = require('../js/mactutor.js');
const macTutorModels = require('../js/mactutor-models.js');

assert.equal(models.models.length, 20);
assert.equal(macTutorModels.models.length, 63);
assert.equal(catalog.curves.length, 63);
assert.equal(Object.keys(macTutorModels.curveTrees).length, 11);
assert.equal(new Set(macTutorModels.models.map(model => model.id)).size, 63);
assert.equal(models.models.length + macTutorModels.models.length, 83);

for (const model of macTutorModels.models) {
    const id = model.id;
    assert.ok(models.getModel(id), `${id} registered`);
    assert.equal(model.source, model.curve.url);
    assert.ok(model.equation, `${id} working equation`);
    if (model.curveId === 'Tschirnhaus') {
        assert.equal(model.equation.tex.length, 0, `${id} source equation remains unavailable`);
        assert.equal(models.getFormula(id), '');
    } else {
        assert.ok(model.equation.tex.length > 0, `${id} working equation tex`);
        assert.equal(models.getFormula(id), model.equation.tex.join(', '));
    }
    const documentation = models.getDocumentation(id);
    assert.ok(documentation.history, `${id} history`);
    assert.ok(documentation.discovery, `${id} discovery`);
    assert.ok(documentation.applications, `${id} applications`);
    const defaults = models.parameterDefaults(model);
    assert.deepEqual(
        Object.keys(defaults).sort(),
        model.parameters.map(parameter => parameter.name).sort(),
        `${id} parameter defaults`
    );
    const baseline = models.sampleModel(id, {}, 64);
    assert.ok(
        baseline.some(point => point && Number.isFinite(point.x) && Number.isFinite(point.y)),
        `${id} finite baseline points`
    );
    for (const definition of model.parameters) {
        const value = definition.value === definition.min ? definition.max : definition.min;
        const overridden = models.sampleModel(id, { [definition.name]: value }, 64);
        assert.ok(
            overridden.some(point => point && Number.isFinite(point.x) && Number.isFinite(point.y)),
            `${id}.${definition.name} finite overridden points`
        );
        assert.notDeepEqual(overridden, baseline, `${id}.${definition.name} must affect the curve`);
    }
}

for (const [engineId, variants] of Object.entries(macTutorModels.curveTrees)) {
    assert.ok(models.getModel(engineId), `${engineId} engine`);
    assert.ok(variants.length > 0, `${engineId} variants`);
    for (const variant of variants) {
        assert.equal(variant.engineId, engineId);
        assert.equal(models.getModel(variant.id), variant, `${variant.id} remains independently traceable`);
        assert.notEqual(variant.id, engineId);
    }
}

for (const model of macTutorModels.models) {
    if (model.engineId) {
        assert.ok(macTutorModels.curveTrees[model.engineId].includes(model), `${model.id} attached to its tree`);
    } else {
        assert.equal(model.engineId, null);
    }
}

assert.match(models.getParametricFormula('mactutor-Astroid'), /cos³\(t\)/);
assert.match(models.getParametricFormula('mactutor-Cardioid'), /x = r cos\(θ\)/);
assert.equal(models.getParametricFormula('mactutor-Hyperbola'), '');
assert.equal(models.getParametricFormula('mactutor-Tschirnhaus'), '');
assert.ok(models.sampleModel('mactutor-Tschirnhaus', {}, 64).some(Boolean));
assert.throws(() => models.sampleModel('mactutor-unknown'));
assert.throws(() => models.sampleModel('mactutor-Bicorn', { unknown: 1 }));

console.log(`MacTutor model tests passed: ${macTutorModels.models.length} traceable variants in ${Object.keys(macTutorModels.curveTrees).length} curve trees`);
