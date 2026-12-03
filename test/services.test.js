import assert from 'node:assert/strict';
import { test } from 'node:test';

import problems from '../src/data/problems.json' with { type: 'json' };
import services from '../src/data/services.json' with { type: 'json' };
import { checkProblems, checkServices } from '../src/lib/services.js';

const good = () => structuredClone(services[0]);

test('the service list and the problems are valid', () => {
  assert.doesNotThrow(() => checkServices(services));
  assert.doesNotThrow(() => checkProblems(problems, services));
  assert.deepEqual(
    services.map((s) => s.slug),
    ['plumbing', 'heating', 'cooling', 'water-heaters', 'drains']
  );
});

test('rejects a bad or repeated slug', () => {
  assert.throws(() => checkServices([{ ...good(), slug: 'Water Heaters' }]), /lowercase/);
  assert.throws(() => checkServices([good(), good()]), /used twice/);
});

test('rejects missing text, an unknown group and an empty list', () => {
  assert.throws(() => checkServices([{ ...good(), lead: '' }]), /has no lead/);
  assert.throws(() => checkServices([{ ...good(), group: 'roofing' }]), /group "roofing"/);
  assert.throws(() => checkServices([{ ...good(), faq: [] }]), /has no faq/);
  const noPrice = good();
  noPrice.prices[1] = { item: 'Leak repair' };
  assert.throws(() => checkServices([noPrice]), /prices 2, has no price/);
});

test('rejects a photo without alt text', () => {
  const photo = good();
  photo.photo = { name: 'plumber' };
  assert.throws(() => checkServices([photo]), /photo without/);
});

test('rejects a problem that points nowhere', () => {
  assert.throws(() => checkProblems([{ problem: 'Leak', icon: 'alert', service: 'roofing' }], services), /unknown service/);
});
