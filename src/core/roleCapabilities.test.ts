import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoleCapabilities, isToolAllowedForMode } from './roleCapabilities';

test('cycle mode excludes pregnancy and postpartum-only tools', () => {
  assert.equal(isToolAllowedForMode('cycle', 'kick_meter'), false);
  assert.equal(isToolAllowedForMode('cycle', 'contraction_timer'), false);
  assert.equal(isToolAllowedForMode('cycle', 'checklist'), false);
  assert.equal(isToolAllowedForMode('cycle', 'baby_log'), false);
  assert.equal(isToolAllowedForMode('cycle', 'vaccines'), false);

  assert.equal(isToolAllowedForMode('cycle', 'water_tracker'), true);
  assert.equal(isToolAllowedForMode('cycle', 'mood_checkin'), true);
  assert.equal(isToolAllowedForMode('cycle', 'vitals'), true);
  assert.equal(isToolAllowedForMode('cycle', 'diary'), true);
});

test('pregnancy mode exposes pregnancy trackers and excludes baby-only logs', () => {
  assert.equal(isToolAllowedForMode('pregnancy', 'kick_meter'), true);
  assert.equal(isToolAllowedForMode('pregnancy', 'contraction_timer'), true);
  assert.equal(isToolAllowedForMode('pregnancy', 'checklist'), true);
  assert.equal(isToolAllowedForMode('pregnancy', 'water_tracker'), true);

  assert.equal(isToolAllowedForMode('pregnancy', 'baby_log'), false);
  assert.equal(isToolAllowedForMode('pregnancy', 'vaccines'), false);
});

test('postpartum mode exposes baby & recovery logs and excludes kick meter and contractions', () => {
  assert.equal(isToolAllowedForMode('postpartum', 'baby_log'), true);
  assert.equal(isToolAllowedForMode('postpartum', 'vaccines'), true);
  assert.equal(isToolAllowedForMode('postpartum', 'mood_checkin'), true);

  assert.equal(isToolAllowedForMode('postpartum', 'kick_meter'), false);
  assert.equal(isToolAllowedForMode('postpartum', 'contraction_timer'), false);
  assert.equal(isToolAllowedForMode('postpartum', 'checklist'), false);
});

test('partner mode focuses on shared prep and sync and excludes mom-only tracking', () => {
  assert.equal(isToolAllowedForMode('partner', 'partner_sync'), true);
  assert.equal(isToolAllowedForMode('partner', 'checklist'), true);
  assert.equal(isToolAllowedForMode('partner', 'report_vault'), true);
  assert.equal(isToolAllowedForMode('partner', 'doctor_summary'), true);

  assert.equal(isToolAllowedForMode('partner', 'kick_meter'), false);
  assert.equal(isToolAllowedForMode('partner', 'contraction_timer'), false);
  assert.equal(isToolAllowedForMode('partner', 'baby_log'), false);
  assert.equal(isToolAllowedForMode('partner', 'mood_checkin'), false);
});

test('every mode defines balanced featured tools, quick menu actions, and gooey actions', () => {
  for (const mode of ['cycle', 'pregnancy', 'postpartum', 'partner'] as const) {
    const cfg = getRoleCapabilities(mode);
    assert.equal(cfg.featuredTools.length, 2);
    assert.equal(cfg.gooeyActions.length, 4);
    assert.ok(cfg.bodyTools.length >= 2);
    assert.ok(cfg.mindTools.length >= 3);
    assert.ok(cfg.menuShortcuts.length >= 3);
    for (const id of cfg.featuredTools) {
      assert.equal(isToolAllowedForMode(mode, id), true, `Featured ${id} not allowed in ${mode}`);
    }
    for (const id of cfg.bodyTools) {
      assert.equal(isToolAllowedForMode(mode, id), true, `Body ${id} not allowed in ${mode}`);
    }
    for (const id of cfg.mindTools) {
      assert.equal(isToolAllowedForMode(mode, id), true, `Mind ${id} not allowed in ${mode}`);
    }
  }
});
