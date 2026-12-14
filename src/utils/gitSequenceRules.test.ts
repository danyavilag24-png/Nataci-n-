import test from 'node:test';
import assert from 'node:assert/strict';
import { GIT } from '../types/swimControl';
import {
  consolidateGitIntoTarget,
  getGitAccessState,
  getNextNonEmptyGitId,
  getOrderedGits,
  isGitComplete,
  moveSwimmerBetweenGits,
  resolveActiveGitId,
} from './gitSequenceRules';

function makeGit(id: string, gitNumber: number, day: 1 | 2, lanes: Array<{ lane: number; swimmerId: string; name: string; officialTime?: string; isNS?: boolean }>): GIT {
  return {
    id,
    eventId: `ev-${gitNumber}`,
    gitNumber,
    gitName: `GIT ${gitNumber}`,
    styleName: '50m Crol Libre',
    isSpecial: false,
    day,
    gender: 'mujer',
    ageRange: '13 a 18 años',
    lanes: lanes.map((l) => ({
      lane: l.lane,
      swimmerId: l.swimmerId,
      swimmerName: l.name,
      swimmerType: 'competidor',
      age: 15,
      gender: 'mujer',
      entryTime: '00:35.00',
      attendance: l.isNS ? 'ns' : 'presente',
      officialTime: l.officialTime || '',
      isNS: Boolean(l.isNS),
      rank: null,
    })),
  };
}

test('strict sequential rule starts at GIT 1 and locks future GITs until active GIT advances', () => {
  const gits = [
    makeGit('g10', 10, 1, [{ lane: 3, swimmerId: 's3', name: 'Ana' }]),
    makeGit('g1', 1, 1, [{ lane: 3, swimmerId: 's1', name: 'Sofía' }]),
    makeGit('g9', 9, 1, [{ lane: 3, swimmerId: 's2', name: 'María' }]),
  ];

  const ordered = getOrderedGits(gits);
  assert.deepEqual(ordered.map((g) => g.gitNumber), [1, 9, 10]);

  const activeId = resolveActiveGitId(ordered, null);
  assert.equal(activeId, 'g1');
  assert.equal(getGitAccessState(ordered, activeId, 'g1'), 'active');
  assert.equal(getGitAccessState(ordered, activeId, 'g9'), 'locked');
  assert.equal(getGitAccessState(ordered, activeId, 'g10'), 'locked');

  // Once active advances to g9, g1 is completed (unlocked for review) and g10 remains locked
  assert.equal(getGitAccessState(ordered, 'g9', 'g1'), 'completed');
  assert.equal(getGitAccessState(ordered, 'g9', 'g9'), 'active');
  assert.equal(getGitAccessState(ordered, 'g9', 'g10'), 'locked');
});

test('moving swimmer from GIT 10 into GIT 9 never overwrites existing lane and prepares lane for chronometer timing', () => {
  const gits = [
    makeGit('g9', 9, 1, [{ lane: 3, swimmerId: 's1', name: 'Sofía', officialTime: '00:34.20' }]),
    makeGit('g10', 10, 1, [{ lane: 3, swimmerId: 's2', name: 'Ana', officialTime: '00:35.10' }]),
    makeGit('g11', 11, 1, [{ lane: 3, swimmerId: 's3', name: 'Lucía' }]),
  ];

  // Move Ana from GIT 10 into GIT 9 (even if preferred lane 3 is occupied, picks next free lane 4!)
  const res = moveSwimmerBetweenGits(gits, 's2', 'g10', 'g9', 3);
  assert.equal(res.moved, true);
  assert.equal(res.movedLane, 4);
  assert.equal(res.sourceBecameEmpty, true);

  const updatedG9 = res.gits.find((g) => g.id === 'g9')!;
  const updatedG10 = res.gits.find((g) => g.id === 'g10');
  const updatedG11 = res.gits.find((g) => g.id === 'g11')!;
  assert.equal(updatedG9.lanes.length, 2);
  assert.equal(updatedG10, undefined, 'Emptied GIT 10 must be deleted cleanly');
  assert.equal(updatedG11.gitNumber, 2, 'Remaining GITs renumber sequentially');

  // Moved swimmer has empty officialTime so target GIT is now pending timing on Lane 4!
  const anaInG9 = updatedG9.lanes.find((l) => l.swimmerId === 's2')!;
  assert.equal(anaInG9.officialTime, '');
  assert.equal(isGitComplete(updatedG9), false);

  // Next GIT in sequential order goes directly from g9 -> g11
  assert.equal(getNextNonEmptyGitId(res.gits, 'g9'), 'g11');
});

test('consolidateGitIntoTarget moves all fitting swimmers from GIT 10 into GIT 9 and deletes emptied GIT', () => {
  const gits = [
    makeGit('g9', 9, 1, [{ lane: 3, swimmerId: 's1', name: 'Sofía' }]),
    makeGit('g10', 10, 1, [
      { lane: 3, swimmerId: 's2', name: 'Ana' },
      { lane: 4, swimmerId: 's3', name: 'Elena' },
    ]),
  ];

  const res = consolidateGitIntoTarget(gits, 'g10', 'g9');
  assert.equal(res.movedCount, 2);
  assert.equal(res.sourceBecameEmpty, true);
  assert.deepEqual(res.affectedLanes, [4, 2]);
  assert.equal(res.gits.length, 1);
  assert.equal(res.gits.find((g) => g.id === 'g9')!.lanes.length, 3);
  assert.equal(res.gits.find((g) => g.id === 'g10'), undefined);
});
