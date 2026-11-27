import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CONFIG,
  mergeConfig,
  stripHarakat,
  sanitizeNisn,
  safeUrl,
  ytId,
  splitGroups,
  computeWheelTarget,
  computeStudentStats,
  computeClassEval,
  validateBannerInput,
  wrapWordsByLimit,
  GAME_HEROES,
  DEFAULT_GAME_PROFILE,
  getHeroById,
  normalizeGameModeId,
  computeRankInfo,
  updateGameProfile,
  buildMufrodatQuestion,
  buildGameQuestion,
  validateQuizInput,
  purchaseShopItem,
  equipShopItem,
  advanceFarmPlot,
  harvestFarmPlot,
  pickRandomFish,
  resolve2PDuelState,
  pickHintEliminationIndices,
  computeSpellDamage,
  computeSafeZoneRadius,
  VILLAGE_ZONES,
  restAtHome,
  buyLivestock,
  feedLivestock,
  resolveSoccerShot,
  findNearestVillageZone
} from './logic.js';

test('mergeConfig preserves defaults and nested banners array', () => {
  const merged = mergeConfig({ title: 'Custom Title', classDesc: { '7': 'Baru' } });
  assert.equal(merged.title, 'Custom Title');
  assert.equal(merged.classDesc['7'], 'Baru');
  assert.equal(merged.classDesc['8'], DEFAULT_CONFIG.classDesc['8']);
  assert.ok(Array.isArray(merged.banners) && merged.banners.length >= 3);
  assert.ok(Array.isArray(merged.quizBank) && merged.quizBank.length >= 8);
});

test('stripHarakat removes Arabic diacritics when disabled', () => {
  const word = 'مَدْرَسَةٌ';
  assert.equal(stripHarakat(word, true), word);
  assert.equal(stripHarakat(word, false), 'مدرسة');
});

test('sanitizeNisn strips non-alphanumeric characters', () => {
  assert.equal(sanitizeNisn(' 123-456/AB '), '123456AB');
});

test('safeUrl allows https, local /assets/images/, and image data URIs while rejecting javascript:', () => {
  assert.equal(safeUrl('https://example.com/a.png'), 'https://example.com/a.png');
  assert.equal(safeUrl('/assets/images/test.jpg'), '/assets/images/test.jpg');
  assert.equal(safeUrl('javascript:alert(1)'), '');
});

test('ytId extracts 11-char YouTube video IDs', () => {
  assert.equal(ytId('https://www.youtube.com/watch?v=5D344BInMmg'), '5D344BInMmg');
  assert.equal(ytId('https://youtu.be/3Q3_N9Z9y_M'), '3Q3_N9Z9y_M');
  assert.equal(ytId('not-a-youtube-url'), '');
});

test('splitGroups distributes names evenly across groups', () => {
  const groups = splitGroups(['A', 'B', 'C', 'D', 'E'], 2, () => 0.1);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].length + groups[1].length, 5);
  assert.ok(Math.abs(groups[0].length - groups[1].length) <= 1);
});

test('computeWheelTarget advances forward cleanly', () => {
  const next = computeWheelTarget(40, 2, 6, 5, 0);
  assert.ok(next > 40 + 360 * 5);
});

test('computeStudentStats and computeClassEval compute accurate averages', () => {
  const stu = { nisn: '101', name: 'Ali', cls: '7', nilai: [{ val: 80, tgl: '2026-11-01' }, { val: 90, tgl: '2026-11-10' }] };
  assert.deepEqual(computeStudentStats(stu), { count: 2, avg: 85 });

  const evalRes = computeClassEval({
    '101': stu,
    '102': { nisn: '102', name: 'Bilal', cls: '7', nilai: [{ val: 60, tgl: '2026-11-05' }] }
  }, '7', '2026-11', 75);
  assert.equal(evalRes.scoredCount, 2);
  assert.equal(evalRes.belowCount, 1);
  assert.equal(evalRes.classAvg, 72.5);
  assert.equal(evalRes.highest, 85);
});

