const test = require('node:test');
const assert = require('node:assert/strict');

const { adventures, categories } = require('../lib/adventure-directory');
const { VERIFIED_DESTINATION_SLUGS } = require('../lib/verified-destinations');

test('public adventure directory publishes only reviewed real Ozark destinations with usable metadata', () => {
  assert.equal(adventures.length, VERIFIED_DESTINATION_SLUGS.size);
  assert.deepEqual(new Set(adventures.map(a => a.slug)), VERIFIED_DESTINATION_SLUGS);
  assert.equal(new Set(adventures.map(a => a.slug)).size, VERIFIED_DESTINATION_SLUGS.size);
  assert.ok(categories.length >= 8);

  for (const adventure of adventures) {
    assert.match(adventure.slug, /^[a-z0-9-]+$/);
    assert.ok(adventure.name);
    assert.ok(adventure.region);
    assert.ok(adventure.category);
    assert.ok(adventure.description);
    assert.ok(adventure.url);
    assert.match(adventure.url, /^https?:\/\//);
  }
});
