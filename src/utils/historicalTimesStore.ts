import { HistoricalSwimmerRecord, PastCompetition, Swimmer, GIT } from '../types/swimControl';

export const STORAGE_KEY_ATHLETE_HISTORY = 'swimcontrol_athletes_history_v1';
export const STORAGE_KEY_PAST_COMPETITIONS = 'swimcontrol_past_competitions_v1';
export const STORAGE_KEY_DISCARDED_ITEMS = 'swimcontrol_discarded_inventory_v1';

// Seed directory of historical athletes with their known best times from previous checks
export const INITIAL_ATHLETE_HISTORY: HistoricalSwimmerRecord[] = [
  {
    id: 'hist-1',
    fullName: 'Rodrigo Vargas Mendoza',
    firstName: 'Rodrigo',
    lastName: 'Vargas Mendoza',
    age: 34,
    gender: 'hombre',
    type: 'profesor',
    lastMeetName: '1er Chequeo Técnico de Velocidad 2026',
    lastMeetDate: '2026-09-18',
    bestTimes: {
      crol: '00:27.45',
      dorso: '00:32.10',
      pecho: '00:35.80',
      mariposa: '00:29.40',
      patada_crol: '00:34.20'
    },
    history: [
      {
        meetId: 'past-meet-1',
        meetName: '1er Chequeo Técnico de Velocidad 2026',
        date: '2026-09-18',
        styleId: 'crol',
        styleName: '50m Crol Libre',
        officialTime: '00:27.45',
        rank: 1
      },
      {
        meetId: 'past-meet-1',
        meetName: '1er Chequeo Técnico de Velocidad 2026',
        date: '2026-09-18',
        styleId: 'dorso',
        styleName: '50m Dorso',
        officialTime: '00:32.10',
        rank: 1
      }
    ]
  },
  {
    id: 'hist-2',
    fullName: 'Mariana Castillo Rosas',
    firstName: 'Mariana',
    lastName: 'Castillo Rosas',
    age: 29,
    gender: 'mujer',
    type: 'profesor',
    lastMeetName: '1er Chequeo Técnico de Velocidad 2026',
    lastMeetDate: '2026-09-18',
    bestTimes: {
      crol: '00:29.80',
      dorso: '00:34.50',
      pecho: '00:38.20',
      mariposa: '00:31.90'
    },
    history: [
      {
        meetId: 'past-meet-1',
        meetName: '1er Chequeo Técnico de Velocidad 2026',
        date: '2026-09-18',
        styleId: 'crol',
        styleName: '50m Crol Libre',
        officialTime: '00:29.80',
        rank: 1
      }
    ]
  },
  {
    id: 'hist-3',
    fullName: 'Emiliano Zapata Morales',
    firstName: 'Emiliano',
    lastName: 'Zapata Morales',
    age: 19,
    gender: 'hombre',
    type: 'competidor',
    lastMeetName: 'Torneo Relámpago de Verano 2026',
    lastMeetDate: '2026-07-20',
    bestTimes: {
      crol: '00:28.10',
      dorso: '00:33.20',
      pecho: '00:37.40',
      perrito: '00:41.10'
    },
    history: [
      {
        meetId: 'past-meet-2',
        meetName: 'Torneo Relámpago de Verano 2026',
        date: '2026-07-20',
        styleId: 'crol',
        styleName: '50m Crol Libre',
        officialTime: '00:28.10',
        rank: 2
      }
    ]
  },
  {
    id: 'hist-4',
    fullName: 'Valentina Morales Fuentes',
    firstName: 'Valentina',
    lastName: 'Morales Fuentes',
    age: 17,
    gender: 'mujer',
    type: 'competidor',
    lastMeetName: 'Torneo Relámpago de Verano 2026',
    lastMeetDate: '2026-07-20',
    bestTimes: {
      crol: '00:30.15',
      dorso: '00:34.90',
      patada_crol: '00:37.50'
    },
    history: [
      {
        meetId: 'past-meet-2',
        meetName: 'Torneo Relámpago de Verano 2026',
        date: '2026-07-20',
        styleId: 'crol',
        styleName: '50m Crol Libre',
        officialTime: '00:30.15',
        rank: 1
      }
    ]
  },
  {
    id: 'hist-5',
    fullName: 'Mateo Hernández Ruiz',
    firstName: 'Mateo',
    lastName: 'Hernández Ruiz',
    age: 14,
    gender: 'hombre',
    type: 'competidor',
    lastMeetName: '1er Chequeo Técnico de Velocidad 2026',
    lastMeetDate: '2026-09-18',
    bestTimes: {
      crol: '00:31.40',
      dorso: '00:36.80',
      perrito: '00:43.50',
      patada_crol: '00:39.10'
    },
    history: [
      {
        meetId: 'past-meet-1',
        meetName: '1er Chequeo Técnico de Velocidad 2026',
        date: '2026-09-18',
        styleId: 'crol',
        styleName: '50m Crol Libre',
        officialTime: '00:31.40',
        rank: 3
      }
    ]
  }
];

