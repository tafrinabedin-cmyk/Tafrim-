import test from 'node:test';
import assert from 'node:assert/strict';
import { RELEASE_CALENDAR, STORE_ITEMS } from '../data/storeCatalog';
import {
  addIdToList,
  buildProfileLink,
  cleanVoiceTranscript,
  filterReleaseEvents,
  filterStoreItems,
  formatDurationSeconds,
  isValidHttpsUrl,
  normalizeUsername,
  parseProfileUsernameFromLocation,
  removeIdFromList,
  resolveProfileUsername,
  sortStoreItems,
  toggleIdInList,
  validatePublishForm,
} from './storeLogic';

test('filterStoreItems filters accurately by page tab and search query', () => {
  assert.equal(filterStoreItems(STORE_ITEMS, 'Home', '').length, 5);
  assert.equal(filterStoreItems(STORE_ITEMS, 'Games', '').length, 3);
  assert.equal(filterStoreItems(STORE_ITEMS, 'Apps', '').length, 2);

  const asphalt = filterStoreItems(STORE_ITEMS, 'Home', 'asphalt');
  assert.equal(asphalt.length, 1);
  assert.equal(asphalt[0]?.id, 'asphalt-8');

  const gamesOnlyMinecraft = filterStoreItems(STORE_ITEMS, 'Games', 'photoshop');
  assert.equal(gamesOnlyMinecraft.length, 0);
});

test('sortStoreItems sorts by rating and name without mutating source array', () => {
  const byName = sortStoreItems(STORE_ITEMS, 'name');
  assert.deepEqual(
    byName.map((item) => item.name),
    ['Asphalt 8', 'Minecraft', 'Photoshop', 'RGT', 'TAFRIM GAMING'],
  );

  const byRating = sortStoreItems(STORE_ITEMS, 'rating');
  assert.equal(byRating[0]?.rating, 4.9);
  assert.equal(STORE_ITEMS[0]?.id, 'rgt');
});

test('filterReleaseEvents filters upcoming events by category', () => {
  assert.equal(filterReleaseEvents(RELEASE_CALENDAR, 'All').length, RELEASE_CALENDAR.length);
  const appsOnly = filterReleaseEvents(RELEASE_CALENDAR, 'Apps');
  assert.ok(appsOnly.length > 0);
  assert.ok(appsOnly.every((ev) => ev.category === 'Apps'));
});

test('install and reminder list transitions are deterministic and idempotent', () => {
  const installed = addIdToList(['rgt'], 'minecraft');
  assert.deepEqual(installed, ['rgt', 'minecraft']);
  assert.deepEqual(addIdToList(installed, 'rgt'), ['rgt', 'minecraft']);
  assert.deepEqual(removeIdFromList(installed, 'rgt'), ['minecraft']);

  const toggledOn = toggleIdInList([], 'rel-rgt-sector-zero');
  assert.deepEqual(toggledOn, ['rel-rgt-sector-zero']);
  assert.deepEqual(toggleIdInList(toggledOn, 'rel-rgt-sector-zero'), []);
});

test('cleanVoiceTranscript and formatDurationSeconds normalize spoken output', () => {
  assert.equal(cleanVoiceTranscript('  Minecraft.  '), 'Minecraft');
  assert.equal(cleanVoiceTranscript('Find   racing   games?!'), 'Find racing games');
  assert.equal(formatDurationSeconds(0), '0:00');
  assert.equal(formatDurationSeconds(65), '1:05');
});

test('isValidHttpsUrl and validatePublishForm enforce strict HTTPS and required media', () => {
  assert.equal(isValidHttpsUrl('https://play.rgt.gg/orbit'), true);
  assert.equal(isValidHttpsUrl('http://play.rgt.gg/orbit'), false);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl('not a url'), false);

  assert.ok(
    validatePublishForm({
      name: '',
      url: 'https://example.com',
      description: 'Test',
      logoUrl: 'data:image/png;base64,abc',
      screenshots: ['data:image/png;base64,def'],
    })?.includes('complete all fields'),
  );

  assert.ok(
    validatePublishForm({
      name: 'Orbit Drift',
      url: 'http://example.com/game',
      description: 'Space racer',
      logoUrl: 'data:image/png;base64,abc',
      screenshots: ['data:image/png;base64,def'],
    })?.includes('HTTPS'),
  );

  assert.equal(
    validatePublishForm({
      name: 'Orbit Drift',
      url: 'https://example.com/game',
      description: 'Space racer',
      logoUrl: 'data:image/png;base64,abc',
      screenshots: ['data:image/png;base64,def'],
    }),
    null,
  );
});

test('profile username normalization, link building, and location parsing', () => {
  assert.equal(normalizeUsername(' @Tafrim '), 'tafrim');
  assert.equal(normalizeUsername('Tafrim Gaming!'), 'tafrim-gaming');
  assert.equal(resolveProfileUsername('   ', 'tafrim'), 'tafrim');

  assert.equal(
    buildProfileLink('https://rgt.store/', 'tafrim'),
    'https://rgt.store/profile/tafrim',
  );
  assert.equal(
    buildProfileLink('http://localhost:3000', '@Orbit_Dev'),
    'http://localhost:3000/profile/orbit_dev',
  );

  assert.equal(parseProfileUsernameFromLocation('/u/tafrim', ''), 'tafrim');
  assert.equal(parseProfileUsernameFromLocation('/profile/Tafrim_Dev/', ''), 'tafrim_dev');
  assert.equal(parseProfileUsernameFromLocation('/', '?profile=tafrim'), 'tafrim');
  assert.equal(parseProfileUsernameFromLocation('/', ''), null);
});
