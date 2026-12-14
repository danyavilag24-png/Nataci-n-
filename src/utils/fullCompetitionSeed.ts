import {
  AudienceTicket,
  DiscardedItem,
  GIT,
  HistoricalSwimmerRecord,
  InventoryItem,
  MaintenanceEquipment,
  MaintenanceWorkOrder,
  PastCompetition,
  PoolInspectionReport,
  ReceptionRecord,
  Swimmer,
} from '../types/swimControl';
import {
  INITIAL_AUDIENCE_TICKETS,
  INITIAL_DISCARDED_ITEMS,
  INITIAL_INVENTORY,
  INITIAL_MAINTENANCE_EQUIPMENT,
  INITIAL_MAINTENANCE_ORDERS,
  INITIAL_PAST_COMPETITIONS,
  INITIAL_POOL_INSPECTION,
  generateDemoReceptionRecords,
  generateDemoSwimmers,
} from '../data/demoData';
import {
  calculateGitRanks,
  generateCompetitionGits,
  millisecondsToTimeString,
  timeStringToMilliseconds,
} from './swimMeetEngine';
import {
  INITIAL_ATHLETE_HISTORY,
  batchUpdateAthleteHistoryFromMeet,
} from './historicalTimesStore';

export interface CompleteTwoDaySeed {
  swimmers: Swimmer[];
  gits: GIT[];
  receptionRecords: ReceptionRecord[];
  audienceTickets: AudienceTicket[];
  inspection: PoolInspectionReport;
  inventory: InventoryItem[];
  equipment: MaintenanceEquipment[];
  orders: MaintenanceWorkOrder[];
  pastCompetitions: PastCompetition[];
  discardedItems: DiscardedItem[];
  athleteHistory: HistoricalSwimmerRecord[];
}

/**
 * Deterministic hash-like offset in centiseconds (-120cs to +160cs)
 * so every swimmer gets realistic official times across Day 1 and Day 2.
 */
function deterministicDeltaMs(gitNumber: number, lane: number, swimmerId: string): number {
  let acc = gitNumber * 37 + lane * 19;
  for (let i = 0; i < swimmerId.length; i++) {
    acc = (acc * 31 + swimmerId.charCodeAt(i)) % 997;
  }
  const offsetCentis = (acc % 281) - 120; // -1.20s to +1.60s
  return offsetCentis * 10;
}

/**
 * Populates a complete, cohesive 2-day swimming meet dataset across all modules:
 * 76 swimmers (51 competitors + 25 professors), Day 1 & Day 2 GITs with attendance,
 * official times, podium rankings, reception check-ins, multi-day audience tickets,
 * pool inspection, maintenance, inventory, and historical records.
 */
export function buildCompleteTwoDayCompetitionData(
  useSpecialGitInterleaved = true
): CompleteTwoDaySeed {
  const swimmers = generateDemoSwimmers();
  const { gits: rawGits } = generateCompetitionGits(swimmers, useSpecialGitInterleaved);

  const populatedGits: GIT[] = rawGits.map((git) => {
    const timedLanes = git.lanes.map((lane) => {
      // Deterministic realistic NS on ~4% of lanes (only when git has 4+ swimmers)
      const isDeterministicNS =
        git.lanes.length >= 4 && (git.gitNumber + lane.lane) % 23 === 0;

      if (isDeterministicNS) {
        return {
          ...lane,
          attendance: 'ns' as const,
          isNS: true,
          officialTime: '',
          rank: null,
          updatedAt: git.day === 1 ? '2026-11-14 10:15' : '2026-11-15 10:20',
        };
      }

      const baseMs = timeStringToMilliseconds(lane.entryTime);
      const safeBaseMs = baseMs === Infinity ? 38_000 + lane.lane * 750 : baseMs;
      const officialMs = Math.max(
        14_200,
        safeBaseMs + deterministicDeltaMs(git.gitNumber, lane.lane, lane.swimmerId)
      );

      return {
        ...lane,
        attendance: 'presente' as const,
        isNS: false,
        officialTime: millisecondsToTimeString(officialMs),
        updatedAt: git.day === 1 ? '2026-11-14 10:30' : '2026-11-15 10:45',
      };
    });

    return {
      ...git,
      lanes: calculateGitRanks(timedLanes),
    };
  });

  const receptionRecords = generateDemoReceptionRecords(swimmers);

  const extraDay2Tickets: AudienceTicket[] = [
    {
      id: 'tkt-demo-day2-01',
      folio: 'BOL-2026-011',
      buyerName: 'Familia Morales Herrera',
      ticketType: 'dia2',
      price: 120,
      quantity: 3,
      total: 360,
      paymentMethod: 'tarjeta',
      date: '2026-11-15',
      time: '08:15',
      wristbandColor: 'Verde Esmeralda (Día 2)',
      notes: 'Grada preferente Día 2 - Finales Pecho y Mariposa',
    },
    {
      id: 'tkt-demo-day2-02',
      folio: 'BOL-2026-012',
      buyerName: 'Club Acuático Delfines Norte',
      ticketType: 'pase_completo',
      price: 200,
      quantity: 4,
      total: 800,
      paymentMethod: 'transferencia',
      date: '2026-11-14',
      time: '08:40',
      wristbandColor: 'Dorado VIP (2 Días)',
      notes: 'Acceso completo sábado y domingo',
    },
  ];

  const audienceTickets = [...INITIAL_AUDIENCE_TICKETS, ...extraDay2Tickets];

  const athleteHistory = batchUpdateAthleteHistoryFromMeet(
    INITIAL_ATHLETE_HISTORY,
    'Copa SwimControl 2026 (2 Jornadas)',
    '2026-11-15',
    swimmers,
    populatedGits
  );

  return {
    swimmers,
    gits: populatedGits,
    receptionRecords,
    audienceTickets,
    inspection: INITIAL_POOL_INSPECTION,
    inventory: INITIAL_INVENTORY,
    equipment: INITIAL_MAINTENANCE_EQUIPMENT,
    orders: INITIAL_MAINTENANCE_ORDERS,
    pastCompetitions: INITIAL_PAST_COMPETITIONS,
    discardedItems: INITIAL_DISCARDED_ITEMS,
    athleteHistory,
  };
}
