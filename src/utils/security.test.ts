import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeLogoUrl,
  escapeSqlString,
  validatePasswordStrength,
  hashPasswordWithSalt,
  verifyPasswordHash,
  checkLoginThrottle,
  recordLoginFailure,
  clearLoginFailures,
  sanitizeBrandName,
  isSessionExpired,
  isSuperAdminRole,
  isAdminRole,
  canManageOtherPasswords,
  canUpdateTargetPassword,
  syncAndMigrateSeedUsers,
  PBKDF2_ITERATIONS,
  LEGACY_PBKDF2_ITERATIONS,
  SESSION_IDLE_TIMEOUT_MS,
  ThrottleEntry,
} from './security';
import { INITIAL_USERS } from '../data/demoData';
import type { UserAccount } from '../types/swimControl';

describe('security utilities', () => {
  it('sanitizeLogoUrl allows safe paths, https URLs, and raster data URIs while blocking scripts/SVG', () => {
    assert.equal(sanitizeLogoUrl('/logo-swimcontrol.svg'), '/logo-swimcontrol.svg');
    assert.equal(
      sanitizeLogoUrl('https://example.com/club-logo.png'),
      'https://example.com/club-logo.png'
    );
    assert.equal(
      sanitizeLogoUrl('data:image/png;base64,iVBORw0KGgo='),
      'data:image/png;base64,iVBORw0KGgo='
    );

    // Unsafe URLs must be rejected
    assert.equal(sanitizeLogoUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeLogoUrl('data:image/svg+xml;base64,PHN2Zy8+'), null);
    assert.equal(sanitizeLogoUrl('data:text/html,<script>alert(1)</script>'), null);
    assert.equal(sanitizeLogoUrl('//evil.example/logo.png'), null);
    assert.equal(sanitizeLogoUrl('http://insecure.example/logo.png'), null);
    assert.equal(sanitizeLogoUrl('/../etc/passwd'), null);
  });

  it('escapeSqlString neutralizes single quotes, backslashes, and control characters', () => {
    const payload = "O'Brien\\'; DROP TABLE usuarios; --\n";
    const escaped = escapeSqlString(payload);
    assert.equal(escaped, "O''Brien\\\\''; DROP TABLE usuarios; --\\n");
  });

  it('hashes and verifies passwords with salted PBKDF2 (150k) and preserves legacy 100k verification', async () => {
    const { hash, salt, iterations } = await hashPasswordWithSalt('Alberca#2026!');
    assert.equal(iterations, PBKDF2_ITERATIONS);
    assert.notEqual(hash, 'Alberca#2026!');
    assert.equal(await verifyPasswordHash('Alberca#2026!', hash, salt, iterations), true);
    assert.equal(await verifyPasswordHash('WrongPass123!', hash, salt, iterations), false);

    // Legacy 100k verification compatibility
    const legacy = await hashPasswordWithSalt('Natacion2026!', undefined, LEGACY_PBKDF2_ITERATIONS);
    assert.equal(await verifyPasswordHash('Natacion2026!', legacy.hash, legacy.salt), true);
  });

  it('enforces strong password policy (10+ chars, upper, lower, number, symbol)', () => {
    assert.equal(validatePasswordStrength('Short1!').valid, false);
    assert.equal(validatePasswordStrength('solominusculas1!').valid, false);
    assert.equal(validatePasswordStrength('SOLOMAYUSCULAS1!').valid, false);
    assert.equal(validatePasswordStrength('SinNumeros!').valid, false);
    assert.equal(validatePasswordStrength('SinSimbolo2026').valid, false);
    assert.equal(validatePasswordStrength('Alberca#2026!').valid, true);
  });

  it('enforces progressive lockout backoff on repeated failed logins and clears on success', () => {
    const store = new Map<string, ThrottleEntry>();
    const baseTime = 1_000_000;
    for (let i = 0; i < 4; i++) {
      const res = recordLoginFailure(store, 'admin', baseTime);
      assert.equal(res.locked, false);
    }
    const fifth = recordLoginFailure(store, 'admin', baseTime);
    assert.equal(fifth.locked, true);
    assert.equal(fifth.retryAfterSec, 30);
    assert.equal(checkLoginThrottle(store, 'admin', baseTime + 5000).allowed, false);
    assert.equal(checkLoginThrottle(store, 'admin', baseTime + 35000).allowed, true);

    // Second lockout cycle escalates to 60s
    const secondCycle = baseTime + 40_000;
    for (let i = 0; i < 4; i++) {
      recordLoginFailure(store, 'admin', secondCycle);
    }
    const tenth = recordLoginFailure(store, 'admin', secondCycle);
    assert.equal(tenth.locked, true);
    assert.equal(tenth.retryAfterSec, 60);

    clearLoginFailures(store, 'admin');
    assert.equal(checkLoginThrottle(store, 'admin', secondCycle + 1000).allowed, true);
  });

  it('detects session expiration after inactivity timeout', () => {
    const start = 2_000_000;
    assert.equal(isSessionExpired(start, start + SESSION_IDLE_TIMEOUT_MS - 1), false);
    assert.equal(isSessionExpired(start, start + SESSION_IDLE_TIMEOUT_MS), true);
  });

  it('sanitizeBrandName strips angle brackets and falls back safely', () => {
    assert.equal(sanitizeBrandName('  <script>Club</script>  '), 'scriptClub/script');
    assert.equal(sanitizeBrandName('   '), 'SWIMCONTROL');
  });

  it('enforces Super Usuario vs Administrador password-management RBAC strictly', () => {
    assert.equal(isSuperAdminRole('superadmin'), true);
    assert.equal(isSuperAdminRole('admin'), false);
    assert.equal(isAdminRole('superadmin'), true);
    assert.equal(isAdminRole('admin'), true);
    assert.equal(isAdminRole('oficina'), false);

    assert.equal(canManageOtherPasswords('superadmin'), true);
    assert.equal(canManageOtherPasswords('admin'), false);
    assert.equal(canManageOtherPasswords('oficina'), false);

    const superUser = { username: 'admin', role: 'superadmin' };
    const admin1 = { username: 'admin1', role: 'admin' };
    const oficina = { username: 'oficina', role: 'oficina' };

    // Super Usuario can update any account
    assert.equal(canUpdateTargetPassword(superUser, 'admin'), true);
    assert.equal(canUpdateTargetPassword(superUser, 'admin1'), true);
    assert.equal(canUpdateTargetPassword(superUser, 'oficina'), true);
    assert.equal(canUpdateTargetPassword(superUser, 'crono1'), true);

    // admin1 can ONLY update its own password, NEVER other accounts
    assert.equal(canUpdateTargetPassword(admin1, 'admin1'), true);
    assert.equal(canUpdateTargetPassword(admin1, 'admin'), false);
    assert.equal(canUpdateTargetPassword(admin1, 'oficina'), false);
    assert.equal(canUpdateTargetPassword(admin1, 'crono1'), false);

    // Non-admin accounts cannot update any passwords
    assert.equal(canUpdateTargetPassword(oficina, 'oficina'), false);
    assert.equal(canUpdateTargetPassword(oficina, 'admin1'), false);
  });

  it('seeds admin as superadmin and admin1 as admin with salted PBKDF2 hashes (no plaintext)', () => {
    const superAdmin = INITIAL_USERS.find((u) => u.username === 'admin');
    const admin1 = INITIAL_USERS.find((u) => u.username === 'admin1');
    assert.ok(superAdmin, 'admin seed user must exist');
    assert.ok(admin1, 'admin1 seed user must exist');
    assert.equal(superAdmin.role, 'superadmin');
    assert.equal(admin1.role, 'admin');
    assert.equal(admin1.password, undefined);
    assert.equal(superAdmin.password, undefined);
    assert.equal(admin1.passwordIterations, PBKDF2_ITERATIONS);
    assert.ok(admin1.passwordHash && admin1.passwordHash.length === 64);
    assert.ok(admin1.passwordSalt && admin1.passwordSalt.length === 32);
  });

  it('syncAndMigrateSeedUsers promotes legacy admin to superadmin preserving custom hash and injects admin1', () => {
    const legacyUsers: UserAccount[] = [
      {
        username: 'admin',
        name: 'Administrador General',
        role: 'admin',
        passwordHash: 'custom_existing_hash_abc123',
        passwordSalt: 'custom_salt_xyz',
        passwordIterations: 150000,
      },
      {
        username: 'oficina',
        name: 'Oficina Mayor',
        role: 'oficina',
        passwordHash: 'oficina_hash',
        passwordSalt: 'oficina_salt',
        passwordIterations: 150000,
      },
    ];

    const { users: migrated, changed } = syncAndMigrateSeedUsers(legacyUsers, INITIAL_USERS);
    assert.equal(changed, true);

    const upgradedAdmin = migrated.find((u) => u.username === 'admin');
    const injectedAdmin1 = migrated.find((u) => u.username === 'admin1');
    assert.ok(upgradedAdmin);
    assert.ok(injectedAdmin1);
    assert.equal(upgradedAdmin.role, 'superadmin');
    assert.equal(upgradedAdmin.name, 'Super Usuario');
    assert.equal(upgradedAdmin.passwordHash, 'custom_existing_hash_abc123');
    assert.equal(injectedAdmin1.role, 'admin');

    // Second pass is idempotent
    const secondPass = syncAndMigrateSeedUsers(migrated, INITIAL_USERS);
    assert.equal(secondPass.changed, false);
  });
});
