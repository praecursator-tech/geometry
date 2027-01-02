const assert = require('node:assert/strict');
const catalog = require('../js/mactutor.js');

assert.equal(catalog.curves.length, 63);
assert.equal(catalog.stats.curves, 63);
assert.equal(catalog.stats.equationBlocks, 87);
assert.equal(catalog.stats.expressions, 88);
assert.deepEqual(catalog.families.map(family => family.id), ['cartesian', 'parametric', 'polar', 'other']);
assert.equal(catalog.source.license, 'CC BY-SA 4.0');
assert.ok(catalog.source.url.includes('mathshistory.st-andrews.ac.uk'));
assert.ok(catalog.source.copyrightUrl.includes('copyright'));

const familyIds = new Set(catalog.families.map(family => family.id));
for (const curve of catalog.curves) {
    assert.ok(curve.name.length > 0);
    assert.ok(curve.url.startsWith('https://mathshistory.st-andrews.ac.uk/Curves/'));
    assert.ok(curve.equations.length > 0);
    for (const equation of curve.equations) {
        assert.ok(familyIds.has(equation.family), `${curve.id} family`);
        assert.ok(Array.isArray(equation.tex));
    }
}

assert.ok(catalog.curves.some(curve => curve.equations.some(equation => equation.family === 'cartesian')));
assert.ok(catalog.curves.some(curve => curve.equations.some(equation => equation.family === 'parametric')));
assert.ok(catalog.curves.some(curve => curve.equations.some(equation => equation.family === 'polar')));
assert.ok(catalog.curves.some(curve => curve.equations.some(equation => equation.family === 'other')));

console.log('MacTutor catalog tests passed: 63 curves, 87 equation blocks, 88 expressions');
