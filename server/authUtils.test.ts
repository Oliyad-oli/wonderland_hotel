import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasRoleAccess,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './authUtils.ts';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('HararGateway2026!');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('HararGateway2026!', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
});

test('HMAC-SHA256 session tokens verify cleanly and reject tampering or expiry', () => {
  const token = signSessionToken('usr-123', 'manager', 60_000);
  const decoded = verifySessionToken(token);
  assert.ok(decoded);
  assert.equal(decoded.userId, 'usr-123');
  assert.equal(decoded.role, 'manager');

  const tampered = `${token.slice(0, -3)}xxx`;
  assert.equal(verifySessionToken(tampered), null);

  const expired = signSessionToken('usr-123', 'cashier', -1000);
  assert.equal(verifySessionToken(expired), null);
});

test('hasRoleAccess strictly enforces RBAC role sets', () => {
  assert.equal(hasRoleAccess('guest', ['admin', 'manager']), false);
  assert.equal(hasRoleAccess('cashier', ['cashier', 'admin']), true);
  assert.equal(hasRoleAccess('manager', ['manager', 'admin']), true);
  assert.equal(hasRoleAccess('admin', ['admin']), true);
});
