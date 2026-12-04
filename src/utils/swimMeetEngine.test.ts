import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTimeInput,
  timeStringToMilliseconds,
  millisecondsToTimeString,
  calculateGitRanks,
  generateCompetitionGits,
} from './swimMeetEngine.ts';
import { generateDemoSwimmers } from '../data/demoData.ts';
import { GitLaneAssignment } from '../types/swimControl.ts';

test('formatTimeInput formats numeric inputs correctly with 00:00.00 mask', () => {
  assert.equal(formatTimeInput(''), '00:00.00');
  assert.equal(formatTimeInput('0'), '00:00.00');
  assert.equal(formatTimeInput('1'), '00:00.01');
  assert.equal(formatTimeInput('25'), '00:00.25');
  assert.equal(formatTimeInput('3620'), '00:36.20');
  assert.equal(formatTimeInput('11001'), '01:10.01');
  assert.equal(formatTimeInput('011001'), '01:10.01');
  assert.equal(formatTimeInput('abc11001xyz'), '01:10.01');
});

test('timeStringToMilliseconds and millisecondsToTimeString perform symmetric conversion', () => {
  const time = '01:10.01';
  const ms = timeStringToMilliseconds(time);
  assert.equal(ms, 70010);
  assert.equal(millisecondsToTimeString(ms), time);

  assert.equal(timeStringToMilliseconds('00:36.20'), 36200);
  assert.equal(millisecondsToTimeString(36200), '00:36.20');
});

test('calculateGitRanks assigns 1st place to lowest time and excludes NS', () => {
  const lanes: GitLaneAssignment[] = [
    {
      lane: 1,
      swimmerId: 's1',
      swimmerName: 'Laura Martínez',
      swimmerType: 'competidor',
      age: 17,
      gender: 'mujer',
      entryTime: '00:33.10',
      attendance: 'ns',
      officialTime: '',
      isNS: true,
      rank: null,
    },
    {
      lane: 2,
      swimmerId: 's2',
      swimmerName: 'Daniela Ruiz',
      swimmerType: 'competidor',
      age: 16,
      gender: 'mujer',
      entryTime: '00:32.00',
      attendance: 'presente',
      officialTime: '00:33.10',
      isNS: false,
      rank: null,
    },
    {
      lane: 3,
      swimmerId: 's3',
      swimmerName: 'María Pérez',
      swimmerType: 'competidor',
      age: 18,
      gender: 'mujer',
      entryTime: '00:30.40',
      attendance: 'presente',
      officialTime: '00:31.90',
      isNS: false,
      rank: null,
    },
    {
      lane: 4,
      swimmerId: 's4',
      swimmerName: 'Ana López',
      swimmerType: 'competidor',
      age: 16,
      gender: 'mujer',
      entryTime: '00:29.10',
      attendance: 'presente',
      officialTime: '00:31.25',
      isNS: false,
      rank: null,
    },
    {
      lane: 5,
      swimmerId: 's5',
      swimmerName: 'Sofía García',
      swimmerType: 'competidor',
      age: 15,
      gender: 'mujer',
      entryTime: '00:31.15',
      attendance: 'presente',
      officialTime: '00:32.40',
      isNS: false,
      rank: null,
    },
  ];

  const ranked = calculateGitRanks(lanes);
  const findSwimmer = (id: string) => ranked.find((r) => r.swimmerId === id);

  assert.equal(findSwimmer('s4')?.rank, 1, 'Ana López with 00:31.25 must be 1st');
  assert.equal(findSwimmer('s3')?.rank, 2, 'María Pérez with 00:31.90 must be 2nd');
  assert.equal(findSwimmer('s5')?.rank, 3, 'Sofía García with 00:32.40 must be 3rd');
  assert.equal(findSwimmer('s2')?.rank, 4, 'Daniela Ruiz with 00:33.10 must be 4th');
  assert.equal(findSwimmer('s1')?.rank, null, 'Laura Martínez (NS) must not receive a rank');
});

test('generateDemoSwimmers creates exactly 76 participants: 51 competitors and 25 professors', () => {
  const swimmers = generateDemoSwimmers();
  assert.equal(swimmers.length, 76, 'Total participants must be exactly 76');

  const professors = swimmers.filter((s) => s.type === 'profesor');
  const competitors = swimmers.filter((s) => s.type === 'competidor');

  assert.equal(professors.length, 25, 'Professors must be exactly 25');
  assert.equal(competitors.length, 51, 'Competitors must be exactly 51');

  // Verify all have age, styles, and entry times
  for (const s of swimmers) {
    assert.ok(s.age > 0, `Swimmer ${s.firstName} has valid age`);
    assert.ok(s.styles.length > 0, `Swimmer ${s.firstName} has at least one style`);
    for (const st of s.styles) {
      assert.match(st.entryTime, /^\d{2}:\d{2}\.\d{2}$/, `Entry time format is valid`);
    }
  }
});

test('generateCompetitionGits respects max 6 lanes per GIT and interleaved sequence on Day 1', () => {
  const swimmers = generateDemoSwimmers();
  const { gits } = generateCompetitionGits(swimmers, true);

  assert.ok(gits.length > 0, 'Gits generated');

  // Verify no GIT has more than 6 swimmers
  for (const g of gits) {
    assert.ok(g.lanes.length <= 6, `GIT ${g.gitName} must have at most 6 lanes assigned`);
    assert.ok(g.lanes.length >= 3, `GIT ${g.gitName} should not have only 1 or 2 swimmers`);
  }

  // Day 1 interleaving: All Perrito GITs, then All Crol GITs, then Patada Crol, then Dorso
  const day1Gits = gits.filter((g) => g.day === 1);
  assert.ok(day1Gits[0].isSpecial, 'First Day 1 GIT must be special');
  assert.ok(day1Gits[0].styleName.includes('Perrito'), 'First special must be Perrito');

  // Verify that Crol follows Perrito
  const firstCrolIndex = day1Gits.findIndex((g) => g.styleName.includes('Crol'));
  const lastPerritoIndex = day1Gits.reduce((acc, g, idx) => g.styleName.includes('Perrito') ? idx : acc, -1);
  assert.equal(firstCrolIndex, lastPerritoIndex + 1, 'Crol begins immediately after all Perrito special GITs');

  // Check that Patada Crol occurs after Crol and before Dorso
  const firstPatadaIndex = day1Gits.findIndex((g) => g.styleName.includes('Patada Crol'));
  const lastCrolIndex = day1Gits.reduce((acc, g, idx) => g.styleName.includes('Crol') && !g.isSpecial ? idx : acc, -1);
  const firstDorsoIndex = day1Gits.findIndex((g) => g.styleName.includes('Dorso'));

  assert.equal(firstPatadaIndex, lastCrolIndex + 1, 'Patada Crol begins immediately after Crol');
  assert.ok(firstPatadaIndex < firstDorsoIndex, 'Special Patada Crol is before Dorso');
});
