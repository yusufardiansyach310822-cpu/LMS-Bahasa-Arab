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
  VILLAGE_WORLD,
  VILLAGE_ZONES,
  VILLAGE_NPCS,
  restAtHome,
  buyLivestock,
  feedLivestock,
  resolveSoccerShot,
  computeCameraViewport,
  applyShopDiscount,
  findNearestVillageZone,
  cookVillageDish,
  resolveTreasureDig,
  resolveLibraryChallenge,
  getMufrodatKey,
  filterMufrodatItems,
  getMufrodatMasteryStats,
  normalizeVideoItem,
  filterVideos,
  formatGroupsForCopy,
  reorderArrayItem,
  pickRandomMufrodatSummary,
  getMeetingKey,
  getClassProgressStats,
  parseHiwarLines,
  formatHiwarLines,
  getClassroomMufrodat,
  getClassroomQuizPool,
  evaluateStudentPerformance,
  computeAdminOverviewStats,
  buildClassGradesCsv,
  filterQuizItems,
  applyBulkGrades,
  validateBackupPayload,
  pickWordOfTheDay,
  updateDailyStreak,
  claimDailyMissionBonus,
  buildCertificateData,
  createCleanStarterConfig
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

  const nearKoloseum = findNearestVillageZone(1125, 225, VILLAGE_ZONES);
  assert.equal(nearKoloseum?.id, 'koloseum');
  assert.equal(findNearestVillageZone(10, 10, VILLAGE_ZONES), null);
  assert.ok(VILLAGE_NPCS.length >= 11);

  const camOrigin = computeCameraViewport(0, 0, VILLAGE_WORLD.w, VILLAGE_WORLD.h, VILLAGE_WORLD.viewW, VILLAGE_WORLD.viewH);
  assert.deepEqual(camOrigin, { camX: 0, camY: 0 });
  const camCenter = computeCameraViewport(1000, 630, VILLAGE_WORLD.w, VILLAGE_WORLD.h, VILLAGE_WORLD.viewW, VILLAGE_WORLD.viewH);
  assert.deepEqual(camCenter, { camX: 380, camY: 280 });
  const camMax = computeCameraViewport(2000, 1260, VILLAGE_WORLD.w, VILLAGE_WORLD.h, VILLAGE_WORLD.viewW, VILLAGE_WORLD.viewH);
  assert.deepEqual(camMax, { camX: 760, camY: 560 });

  assert.equal(applyShopDiscount(50, false), 50);
  assert.equal(applyShopDiscount(50, true), 40);

  const cooked = cookVillageDish({ ...DEFAULT_GAME_PROFILE, energy: 60, totalFish: 2 }, 'ikan_bakar');
  assert.equal(cooked.ok, true);
  assert.equal(cooked.hasStockBonus, true);
  assert.equal(cooked.coins, 41); // 30 * 1.35 rounded
  assert.equal(cooked.profile.energy, 85);
  assert.equal(cooked.profile.dishesCooked, 1);

  const dug = resolveTreasureDig({ ...DEFAULT_GAME_PROFILE, coins: 10 }, () => 0.95);
  assert.equal(dug.ok, true);
  assert.equal(dug.find.id, 'brass_lamp');
  assert.equal(dug.profile.relicsCount, 1);
  assert.equal(dug.profile.coins, 55);

  const scholar = resolveLibraryChallenge(DEFAULT_GAME_PROFILE, 3);
  assert.equal(scholar.ok, true);
  assert.equal(scholar.coins, 23);
  assert.equal(scholar.profile.scholarStars, 1);
});

