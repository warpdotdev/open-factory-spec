const assert = require('node:assert/strict');
const { test } = require('node:test');
const Ajv2020 = require('ajv/dist/2020');
const schema = require('../schemas/skill-reference.schema.json');
const fixtures = require('./fixtures/skill-references.json');

const validate = new Ajv2020().compile(schema);

for (const { description, valid, data } of fixtures) {
  test(description, () => {
    assert.equal(validate(data), valid, JSON.stringify(validate.errors));
  });
}

for (const [field, value] of Object.entries({
  owner: 'acme',
  repo: 'shared-skills',
  codeForge: 'GITHUB',
  ref: 'main',
})) {
  test(`Hosted source rejects Git source field ${field}`, () => {
    assert.equal(validate({ source: { warp: 'warp/code-review@^2', [field]: value } }), false);
  });
}
