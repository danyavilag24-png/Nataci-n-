import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCompleteTwoDayCompetitionData } from './fullCompetitionSeed';

test('buildCompleteTwoDayCompetitionData populates both Day 1 and Day 2 with official times, podiums, and all modules', () => {
  const data = buildCompleteTwoDayCompetitionData(true);

  assert.equal(data.swimmers.length, 76);
  const professors = data.swimmers.filter((s) => s.type === 'profesor');
  const competitors = data.swimmers.filter((s) => s.type === 'competidor');
  assert.equal(professors.length, 25);
  assert.equal(competitors.length, 51);

  const day1Gits = data.gits.filter((g) => g.day === 1);
  const day2Gits = data.gits.filter((g) => g.day === 2);
  assert.ok(day1Gits.length > 0, 'Day 1 must contain scheduled GITs');
  assert.ok(day2Gits.length > 0, 'Day 2 must contain scheduled GITs');

  const day1Ranked = day1Gits.flatMap((g) => g.lanes).filter((l) => l.rank === 1);
  const day2Ranked = day2Gits.flatMap((g) => g.lanes).filter((l) => l.rank === 1);
  assert.ok(day1Ranked.length > 0, 'Day 1 must have calculated 1st-place official results');
  assert.ok(day2Ranked.length > 0, 'Day 2 must have calculated 1st-place official results');

  assert.equal(data.receptionRecords.length, 76);
  assert.ok(data.audienceTickets.length >= 2);
  assert.ok(data.inspection.items.length > 0);
  assert.ok(data.inventory.length > 0);
  assert.ok(data.equipment.length > 0);
  assert.ok(data.orders.length > 0);
  assert.ok(data.pastCompetitions.length > 0);
  assert.ok(data.discardedItems.length > 0);
  assert.ok(data.athleteHistory.length > 0);
});