// Look up historical athlete record by name or fuzzy name match
export function findMatchingHistoricalAthlete(
  firstName: string,
  lastName: string,
  history: HistoricalSwimmerRecord[]
): HistoricalSwimmerRecord | null {
  const normFirst = firstName.trim().toLowerCase();
  const normLast = lastName.trim().toLowerCase();
  if (!normFirst) return null;

  const targetFull = `${normFirst} ${normLast}`.trim();

  // Exact match
  const exact = history.find(
    (h) => h.fullName.toLowerCase() === targetFull ||
           (h.firstName.toLowerCase() === normFirst && h.lastName.toLowerCase() === normLast)
  );
  if (exact) return exact;

  // Prefix match
  if (targetFull.length >= 4) {
    const fuzzy = history.find(
      (h) => h.fullName.toLowerCase().startsWith(targetFull) ||
             (h.firstName.toLowerCase().startsWith(normFirst) && normLast.length > 2 && h.lastName.toLowerCase().includes(normLast))
    );
    if (fuzzy) return fuzzy;
  }

  return null;
}

// Update or insert a swimmer's latest recorded times into the historical directory
export function updateAthleteHistoryWithTimes(
  currentHistory: HistoricalSwimmerRecord[],
  swimmer: Swimmer,
  meetName: string,
  meetDate: string,
  recordedTimes: { [styleId: string]: string }
): HistoricalSwimmerRecord[] {
  const normName = `${swimmer.firstName} ${swimmer.lastName}`.trim().toLowerCase();
  const existingIndex = currentHistory.findIndex(
    (h) => h.fullName.toLowerCase() === normName
  );

  const updatedBestTimes: { [styleId: string]: string } = existingIndex >= 0
    ? { ...currentHistory[existingIndex].bestTimes, ...recordedTimes }
    : { ...recordedTimes };

  const newHistoryEntries = Object.entries(recordedTimes).map(([styleId, time]) => ({
    meetId: `meet-${Date.now()}`,
    meetName,
    date: meetDate,
    styleId,
    styleName: styleId.toUpperCase(),
    officialTime: time
  }));

  if (existingIndex >= 0) {
    const updatedRecord: HistoricalSwimmerRecord = {
      ...currentHistory[existingIndex],
      age: swimmer.age,
      gender: swimmer.gender,
      type: swimmer.type,
      lastMeetName: meetName,
      lastMeetDate: meetDate,
      bestTimes: updatedBestTimes,
      history: [...(currentHistory[existingIndex].history || []), ...newHistoryEntries]
    };

    const copy = [...currentHistory];
    copy[existingIndex] = updatedRecord;
    return copy;
  } else {
    const newRecord: HistoricalSwimmerRecord = {
      id: `hist-${Date.now()}`,
      fullName: `${swimmer.firstName} ${swimmer.lastName}`.trim(),
      firstName: swimmer.firstName.trim(),
      lastName: swimmer.lastName.trim(),
      age: swimmer.age,
      gender: swimmer.gender,
      type: swimmer.type,
      lastMeetName: meetName,
      lastMeetDate: meetDate,
      bestTimes: updatedBestTimes,
      history: newHistoryEntries
    };
    return [newRecord, ...currentHistory];
  }
}

// Batch update athlete directory from an entire competition / checkup results
export function batchUpdateAthleteHistoryFromMeet(
  currentHistory: HistoricalSwimmerRecord[],
  meetName: string,
  meetDate: string,
  swimmers: Swimmer[],
  gits: GIT[]
): HistoricalSwimmerRecord[] {
  let updatedHistory = [...currentHistory];

  // Map each swimmer to all their recorded times in this meet
  swimmers.forEach((swimmer) => {
    const swimmerTimes: { [styleId: string]: string } = {};

    gits.forEach((git) => {
      const lane = git.lanes.find((l) => l.swimmerId === swimmer.id);
      if (lane && lane.officialTime && !lane.isNS) {
        const lower = git.styleName.toLowerCase();
        const styleKey = lower.includes('crol') ? 'crol'
          : lower.includes('dorso') ? 'dorso'
          : lower.includes('pecho') ? 'pecho'
          : lower.includes('mariposa') ? 'mariposa'
          : lower.includes('perrito') ? 'perrito'
          : lower.includes('patada') ? 'patada_crol'
          : lower.replace(/\s+/g, '_');

        swimmerTimes[styleKey] = lane.officialTime;
      }
    });

    // Also include any pre-existing entry times they had in the form if no official time was logged
    if (swimmer.styles && Array.isArray(swimmer.styles)) {
      swimmer.styles.forEach((ent) => {
        if (ent.entryTime && !swimmerTimes[ent.styleId]) {
          swimmerTimes[ent.styleId] = ent.entryTime;
        }
      });
    }

    if (Object.keys(swimmerTimes).length > 0) {
      updatedHistory = updateAthleteHistoryWithTimes(
        updatedHistory,
        swimmer,
        meetName,
        meetDate,
        swimmerTimes
      );
    }
  });

  return updatedHistory;
}