test('validateBannerInput rejects empty title and arab, accepts valid input', () => {
  assert.equal(validateBannerInput({ title: '  ', arab: '' }).ok, false);
  const ok = validateBannerInput({ title: 'Festival Arab', arab: '', subtitle: 'Kelas 7-9' });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.title, 'Festival Arab');
});

test('wrapWordsByLimit wraps long text cleanly without dropping words', () => {
  const lines = wrapWordsByLimit('Selamat datang di ruang belajar bahasa Arab interaktif', 20);
  assert.ok(lines.length >= 2);
  assert.equal(lines.join(' '), 'Selamat datang di ruang belajar bahasa Arab interaktif');
});

test('computeRankInfo and updateGameProfile progress ranks accurately', () => {
  const r1 = computeRankInfo(0);
  assert.equal(r1.level, 1);
  assert.equal(r1.title, 'Santri Pemula');
  assert.equal(r1.progressPct, 0);

  const r2 = computeRankInfo(150);
  assert.equal(r2.level, 2);
  assert.equal(r2.title, 'Penjelajah Kata');

  const updated = updateGameProfile(DEFAULT_GAME_PROFILE, {
    earnedXp: 320,
    earnedCoins: 45,
    score: 980,
    correctCount: 12
  });
  assert.equal(updated.xp, 320);
  assert.equal(updated.coins, 65);
  assert.equal(updated.bestScore, 980);
  assert.equal(updated.gamesPlayed, 1);
  assert.equal(updated.wordsMastered, 12);
  assert.equal(computeRankInfo(updated.xp).level, 3);
  assert.equal(getHeroById('aisyah').id, 'aisyah');
  assert.equal(getHeroById('unknown').id, GAME_HEROES[0].id);
  assert.equal(normalizeGameModeId('relax'), 'relax');
  assert.equal(normalizeGameModeId('waves'), 'adventure');
});

test('buildMufrodatQuestion and buildGameQuestion build valid 4-option mufrodat & materi questions', () => {
  const q = buildMufrodatQuestion(DEFAULT_CONFIG.mufrodat, '8', [], () => 0.35);
  assert.equal(String(q.target.cls), '8');
  assert.equal(q.options.length, 4);
  assert.equal(q.options.filter(o => o.isCorrect).length, 1);
  assert.equal(q.options[q.correctIndex].text, q.target.text);
  const uniqueTexts = new Set(q.options.map(o => o.text.toLowerCase()));
  assert.equal(uniqueTexts.size, 4);

  const materiQ = buildGameQuestion(DEFAULT_CONFIG, { clsFilter: '9', questionType: 'materi' }, () => 0.2);
  assert.equal(materiQ.kind, 'materi');
  assert.equal(materiQ.options.length, 4);
  assert.equal(materiQ.options.filter(o => o.isCorrect).length, 1);

  assert.equal(validateQuizInput({ question: '', options: ['a', 'b', 'c', 'd'], correctIndex: 0 }).ok, false);
  assert.equal(validateQuizInput({ question: 'Apa arti ...?', options: ['A', 'B', 'C', 'D'], correctIndex: 2 }).ok, true);
});

test('shop purchase and equip update coins and ownership cleanly', () => {
  const poor = { ...DEFAULT_GAME_PROFILE, coins: 10 };
  const fail = purchaseShopItem(poor, 'costume', 'andalus');
  assert.equal(fail.ok, false);

  const rich = { ...DEFAULT_GAME_PROFILE, coins: 100 };
  const bought = purchaseShopItem(rich, 'costume', 'andalus');
  assert.equal(bought.ok, true);
  assert.equal(bought.profile.coins, 60);
  assert.equal(bought.profile.equippedCostume, 'andalus');
  assert.ok(bought.profile.ownedCostumes.includes('andalus'));

  const boughtPet = purchaseShopItem(bought.profile, 'pet', 'hudhud');
  assert.equal(boughtPet.ok, true);
  assert.equal(boughtPet.profile.equippedPet, 'hudhud');

  const unownedEquip = equipShopItem(DEFAULT_GAME_PROFILE, 'pet', 'falcon');
  assert.equal(unownedEquip.ok, false);
});

