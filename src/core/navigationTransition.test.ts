import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNavigateTransitionDirection,
  getPageTransitionClass,
  getRootTabForScreen,
  getTabTransitionDirection,
} from './navigationTransition.ts';

test('getRootTabForScreen maps root tabs including vaccines in postpartum mode', () => {
  assert.equal(getRootTabForScreen('home'), 'home');
  assert.equal(getRootTabForScreen('calendar'), 'calendar');
  assert.equal(getRootTabForScreen('vaccines'), 'calendar');
  assert.equal(getRootTabForScreen('tools'), 'tools');
  assert.equal(getRootTabForScreen('profile'), 'profile');
  assert.equal(getRootTabForScreen('water_tracker'), null);
});

test('getTabTransitionDirection selects horizontal direction between tabs', () => {
  assert.equal(getTabTransitionDirection('home', 'calendar', 'home', 'pregnancy'), 'tab-forward');
  assert.equal(getTabTransitionDirection('home', 'profile', 'home', 'pregnancy'), 'tab-forward');
  assert.equal(getTabTransitionDirection('profile', 'tools', 'profile', 'pregnancy'), 'tab-back');
  assert.equal(getTabTransitionDirection('calendar', 'home', 'vaccines', 'postpartum'), 'tab-back');
});

test('getTabTransitionDirection returns none on active root and pop from sub-screen', () => {
  assert.equal(getTabTransitionDirection('tools', 'tools', 'tools', 'pregnancy'), 'none');
  assert.equal(getTabTransitionDirection('calendar', 'calendar', 'vaccines', 'postpartum'), 'none');
  assert.equal(getTabTransitionDirection('tools', 'tools', 'water_tracker', 'pregnancy'), 'pop');
});

test('getNavigateTransitionDirection handles push, pop, and tab-to-tab transitions', () => {
  assert.equal(getNavigateTransitionDirection('tools', 'water_tracker'), 'push');
  assert.equal(getNavigateTransitionDirection('water_tracker', 'diary'), 'push');
  assert.equal(getNavigateTransitionDirection('water_tracker', 'home'), 'pop');
  assert.equal(getNavigateTransitionDirection('home', 'tools'), 'tab-forward');
  assert.equal(getNavigateTransitionDirection('profile', 'calendar'), 'tab-back');
  assert.equal(getNavigateTransitionDirection('home', 'home'), 'none');
});

test('getPageTransitionClass maps each direction to the right CSS utility class', () => {
  assert.equal(getPageTransitionClass('tab-forward'), 'animate-page-tab-forward');
  assert.equal(getPageTransitionClass('tab-back'), 'animate-page-tab-back');
  assert.equal(getPageTransitionClass('push'), 'animate-page-push');
  assert.equal(getPageTransitionClass('pop'), 'animate-page-pop');
  assert.equal(getPageTransitionClass('fade'), 'animate-page-fade');
  assert.equal(getPageTransitionClass('none'), '');
});
