import test from 'node:test';
import assert from 'node:assert/strict';
import { flattenTableHeadersV2, UNPARSEABLE_TABLE_MARKER } from '../lib/v2-merged-headers.js';

test('flattenTableHeadersV2 flattens merged rows and marks empty scanned tables', () => {
  assert.deepEqual(flattenTableHeadersV2([['A', ''], ['1', '2']]).headers, ['A / 1', 'A / 2']);
  assert.equal(flattenTableHeadersV2([]).headers[0], UNPARSEABLE_TABLE_MARKER);
});
