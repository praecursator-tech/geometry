const assert = require('node:assert/strict');
const fs = require('node:fs');

const index = fs.readFileSync(`${__dirname}/../index.html`, 'utf8');
const worker = fs.readFileSync(`${__dirname}/../sw.js`, 'utf8');

for (const asset of ['css/style.css', 'js/expression.js', 'js/models.js', 'js/mactutor.js', 'js/mactutor-models.js', 'js/engines.js', 'js/app.js']) {
    assert.ok(index.includes(`${asset}?v=19`), `${asset} must be versioned`);
}
assert.match(index, /Cache-Control" content="no-cache, no-store, must-revalidate"/);
assert.match(worker, /geometry-v19/);
assert.match(index, /id="cache-version"[^>]*>Cache v19</);
assert.match(worker, /cache: 'no-cache'/);
assert.match(worker, /skipWaiting/);
assert.match(worker, /clients\.claim/);

console.log('Cache tests passed');