test('mufrodat filtering, latin search, and mastery statistics work cleanly', () => {
  const all = filterMufrodatItems(DEFAULT_CONFIG.mufrodat, { cls: 'all' });
  assert.equal(all.length, DEFAULT_CONFIG.mufrodat.length);

  const latinHits = filterMufrodatItems(DEFAULT_CONFIG.mufrodat, { cls: 'all', query: 'Madrasatun' });
  assert.equal(latinHits.length, 1);
  assert.equal(latinHits[0].text, 'Sekolah');

  const masteredKeys = [getMufrodatKey(DEFAULT_CONFIG.mufrodat[0]), getMufrodatKey(DEFAULT_CONFIG.mufrodat[1])];
  const unmastered = filterMufrodatItems(DEFAULT_CONFIG.mufrodat, {
    cls: 'all',
    onlyUnmastered: true,
    masteredKeys
  });
  assert.equal(unmastered.length, DEFAULT_CONFIG.mufrodat.length - 2);

  const stats = getMufrodatMasteryStats(DEFAULT_CONFIG.mufrodat, masteredKeys);
  assert.equal(stats.total, DEFAULT_CONFIG.mufrodat.length);
  assert.equal(stats.mastered, 2);
  assert.equal(stats.pct, Math.round((2 / DEFAULT_CONFIG.mufrodat.length) * 100));
});

test('bioskop normalization & filtering, group copy formatting, banner reorder, and random poster mufrodat work', () => {
  const norm = normalizeVideoItem({ title: 'Video Baru', url: 'https://youtu.be/5D344BInMmg' });
  assert.equal(norm.category, 'Materi Kelas');
  assert.equal(norm.cls, 'all');
  assert.ok(norm.desc.length > 10);

  const laguOnly = filterVideos(DEFAULT_CONFIG.videos, { category: 'Lagu Arab' });
  assert.equal(laguOnly.length, 1);
  assert.equal(laguOnly[0].title, 'Lagu Bahasa Arab Anak');

  const formatted = formatGroupsForCopy([['Ali', 'Bilal'], ['Aisyah', 'Fatimah']]);
  assert.equal(formatted, 'Kelompok 1: Ali, Bilal\nKelompok 2: Aisyah, Fatimah');

  assert.deepEqual(reorderArrayItem(['A', 'B', 'C'], 1, -1), ['B', 'A', 'C']);
  assert.deepEqual(reorderArrayItem(['A', 'B', 'C'], 0, -1), ['A', 'B', 'C']);
  assert.deepEqual(reorderArrayItem(['A', 'B', 'C'], 1, 1), ['A', 'C', 'B']);

  const summary = pickRandomMufrodatSummary(DEFAULT_CONFIG.mufrodat, 3, () => 0.25);
  assert.equal(summary.count, 3);
  assert.ok(summary.arabLine.includes('·'));
  assert.ok(summary.subtitleLine.includes('('));
});

test('classroom progress, hiwar parser, quiz pool, and student evaluation work accurately', () => {
  assert.equal(DEFAULT_CONFIG.bab['7'].length, 1);
  assert.equal(DEFAULT_CONFIG.bab['8'].length, 1);
  assert.equal(DEFAULT_CONFIG.bab['9'].length, 1);
  assert.ok(DEFAULT_CONFIG.bab['7'][0].kaidah?.title);
  assert.ok(Array.isArray(DEFAULT_CONFIG.bab['7'][0].hiwar) && DEFAULT_CONFIG.bab['7'][0].hiwar.length >= 2);

  const key = getMeetingKey('7', '1', '1');
  assert.equal(key, '7|1|1');
  const prog = getClassProgressStats(DEFAULT_CONFIG.bab['7'], '7', [key]);
  assert.equal(prog.totalMeetings, 1);
  assert.equal(prog.completedMeetings, 1);
  assert.equal(prog.pct, 100);

  const parsed = parseHiwarLines('Zaid | السَّلَامُ عَلَيْكُمْ | Salam\nUmar | وَعَلَيْكُمُ السَّلَامُ | Waalaikumussalam');
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].speaker, 'Zaid');
  assert.equal(parsed[0].indo, 'Salam');
  assert.ok(formatHiwarLines(parsed).includes('Zaid | السَّلَامُ عَلَيْكُمْ | Salam'));

  const mufExact = getClassroomMufrodat(DEFAULT_CONFIG.mufrodat, '7', '1');
  assert.equal(mufExact.isFallbackClassPool, false);
  assert.ok(mufExact.items.length >= 3);

  const mufFallback = getClassroomMufrodat(DEFAULT_CONFIG.mufrodat, '8', '99');
  assert.equal(mufFallback.isFallbackClassPool, true);
  assert.ok(mufFallback.items.length >= 1);

  const quiz = getClassroomQuizPool(DEFAULT_CONFIG, '7', '1', 5, () => 0.25);
  assert.equal(quiz.length, 5);
  assert.ok(quiz.every(q => q.options.length === 4 && q.options.filter(o => o.isCorrect).length === 1));

  const emptyEval = evaluateStudentPerformance({ nisn: '1', name: 'Ali', cls: '7', nilai: [] });
  assert.equal(emptyEval.statusCode, 'empty');

  const passedEval = evaluateStudentPerformance({ nisn: '1', name: 'Ali', cls: '7', nilai: [{ val: 80 }, { val: 86 }] }, 75);
  assert.equal(passedEval.passed, true);
  assert.equal(passedEval.highest, 86);
  assert.equal(passedEval.statusLabel, 'Tuntas KKM');

  const remedialEval = evaluateStudentPerformance({ nisn: '2', name: 'Bilal', cls: '7', nilai: [{ val: 68 }] }, 75);
  assert.equal(remedialEval.passed, false);
  assert.equal(remedialEval.statusLabel, 'Perlu Pengayaan');
});

