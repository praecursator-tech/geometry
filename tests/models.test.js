const assert = require('node:assert/strict');
const models = require('../js/models.js');

assert.equal(models.models.length, 20);
assert.equal(new Set(models.models.map(model => model.id)).size, 20);

for (const model of models.models) {
    const defaults = models.parameterDefaults(model);
    assert.deepEqual(
        Object.keys(defaults).sort(),
        model.parameters.map(parameter => parameter.name).sort(),
        `${model.id} parameter defaults`
    );
    assert.ok(model.variable, `${model.id} variable`);
    assert.ok(models.getFormula(model.id), `${model.id} formula`);
    assert.ok(models.getParametricFormula(model.id), `${model.id} parametric formula`);
    const documentation = models.getDocumentation(model.id);
    assert.ok(documentation.history, `${model.id} history`);
    assert.ok(documentation.discovery, `${model.id} discovery`);
    assert.ok(documentation.applications, `${model.id} applications`);
    const baseline = models.sampleModel(model.id, {}, 128);
    assert.ok(baseline.length >= 128, `${model.id} samples`);
    assert.ok(
        baseline.some(point => point && Number.isFinite(point.x) && Number.isFinite(point.y)),
        `${model.id} finite points`
    );
    for (const definition of model.parameters) {
        const value = definition.value === definition.min ? definition.max : definition.min;
        const overridden = models.sampleModel(model.id, { [definition.name]: value }, 128);
        assert.notDeepEqual(overridden, baseline, `${model.id}.${definition.name} must affect the curve`);
    }
}

assert.match(models.getParametricFormula('astroid'), /cos³\(t\)/);
assert.match(models.getParametricFormula('cardioid'), /x = r cos\(θ\)/);
assert.match(models.getParametricFormula('catenary'), /x = t, y =/);
assert.match(models.getParametricFormula('composite-sine'), /sin\(3t\)/);
assert.match(models.getParametricFormula('harmonic-noise'), /sin\(nt/);
assert.equal(models.getParametricFormula('unknown-model'), '');

const cardioid = models.sampleModel('cardioid', {}, 128);
assert.ok(Math.abs(cardioid[0].x - 2) < 1e-9);
assert.ok(Math.abs(cardioid[0].y) < 1e-9);

const superellipse = models.sampleModel('superellipse', { n: 2 }, 128);
assert.ok(Math.abs(superellipse[0].x - 1) < 1e-9);
assert.ok(Math.abs(superellipse[0].y) < 1e-9);

const catenary = models.sampleModel('catenary', {}, 128);
const center = catenary.find(point => point && Math.abs(point.x) < 1e-9);
assert.ok(center);
assert.ok(Math.abs(center.y - 1) < 1e-9);

const noiseA = models.sampleModel('harmonic-noise', { seed: 42 }, 64);
const noiseB = models.sampleModel('harmonic-noise', { seed: 42 }, 64);
const noiseC = models.sampleModel('harmonic-noise', { seed: 43 }, 64);
assert.deepEqual(noiseA, noiseB);
assert.notDeepEqual(noiseA, noiseC);

assert.throws(() => models.sampleModel('unknown-model'));
assert.throws(() => models.sampleModel('rose', { unknown: 1 }));

console.log(`Model tests passed: ${models.models.length} models and all parameters`);
