import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeSquareCrop,
  getProfileAvatarUrl,
  isValidAvatarFile,
  MAX_AVATAR_BYTES,
} from './avatarUtils';

test('getProfileAvatarUrl returns custom avatar when set and falls back when empty', () => {
  assert.equal(getProfileAvatarUrl(undefined, '/fallback.jpg'), '/fallback.jpg');
  assert.equal(getProfileAvatarUrl('   ', '/fallback.jpg'), '/fallback.jpg');
  assert.equal(
    getProfileAvatarUrl('data:image/jpeg;base64,abc', '/fallback.jpg'),
    'data:image/jpeg;base64,abc'
  );
});

test('isValidAvatarFile validates image MIME type and size bounds', () => {
  assert.equal(isValidAvatarFile({ type: 'image/png', size: 12000 }).ok, true);
  assert.equal(isValidAvatarFile({ type: 'application/pdf', size: 12000 }).ok, false);
  assert.equal(isValidAvatarFile({ type: 'image/jpeg', size: 0 }).ok, false);
  assert.equal(
    isValidAvatarFile({ type: 'image/jpeg', size: MAX_AVATAR_BYTES + 1 }).ok,
    false
  );
});

test('computeSquareCrop center-crops landscape and portrait images cleanly', () => {
  assert.deepEqual(computeSquareCrop(1200, 800, 320), {
    sx: 200,
    sy: 0,
    sw: 800,
    sh: 800,
    size: 320,
  });
  assert.deepEqual(computeSquareCrop(600, 1000, 320), {
    sx: 0,
    sy: 200,
    sw: 600,
    sh: 600,
    size: 320,
  });
  assert.deepEqual(computeSquareCrop(200, 200, 320), {
    sx: 0,
    sy: 0,
    sw: 200,
    sh: 200,
    size: 200,
  });
});