test('admin overview, bulk grading, CSV export, quiz filter, and backup validation work accurately', () => {
  const students = {
    '101': { nisn: '101', name: 'Ahmad', cls: '7', nilai: [{ ket: 'Kuis 1', val: 85, tgl: '2026-12-01' }] },
    '102': { nisn: '102', name: 'Zaid', cls: '7', nilai: [] },
    '201': { nisn: '201', name: 'Bilal', cls: '8', nilai: [{ ket: 'UTS', val: 70, tgl: '2026-12-02' }] }
  };

  const stats = computeAdminOverviewStats(DEFAULT_CONFIG, students);
  assert.equal(stats.totalStudents, 3);
  assert.equal(stats.studentsByClass['7'], 2);
  assert.equal(stats.studentsByClass['8'], 1);
  assert.equal(stats.totalBabs, 3);
  assert.equal(stats.totalScoresLogged, 2);

  const bulkFail = applyBulkGrades(students, [{ nisn: '101', name: 'Ahmad', rawVal: '120' }], { ket: 'UH', tgl: '2026-12-03' });
  assert.equal(bulkFail.ok, false);

  const bulkOk = applyBulkGrades(
    students,
    [
      { nisn: '101', name: 'Ahmad', rawVal: '92' },
      { nisn: '102', name: 'Zaid', rawVal: '' }
    ],
    { ket: 'UH Bab 1', tgl: '2026-12-03' }
  );
  assert.equal(bulkOk.ok, true);
  assert.equal(bulkOk.count, 1);
  assert.equal(bulkOk.updatedStudents[0].nilai.length, 2);

  const csv = buildClassGradesCsv(students, '7', 75);
  assert.ok(csv.includes('NISN,Nama Siswa,Kelas'));
  assert.ok(csv.includes('101,Ahmad,Kelas 7'));
  assert.ok(csv.includes('Tuntas KKM'));

  const filteredQuiz = filterQuizItems(DEFAULT_CONFIG.quizBank, { cls: '7', bab: '2' });
  assert.equal(filteredQuiz.length, 1);
  assert.equal(filteredQuiz[0].item.id, 'qb-7-4');

  assert.equal(validateBackupPayload(null).ok, false);
  const validBackup = validateBackupPayload({
    config: { title: 'Backup Akademi' },
    students: { '999': { nisn: '999', name: 'Fulan', cls: '9', nilai: [{ ket: 'Tugas', val: 90, tgl: '2026-12-01' }] } }
  });
  assert.equal(validBackup.ok, true);
  assert.equal(validBackup.config?.title, 'Backup Akademi');
  assert.equal(validBackup.studentCount, 1);
});

