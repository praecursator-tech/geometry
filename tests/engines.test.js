const assert = require('node:assert/strict');
const models = require('../js/models.js');
const catalog = require('../js/mactutor.js');
const macTutorModels = require('../js/mactutor-models.js');
const engines = require('../js/engines.js');

assert.deepEqual(engines.stats, { engines: 7, macTutorPresets: 63, interactiveModels: 20 });
assert.deepEqual(engines.engines.map(engine => engine.id), ['A', 'B', 'C', 'D', 'E', 'F', 'G']);
assert.equal(catalog.curves.length, 63);
assert.equal(macTutorModels.models.length, 63);

const macTutorPresets = new Set();
const interactivePresets = new Set();
for (const engine of engines.engines) {
    assert.ok(engine.presets.length > 0, `${engine.id} presets`);
    assert.ok(engine.parameters.length > 0, `${engine.id} parameters`);
    for (const preset of engine.presets) {
        if (preset.id.startsWith('mactutor-')) {
            macTutorPresets.add(preset.id);
        } else {
            interactivePresets.add(preset.id);
        }
        const reference = engines.sampleEnginePreset(engine.id, preset.id, 64);
        assert.ok(reference.some(point => point && Number.isFinite(point.x) && Number.isFinite(point.y)), `${engine.id}/${preset.id} reference points`);
        const values = engines.getPresetParameters(engine.id, preset.id);
        const generic = engines.sampleEngine(engine.id, values, 64, preset.id);
        assert.deepEqual(generic, reference, `${engine.id}/${preset.id} default reference reproduction`);
    }
}
assert.equal(macTutorPresets.size, 63);
assert.equal(interactivePresets.size, 20);
for (const model of models.models) {
    assert.ok(interactivePresets.has(model.id), `${model.id} engine coverage`);
}
for (const id of ['A', 'B', 'D', 'G']) {
    const engine = engines.getEngine(id);
    const count = id === 'G'
        ? engine.presets.length
        : engine.presets.filter(preset => preset.id.startsWith('mactutor-')).length;
    assert.ok(count >= (id === 'A' ? 10 : id === 'B' ? 7 : id === 'D' ? 18 : 6), `${id} preset threshold`);
}
assert.ok(engines.getEngine('G').presets.length >= 6);

const nameIndex = engines.getNameIndex();
assert.equal(nameIndex.length, 63);
assert.deepEqual(nameIndex.map(entry => entry.name), [...nameIndex.map(entry => entry.name)].sort((a, b) => a.localeCompare(b, 'fr')));
for (const entry of nameIndex) {
    assert.ok(entry.engineId, `${entry.id} engine`);
    assert.ok(entry.memberships.includes(entry.engineId), `${entry.id} primary membership`);
    assert.ok(entry.source.startsWith('https://mathshistory.st-andrews.ac.uk/Curves/'));
    assert.equal(entry.license, 'CC BY-SA 4.0');
    assert.ok(Object.keys(engines.getPresetParameters(entry.engineId, entry.id)).length > 0, `${entry.id} parameters`);
}
const astroid = nameIndex.find(entry => entry.id === 'mactutor-Astroid');
assert.equal(astroid.engineId, 'A');
assert.equal(engines.getPresetParameters('A', astroid.id).R / engines.getPresetParameters('A', astroid.id).r, 4);

const functionIndex = engines.getFunctionIndex();
assert.equal(functionIndex.length, 83);
assert.equal(new Set(functionIndex.map(entry => entry.id)).size, 83);
assert.deepEqual(engines.uncoveredFunctions, []);
for (const entry of functionIndex) {
    assert.ok(entry.engineId, `${entry.id} function engine`);
    assert.ok(entry.memberships.includes(entry.engineId), `${entry.id} function membership`);
    assert.ok(['mactutor', 'interactive'].includes(entry.kind));
}
assert.equal(functionIndex.filter(entry => entry.kind === 'mactutor').length, 63);
assert.equal(functionIndex.filter(entry => entry.kind === 'interactive').length, 20);
assert.match(engines.getEngineEquation('E', 'mactutor-Hyperbola'), /x.*y/);
assert.match(engines.getEngineEquation('A', 'mactutor-Astroid'), /cos|sin/);

for (const engineId of ['A', 'B', 'G']) {
    const engine = engines.getEngine(engineId);
    const first = engine.presets[0].id;
    const second = engine.presets[1].id;
    const middle = engines.interpolateParameters(engineId, first, second, 0.5);
    assert.ok(Object.keys(middle).length > 0);
    assert.ok(engines.sampleEngine(engineId, middle, 64, second).some(Boolean), `${engineId} interpolated points`);
}
const rouletteStart = engines.interpolateParameters('A', 'mactutor-Astroid', 'mactutor-Tricuspoid', 0);
const rouletteEnd = engines.interpolateParameters('A', 'mactutor-Astroid', 'mactutor-Tricuspoid', 1);
assert.equal(rouletteStart.R, 4);
assert.equal(rouletteEnd.R, 3);
assert.ok(engines.sampleEngine('A', { ...rouletteStart, R: 5 }, 64, 'mactutor-Astroid').some(Boolean));

console.log('Engine tests passed: 7 generic engines, 63 MacTutor presets and 20 interactive models');
