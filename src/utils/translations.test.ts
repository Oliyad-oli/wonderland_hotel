import test from 'node:test';
import assert from 'node:assert/strict';
import { TRANSLATIONS } from '../i18n/translations.ts';

function collectKeyPaths(obj: unknown, prefix = ''): string[] {
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) => collectKeyPaths(item, `${prefix}[${idx}]`));
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([k, v]) =>
      collectKeyPaths(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [prefix];
}

test('English, Amharic, and Afaan Oromoo translation dictionaries have exact structural parity', () => {
  const enKeys = collectKeyPaths(TRANSLATIONS.en).sort();
  const amKeys = collectKeyPaths(TRANSLATIONS.am).sort();
  const omKeys = collectKeyPaths(TRANSLATIONS.om).sort();
  assert.deepEqual(enKeys, amKeys);
  assert.deepEqual(enKeys, omKeys);
});

test('All Amharic and Afaan Oromoo translation strings are non-empty', () => {
  for (const lang of ['am', 'om'] as const) {
    const stack: unknown[] = [TRANSLATIONS[lang]];
    while (stack.length > 0) {
      const current = stack.pop();
      if (typeof current === 'string') {
        assert.ok(current.trim().length > 0);
      } else if (Array.isArray(current)) {
        stack.push(...current);
      } else if (current && typeof current === 'object') {
        stack.push(...Object.values(current));
      }
    }
  }
});

test('Afaan Oromoo required headline, navigation, and CTA strings match specification', () => {
  assert.equal(
    TRANSLATIONS.om.hero.headline,
    'Karra Jugol Seena-Qabeessa Biratti — Harar Keessatti Boqonnaa Guutuu'
  );
  assert.equal(TRANSLATIONS.om.nav.home, 'Mana');
  assert.equal(TRANSLATIONS.om.nav.rooms, 'Kutaalee');
  assert.equal(TRANSLATIONS.om.nav.dining, 'Nyaataafi Boqonnaa');
  assert.equal(TRANSLATIONS.om.nav.explore, 'Harar Daawwadhaa');
  assert.equal(TRANSLATIONS.om.nav.gallery, 'Suuraalee');
  assert.equal(TRANSLATIONS.om.nav.contact, 'Nu Quunnamaa');
  assert.equal(TRANSLATIONS.om.nav.bookStay, 'Amma Qabadhaa');
});