test('Stage 1 mascot daily word, streak progression, mission bonus claim, certificate data, and clean white-label starter work', () => {
  const w1 = pickWordOfTheDay(DEFAULT_CONFIG.mufrodat, '2026-12-15');
  const w2 = pickWordOfTheDay(DEFAULT_CONFIG.mufrodat, '2026-12-15');
  assert.equal(w1.arab, w2.arab);
  assert.ok(w1.text);

  const sDay1 = updateDailyStreak({ count: 0, lastDate: '', claimedDate: '' }, '2026-12-14');
  assert.equal(sDay1.count, 1);
  const sDay2 = updateDailyStreak(sDay1, '2026-12-15');
  assert.equal(sDay2.count, 2);
  const sReset = updateDailyStreak(sDay2, '2026-12-18');
  assert.equal(sReset.count, 1);

  const claim1 = claimDailyMissionBonus(sDay2, { coins: 20, xp: 0 }, '2026-12-15');
  assert.equal(claim1.ok, true);
  assert.equal(claim1.rewardCoins, 15);
  assert.equal(claim1.profile.coins, 35);
  assert.equal(claim1.streak.claimedDate, '2026-12-15');

  const claim2 = claimDailyMissionBonus(claim1.streak, claim1.profile, '2026-12-15');
  assert.equal(claim2.ok, false);
  assert.equal(claim2.alreadyClaimed, true);
  assert.equal(claim2.profile.coins, 35);

  const cert = buildCertificateData({
    studentName: 'Aisyah Humaira',
    nisn: '12345',
    cls: '8',
    babTitle: 'Kegiatan Sehari-hari',
    schoolTitle: 'MTs Al-Hikmah',
    teacherName: 'Ust. Ahmad',
    avgScore: 92.5,
    dateStr: '2026-12-15'
  });
  assert.equal(cert.studentName, 'Aisyah Humaira');
  assert.equal(cert.schoolTitle, 'MTs Al-Hikmah');
  assert.ok(cert.scoreText.includes('92.5'));

  const starter = createCleanStarterConfig({
    title: 'MTs Darussalam',
    pengampu: 'Ust. Ridwan',
    defaultTheme: 'emerald',
    schoolLogo: 'https://example.com/logo.png',
    vendorNote: 'Lisensi Resmi Sekolah'
  });
  assert.equal(starter.title, 'MTs Darussalam');
  assert.equal(starter.defaultTheme, 'emerald');
  assert.equal(starter.schoolLogo, 'https://example.com/logo.png');
  assert.equal(starter.mufrodat.length, 0);
  assert.equal(starter.quizBank.length, 0);
  assert.equal(starter.videos.length, 0);
  assert.equal(starter.bab['7'].length, 1);
});

test('Stage 2 & 3 badges, flashQuizDone tracking, white-label readiness, and starter package builder work accurately', async () => {
  const {
    computeEarnedBadges,
    computeWhiteLabelReadiness,
    buildWhiteLabelStarterPackage,
    updateGameProfile,
    DEFAULT_GAME_PROFILE
  } = await import('./logic.js');

  const afterQuiz = updateGameProfile(DEFAULT_GAME_PROFILE, {
    earnedCoins: 10,
    earnedXp: 15,
    flashQuizCompleted: true
  });
  assert.equal(afterQuiz.flashQuizDone, 1);
  assert.equal(afterQuiz.coins, 30);

  const badgeCheck = computeEarnedBadges({
    meetingsCount: 1,
    masteredCount: 5,
    flashQuizDone: 1,
    streakCount: 3,
    gamesPlayed: 1,
    coins: 55
  });
  assert.equal(badgeCheck.totalCount, 6);
  assert.equal(badgeCheck.unlockedCount, 6);

  const partialBadges = computeEarnedBadges({
    meetingsCount: 0,
    masteredCount: 2,
    flashQuizDone: 1,
    streakCount: 1,
    gamesPlayed: 0,
    coins: 20
  });
  assert.equal(partialBadges.unlockedCount, 1);
  assert.equal(partialBadges.unlocked[0].id, 'flash_master');

  const wl = computeWhiteLabelReadiness({
    title: 'SMP Islam Harapan',
    pengampu: 'Ust. Farhan',
    schoolLogo: 'https://example.com/logo.png',
    schoolContact: '0812-3456-7890',
    vendorNote: 'Lisensi Resmi 2026'
  });
  assert.equal(wl.readyCount, 5);
  assert.equal(wl.isReady, true);

  const pkg = buildWhiteLabelStarterPackage({
    title: 'SMP Islam Harapan',
    pengampu: 'Ust. Farhan',
    schoolAddress: 'Jl. Ilmu No. 12',
    schoolContact: '0812-3456-7890'
  });
  assert.equal(pkg.app, 'baitul-arabiyyah-whitelabel');
  assert.deepEqual(pkg.students, {});
  assert.equal(pkg.config.schoolAddress, 'Jl. Ilmu No. 12');
  assert.equal(pkg.config.schoolContact, '0812-3456-7890');
  assert.equal(pkg.config.mufrodat.length, 0);
});