test('farm growth, harvest bonus, fishing rarity, and 2P duel resolution work accurately', () => {
  const plantedAt = 10000;
  const plot = { idx: 0, cropId: 'kurma', plantedAt, boostSec: 0 };
  const mid = advanceFarmPlot(plot, plantedAt + 10000);
  assert.equal(mid.status, 'growing');
  assert.equal(mid.pct, 50);

  const ready = advanceFarmPlot(plot, plantedAt + 25000);
  assert.equal(ready.status, 'ready');
  const harvested = harvestFarmPlot(plot, plantedAt + 25000, 'hudhud');
  assert.equal(harvested.ok, true);
  assert.equal(harvested.coins, 17); // 14 * 1.2 rounded
  assert.equal(harvested.nextPlot.cropId, null);

  const rareFish = pickRandomFish('cat', () => 0.99);
  assert.ok(rareFish && rareFish.coins > 0);

  assert.deepEqual(resolve2PDuelState(4, 6, 7), { finished: false, winner: 0 });
  assert.deepEqual(resolve2PDuelState(7, 5, 7), { finished: true, winner: 1 });
  assert.deepEqual(resolve2PDuelState(3, 7, 7), { finished: true, winner: 2 });
});

test('pickHintEliminationIndices returns 2 distinct wrong indices and never touches correctIndex', () => {
  const q = buildMufrodatQuestion(DEFAULT_CONFIG.mufrodat, '7', [], () => 0.4);
  const elim = pickHintEliminationIndices(q.options, q.correctIndex, 2, () => 0.5);
  assert.equal(elim.length, 2);
  assert.notEqual(elim[0], elim[1]);
  assert.ok(!elim.includes(q.correctIndex));
});

test('computeSpellDamage scales cleanly with combo and ultimate', () => {
  assert.equal(computeSpellDamage(0, false), 1);
  assert.equal(computeSpellDamage(2, false), 2);
  assert.equal(computeSpellDamage(5, false), 3);
  assert.equal(computeSpellDamage(1, true), 4);
});

test('computeSafeZoneRadius shrinks monotonically and clamps at minRadius', () => {
  assert.equal(computeSafeZoneRadius(0, 90, 520, 140), 520);
  const mid = computeSafeZoneRadius(45, 90, 520, 140);
  assert.equal(mid, 330);
  assert.equal(computeSafeZoneRadius(150, 90, 520, 140), 140);
});

test('village rest, livestock adoption/feeding, soccer penalty, and zone proximity work accurately', () => {
  const tired = { ...DEFAULT_GAME_PROFILE, energy: 40, coins: 100, xp: 10, lastRestAt: 0 };
  const rested = restAtHome(tired, 100000);
  assert.equal(rested.profile.energy, 100);
  assert.equal(rested.awardBonus, true);
  assert.equal(rested.profile.coins, 106);

  const quickRest = restAtHome(rested.profile, 105000, 25);
  assert.equal(quickRest.awardBonus, false);
  assert.equal(quickRest.profile.coins, 106);

  const adoptedGoat = buyLivestock(rested.profile, 'goat');
  assert.equal(adoptedGoat.ok, true);
  assert.equal(adoptedGoat.profile.coins, 106 - 45);
  assert.equal(adoptedGoat.profile.livestock.goat.owned, true);

  const fed = feedLivestock(adoptedGoat.profile, 'chicken', 200000);
  assert.equal(fed.ok, true);
  assert.equal(fed.coins, 10);

  const fedAgain = feedLivestock(fed.profile, 'chicken', 205000);
  assert.equal(fedAgain.ok, false);

  assert.equal(resolveSoccerShot('left', 'right', true).goal, true);
  assert.equal(resolveSoccerShot('left', 'left', true).goal, false);
  assert.equal(resolveSoccerShot('left', 'right', false).outcome, 'wrong_answer');

  const nearKoloseum = findNearestVillageZone(580, 130, VILLAGE_ZONES);
  assert.equal(nearKoloseum?.id, 'koloseum');
  assert.equal(findNearestVillageZone(10, 10, VILLAGE_ZONES), null);
});
