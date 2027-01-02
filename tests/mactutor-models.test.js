const assert = require('node:assert/strict');
const models = require('../js/models.js');
const catalog = require('../js/mactutor.js');
const macTutorModels = require('../js/mactutor-models.js');

assert.equal(models.models.length, 20);
assert.equal(macTutorModels.models.length, 63);
assert.equal(catalog.curves.length, 63);

for (const curve of catalog.curves) {
    const id = `mactutor-${curve.id}`;
    const model = models.getModel(id);
    assert.ok(model, `${id} registered`);
    assert.equal(model.curveId, curve.id);
    assert.equal(model.source, curve.url);
    assert.ok(models.getFormula(id), `${id} formula`);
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

assert.ok(models.sampleModel('mactutor-Tschirnhaus', {}, 64).some(Boolean));
assert.throws(() => models.sampleModel('mactutor-unknown'));
assert.throws(() => models.sampleModel('mactutor-Astroid', { unknown: 1 }));

console.log(`MacTutor model tests passed: ${macTutorModels.models.length} traceable models and all parameters`);
