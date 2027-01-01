const assert = require('node:assert/strict');
const expressions = require('../js/expression.js');

const cases = [
    ['2+3*4', 14],
    ['(2+3)*4', 20],
    ['2x', 6, 3],
    ['2(x+1)', 8, 3],
    ['x^2', 9, 3],
    ['-x^2', -9, 3],
    ['2^-2', 0.25],
    ['sin(pi/2)', 1],
    ['cos(0)', 1],
    ['sqrt(9)+ln(e)+log(100)', 6],
    ['pow(2, 3)', 8],
    ['2sin(pi/2)', 2],
    ['(x+1)(x-1)', 8, 3],
    ['1e-3', 0.001],
    ['2e', 2 * Math.E],
    ['.5+1.5', 2],
    ['π', Math.PI],
    ['x²', 16, 4]
];

for (const [source, expected, x = 0] of cases) {
    const actual = expressions.evaluate(source, x);
    assert.ok(Math.abs(actual - expected) < 1e-9, `${source}: ${actual} != ${expected}`);
}

assert.throws(() => expressions.compile('foo(x)'));
assert.throws(() => expressions.compile('2+'));
assert.throws(() => expressions.compile(''));
assert.throws(() => expressions.compile('.'));
assert.throws(() => expressions.compile('sqrt(4, 5)'));

console.log(`Expression tests passed: ${cases.length + 5}`);
