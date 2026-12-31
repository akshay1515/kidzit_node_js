import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_CONTENT_SCREENS, getSectionInfo } from './sectionInfo';

test('every interactive app screen has complete info title, category, summary, and how-to steps', () => {
  for (const screen of APP_CONTENT_SCREENS) {
    const info = getSectionInfo(screen, 'pregnancy');
    assert.ok(info, `Missing section info for screen "${screen}"`);
    assert.ok(info.title.trim().length >= 3, `Title too short for "${screen}"`);
    assert.ok(info.category.trim().length >= 3, `Category too short for "${screen}"`);
    assert.ok(info.summary.trim().length >= 20, `Summary too short for "${screen}"`);
    assert.ok(
      Array.isArray(info.howToUse) && info.howToUse.length >= 2,
      `Expected at least 2 how-to steps for "${screen}"`
    );
    for (const step of info.howToUse) {
      assert.ok(step.trim().length >= 10, `Step too short in "${screen}"`);
    }
  }
});

test('home returns tailored guide copy for all four journey modes', () => {
  const preg = getSectionInfo('home', 'pregnancy');
  const cycle = getSectionInfo('home', 'cycle');
  const partner = getSectionInfo('home', 'partner');
  const post = getSectionInfo('home', 'postpartum');

  assert.equal(preg?.title, 'Pregnancy Home');
  assert.equal(cycle?.title, 'Cycle Dashboard');
  assert.equal(partner?.title, 'Partner Dashboard');
  assert.equal(post?.title, 'Postpartum & Baby Home');
});

test('calendar adapts its guide copy in postpartum growth mode', () => {
  const normal = getSectionInfo('calendar', 'pregnancy');
  const postpartum = getSectionInfo('calendar', 'postpartum');
  assert.equal(normal?.title, 'Calendar & Schedule');
  assert.equal(postpartum?.title, 'Growth & Milestones');
});

test('onboarding and splash screens return null info', () => {
  assert.equal(getSectionInfo('splash', 'pregnancy'), null);
  assert.equal(getSectionInfo('login', 'pregnancy'), null);
});
