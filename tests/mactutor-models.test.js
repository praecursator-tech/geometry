const assert = require('node:assert/strict');
const models = require('../js/models.js');
const catalog = require('../js/mactutor.js');
const macTutorModels = require('../js/mactutor-models.js');

assert.equal(models.models.length, 20);
assert.equal(macTutorModels.models.length, 52);
assert.equal(catalog.curves.length, 63);
assert.equal(Object.keys(macTutorModels.duplicateOf).length, 11);
assert.equal(new Set(macTutorModels.models.map(model => model.id)).size, 52);
assert.equal(models.models.length + macTutorModels.models.length, 72);

for (const model of macTutorModels.models) {
    const id = model.id;
    assert.ok(models.getModel(id), `${id} registered`);
    assert.equal(model.source, model.curve.url);
    assert.ok(model.equation, `${id} working equation`);
    assert.ok(model.equation.tex.length > 0, `${id} working equation tex`);
    assert.equal(models.getFormula(id), model.equation.tex.join(', '));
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

for (const [curveId, target] of Object.entries(macTutorModels.duplicateOf)) {
    const alias = `mactutor-${curveId}`;
    assert.ok(!macTutorModels.models.some(model => model.curveId === curveId), `${curveId} duplicate card removed`);
    assert.equal(models.getModel(alias).id, target, `${alias} canonical target`);
    assert.ok(models.getFormula(alias), `${alias} formula`);
    assert.ok(models.sampleModel(alias, {}, 64).some(Boolean), `${alias} trace`);
}

assert.ok(models.sampleModel('mactutor-Tschirnhaus', {}, 64).some(Boolean));
assert.throws(() => models.sampleModel('mactutor-unknown'));
assert.throws(() => models.sampleModel('mactutor-Bicorn', { unknown: 1 }));

console.log(`MacTutor model tests passed: ${macTutorModels.models.length} unique traceable models, 11 aliases and one equation per model`);
