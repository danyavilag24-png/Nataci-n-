import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTimeInput, generateCompetitionGits } from './swimMeetEngine';
import {
  INITIAL_ATHLETE_HISTORY,
  findMatchingHistoricalAthlete,
} from './historicalTimesStore';
import { Swimmer } from '../types/swimControl';

test('formatTimeInput normalizes numeric digits to MM:SS.cc mask', () => {
  assert.equal(formatTimeInput('2945'), '00:29.45');
  assert.equal(formatTimeInput('10530'), '01:05.30');
});

test('generateCompetitionGits creates interleaved 6-lane heats', () => {
  const sampleSwimmers: Swimmer[] = [
    {
      id: 's1',
      number: 1,
      firstName: 'Ana',
      lastName: 'Lopez',
      age: 12,
      gender: 'mujer',
      type: 'competidor',
      styles: [
        { styleId: 'perrito', styleName: 'Perrito', isSpecial: true, entryTime: '00:40.00' },
        { styleId: 'crol', styleName: 'Crol', isSpecial: false, entryTime: '00:34.20' },
      ],
    },
  ];
  const { gits } = generateCompetitionGits(sampleSwimmers, true);
  assert.ok(gits.length >= 2);
  assert.equal(gits[0].lanes.length, 1);
});

test('findMatchingHistoricalAthlete matches recurring athletes by name', () => {
  const match = findMatchingHistoricalAthlete('Rodrigo', 'Vargas', INITIAL_ATHLETE_HISTORY);
  assert.ok(match);
  assert.equal(match?.bestTimes.crol, '00:27.45');
});