test('3-tier Google Auth role resolution, permissions, and Gmail grant validation work accurately', async () => {
  const {
    OWNER_BOOTSTRAP_EMAIL,
    emailToGrantId,
    resolveUserAccessRole,
    getRolePermissions,
    validateAccessGrantInput,
    prepareSiteConfigPayload
  } = await import('./logic.js');

  assert.equal(emailToGrantId('Guru.Baru@Gmail.COM '), 'guru_baru_gmail_com');

  // Guest / unverified cannot enter
  assert.equal(resolveUserAccessRole({ email: OWNER_BOOTSTRAP_EMAIL, emailVerified: false }), 'guest');
  assert.equal(resolveUserAccessRole({ email: '', emailVerified: true }), 'guest');

  // Tier 1: Bootstrap Owner
  const ownerRole = resolveUserAccessRole({ email: 'YusufArdiansyach310822@gmail.com', emailVerified: true });
  assert.equal(ownerRole, 'owner');
  const ownerPerms = getRolePermissions(ownerRole);
  assert.equal(ownerPerms.canOpenAdmin, true);
  assert.equal(ownerPerms.canManageAccessGrants, true);
  assert.equal(ownerPerms.canManageBackupsAndPackages, true);

  // Tier 2: Active Licensed client
  const licRole = resolveUserAccessRole({
    email: 'kepsek@gmail.com',
    emailVerified: true,
    grantDoc: { status: 'active', role: 'licensed' }
  });
  assert.equal(licRole, 'licensed');
  const licPerms = getRolePermissions(licRole);
  assert.equal(licPerms.canOpenAdmin, true);
  assert.equal(licPerms.canEditLmsContent, true);
  assert.equal(licPerms.canManageStudents, true);
  assert.equal(licPerms.canManageAccessGrants, false);
  assert.equal(licPerms.canManageBackupsAndPackages, false);
  assert.equal(licPerms.canResetConfig, false);

  // Suspended licensed falls back to Free Explorer
  assert.equal(
    resolveUserAccessRole({
      email: 'kepsek@gmail.com',
      emailVerified: true,
      grantDoc: { status: 'suspended', role: 'licensed' }
    }),
    'free'
  );

  // Tier 3: Free Explorer
  const freePerms = getRolePermissions(resolveUserAccessRole({ email: 'tamu@gmail.com', emailVerified: true }));
  assert.equal(freePerms.isFree, true);
  assert.equal(freePerms.canOpenAdmin, false);
  assert.equal(freePerms.canEditLmsContent, false);
  assert.equal(freePerms.canManageStudents, false);

  // Grant validation
  assert.equal(validateAccessGrantInput({ email: 'bukan-email' }).ok, false);
  assert.equal(validateAccessGrantInput({ email: OWNER_BOOTSTRAP_EMAIL }).ok, false);
  const validGrant = validateAccessGrantInput({
    email: 'Ustadz@Gmail.com',
    displayName: 'Ustadz Farhan',
    role: 'licensed',
    status: 'active',
    note: 'Sekolah Binaan'
  });
  assert.equal(validGrant.ok, true);
  assert.equal(validGrant.grantId, 'ustadz_gmail_com');
  assert.equal(validGrant.data?.email, 'ustadz@gmail.com');

  const cfgPayload = prepareSiteConfigPayload({ title: 'A'.repeat(250) }, 'uid-123');
  assert.equal(cfgPayload.title.length, 160);
  assert.equal(cfgPayload.updatedBy, 'uid-123');
});

