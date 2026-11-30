const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const detail = fs.readFileSync(path.join(__dirname, '..', 'views', 'adventure-detail.ejs'), 'utf8');
const serverText = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const { adventures, getAdventureBySlug } = require('../lib/adventure-directory');

test('public adventure inventory contains only reviewed unique lowercase slugs', () => {
  assert.equal(adventures.length, require('../lib/verified-destinations').VERIFIED_DESTINATION_SLUGS.size);
  const slugs = adventures.map(a => a.slug);
  assert.equal(new Set(slugs).size, require('../lib/verified-destinations').VERIFIED_DESTINATION_SLUGS.size);
  assert.ok(slugs.every(slug => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)));
});

test('slug lookup resolves valid and invalid destinations', () => {
  assert.equal(getAdventureBySlug('buffalo-national-river').name, 'Buffalo National River');
  assert.equal(getAdventureBySlug('does-not-exist'), null);
});

test('detail template has SEO, trust, conversion, and structured-data contract', () => {
  for (const marker of [
    '<title>',
    'name="description"',
    'rel="canonical"',
    'Breadcrumb',
    'Explore the official destination',
    'Claim this free founding spot',
    'Build the weekend',
    'application/ld+json',
    'TouristAttraction',
    'Founding directory entry · unclaimed'
  ]) assert.ok(detail.includes(marker), `missing detail marker: ${marker}`);
});

test('adventure affiliate CTAs route through the click-tracking redirect', () => {
  assert.match(detail, /href="\/out\?to=<%= encodeURIComponent\(link\.url\) %>&partner=<%= encodeURIComponent\(link\.key\) %>"/);
  assert.doesNotMatch(detail, /href="<%= link\.url %>"/);
  assert.match(serverText, /app\.get\('\/out'/);
  assert.match(serverText, /INSERT INTO affiliate_clicks/);
});

test('server exposes the adventure detail route and 404 behavior', () => {
  assert.match(serverText, /app\.get\('\/adventures\/:slug'/);
  assert.match(serverText, /status\(404\)/);
  assert.match(serverText, /res\.render\('adventure-detail'/);
});

test('sitemap source includes every public adventure detail URL', () => {
  assert.match(serverText, /adventures\.map/);
  assert.match(serverText, /\/adventures\//);
});
