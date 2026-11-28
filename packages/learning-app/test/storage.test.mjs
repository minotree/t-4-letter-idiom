import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecordAccess } from '../src/platform.ts';
import { storage } from '../../../apps/web/src/platform/storage.ts';

test('web storage keeps synchronous exact key and JSON operations', () => {
  const old = globalThis.localStorage;
  const values = new Map();
  globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  try {
    const access = createRecordAccess(storage);
    const key = 'idioms:web:favorites:v1';
    assert.equal(access.read(key), null);
    access.write(key, '["家家戶戶"]', () => assert.fail('unexpected failure'));
    assert.equal(values.get(key), '["家家戶戶"]');
  } finally { if (old === undefined) delete globalThis.localStorage; else globalThis.localStorage = old; }
});

test('read failure blocks writes only for the unread key', () => {
  const writes = [];
  const access = createRecordAccess({ read() { throw Error('denied'); }, write: (...args) => writes.push(args) });
  assert.throws(() => access.read('history'));
  assert.throws(() => access.write('history', '[]', () => {}));
  access.write('other', '1', () => {});
  assert.deepEqual(writes, [['other', '1']]);
});

test('invalid parsed data can be protected without deleting original bytes', () => {
  const access = createRecordAccess({ read: () => '{}', write: () => assert.fail('original must remain') });
  assert.equal(access.read('record'), '{}');
  access.block('record');
  assert.throws(() => access.write('record', '[]', () => {}));
});

test('synchronous write failure remains synchronous', () => {
  const access = createRecordAccess({ read: () => null, write() { throw Error('quota'); } });
  assert.throws(() => access.write('record', '[]', () => {}), /quota/);
});

test('asynchronous writes preserve order and report failures without unhandled rejection', async () => {
  const writes = []; let firstDone; let failures = 0;
  const access = createRecordAccess({ read: () => null, write: (key, value) => {
    writes.push(value);
    return value === 'first' ? new Promise(resolve => { firstDone = resolve; }) : Promise.reject(Error('quota'));
  } });
  access.write('record', 'first', () => failures++);
  access.write('record', 'second', () => failures++);
  assert.deepEqual(writes, ['first']);
  firstDone();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(writes, ['first', 'second']);
  assert.equal(failures, 1);
});