test('formatGoogleAuthError surfaces specific actionable messages and iframe tab-open hint', async () => {
  const { formatGoogleAuthError } = await import('./logic.js');

  const unauth = formatGoogleAuthError({ code: 'auth/unauthorized-domain' }, 'localhost', false);
  assert.equal(unauth.code, 'auth/unauthorized-domain');
  assert.match(unauth.message, /localhost/);
  assert.match(unauth.message, /Authorized Domains/i);
  assert.equal(unauth.showOpenNewTab, false);

  const iframeBlocked = formatGoogleAuthError({ code: 'auth/internal-error' }, 'ais-dev.run.app', true);
  assert.equal(iframeBlocked.showOpenNewTab, true);
  assert.match(iframeBlocked.message, /Tab Browser Penuh/);

  const unknown = formatGoogleAuthError({ code: 'auth/custom-test' }, 'ais-dev.run.app', false);
  assert.match(unknown.message, /\[auth\/custom-test\]/);
});

test('parallel classes (rombel) normalization, filtering, bulk import, evaluation, and config payload work accurately', async () => {
  const {
    normalizeRombel,
    getRombelListForClass,
    parseClassFilterValue,
    matchesClassFilter,
    formatStudentClassLabel,
    parseBulkStudentsText,
    computeClassEval,
    computeAdminOverviewStats,
    buildClassGradesCsv,
    validateBackupPayload,
    prepareSiteConfigPayload
  } = await import('./logic.js');

  assert.equal(normalizeRombel('7a', '7'), 'A');
  assert.equal(normalizeRombel('Kelas 8B', '8'), 'B');
  assert.equal(normalizeRombel('tahfidz-1', '9'), 'TAHFIDZ-1');

  const rombels = getRombelListForClass({ rombelOptions: { '7': ['7A', 'B', 'A', 'C'] } }, '7');
  assert.deepEqual(rombels, ['A', 'B', 'C']);

  assert.deepEqual(parseClassFilterValue('7|B'), { cls: '7', rombel: 'B' });
  assert.deepEqual(parseClassFilterValue('8C'), { cls: '8', rombel: 'C' });
  assert.deepEqual(parseClassFilterValue('all'), { cls: 'all', rombel: '' });

  const stuA = { nisn: '101', name: 'Zaid', cls: '7', rombel: 'A', nilai: [{ ket: 'UH', val: 90, tgl: '2026-12-01' }] };
  const stuB = { nisn: '102', name: 'Umar', cls: '7', rombel: 'B', nilai: [{ ket: 'UH', val: 70, tgl: '2026-12-01' }] };
  assert.equal(matchesClassFilter(stuA, '7|A'), true);
  assert.equal(matchesClassFilter(stuA, '7|B'), false);
  assert.equal(matchesClassFilter(stuB, '7'), true);
  assert.equal(formatStudentClassLabel('7', 'A'), 'Kelas 7A');
  assert.equal(formatStudentClassLabel('7', ''), 'Kelas 7');

  const bulk = parseBulkStudentsText('1001, Aisyah\n1002, Bilal, 7B\n1003; Umar; C', '7', 'A');
  assert.equal(bulk.length, 3);
  assert.equal(bulk[0].rombel, 'A');
  assert.equal(bulk[1].rombel, 'B');
  assert.equal(bulk[2].rombel, 'C');

  const map = { '101': stuA, '102': stuB };
  const eval7B = computeClassEval(map, '7|B', '', 75);
  assert.equal(eval7B.rows.length, 1);
  assert.equal(eval7B.rows[0].name, 'Umar');
  assert.equal(eval7B.belowCount, 1);

  const overview = computeAdminOverviewStats(DEFAULT_CONFIG, map);
  assert.equal(overview.studentsByClass['7'], 2);
  assert.equal(overview.studentsByRombel['7A'], 1);
  assert.equal(overview.studentsByRombel['7B'], 1);

  const csv7A = buildClassGradesCsv(map, '7|A', 75);
  assert.ok(csv7A.includes('101,Zaid,Kelas 7A'));
  assert.ok(!csv7A.includes('Umar'));

  const backup = validateBackupPayload({
    students: { '101': { nisn: '101', name: 'Zaid', cls: '7', rombel: '7A', nilai: [] } }
  });
  assert.equal(backup.ok, true);
  assert.equal(backup.students['101'].rombel, 'A');

  const payload = prepareSiteConfigPayload({ rombelOptions: { '7': ['A', 'B', 'C'] } }, 'uid-1');
  assert.deepEqual(payload.rombelOptions['7'], ['A', 'B', 'C']);
});



