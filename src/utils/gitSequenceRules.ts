import { GIT, GitLaneAssignment } from '../types/swimControl';
import { calculateGitRanks } from './swimMeetEngine';

export type GitSequenceAccess = 'completed' | 'active' | 'locked' | 'empty';

export interface LiveLaneChangeNotice {
  id: string;
  timestamp: string;
  targetGitId: string;
  targetGitName: string;
  sourceGitName: string;
  affectedLanes: number[];
  message: string;
}

export interface MoveSwimmerResult {
  gits: GIT[];
  moved: boolean;
  movedLane: number | null;
  movedSwimmerName: string;
  sourceGitName: string;
  targetGitName: string;
  sourceBecameEmpty: boolean;
  reason?: string;
}

export interface ConsolidateGitResult {
  gits: GIT[];
  movedCount: number;
  affectedLanes: number[];
  sourceGitName: string;
  targetGitName: string;
  sourceBecameEmpty: boolean;
}

const FINA_LANE_ORDER = [3, 4, 2, 5, 1, 6];

/**
 * Always sorts GITs in strict chronological competition order: Day 1 -> Day 2, then gitNumber ascending.
 */
export function getOrderedGits(gits: GIT[]): GIT[] {
  return [...gits].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return a.gitNumber - b.gitNumber;
  });
}

/**
 * A lane is considered resolved when it has a valid non-zero official time OR is marked NS.
 */
export function isLaneResolved(lane: GitLaneAssignment): boolean {
  if (lane.isNS || lane.attendance === 'ns') return true;
  return Boolean(lane.officialTime && lane.officialTime !== '00:00.00');
}

/**
 * A GIT is complete when all of its assigned swimmers have a valid official time or NS (or it has 0 swimmers).
 */
export function isGitComplete(git: GIT): boolean {
  if (git.lanes.length === 0) return true;
  return git.lanes.every(isLaneResolved);
}

/**
 * Counts how many assigned swimmers in a GIT already have a saved time or NS.
 */
export function getGitCompletionStats(git: GIT): {
  total: number;
  resolved: number;
  pending: number;
  complete: boolean;
} {
  const total = git.lanes.length;
  const resolved = git.lanes.filter(isLaneResolved).length;
  const pending = total - resolved;
  return {
    total,
    resolved,
    pending,
    complete: total === 0 || pending === 0,
  };
}

/**
 * Resolves the active GIT ID safely, always preferring the first non-empty GIT (GIT 1) if missing/empty.
 */
export function resolveActiveGitId(gits: GIT[], currentActiveGitId: string | null | undefined): string {
  const ordered = getOrderedGits(gits);
  const nonEmpty = ordered.filter((g) => g.lanes.length > 0);
  if (nonEmpty.length === 0) return ordered[0]?.id || '';

  if (currentActiveGitId) {
    const match = nonEmpty.find((g) => g.id === currentActiveGitId);
    if (match) return match.id;

    // If currentActiveGitId became empty (e.g., all swimmers moved out), advance to the next non-empty GIT
    const currentIdx = ordered.findIndex((g) => g.id === currentActiveGitId);
    if (currentIdx >= 0) {
      for (let i = currentIdx + 1; i < ordered.length; i++) {
        if (ordered[i].lanes.length > 0) return ordered[i].id;
      }
      for (let i = currentIdx - 1; i >= 0; i--) {
        if (ordered[i].lanes.length > 0) return ordered[i].id;
      }
    }
  }

  return nonEmpty[0].id;
}

/**
 * Finds the next non-empty GIT strictly after currentGitId in sequential order.
 */
export function getNextNonEmptyGitId(gits: GIT[], currentGitId: string): string | null {
  const ordered = getOrderedGits(gits);
  const idx = ordered.findIndex((g) => g.id === currentGitId);
  if (idx < 0) return ordered.find((g) => g.lanes.length > 0)?.id || null;
  for (let i = idx + 1; i < ordered.length; i++) {
    if (ordered[i].lanes.length > 0) return ordered[i].id;
  }
  return null;
}

/**
 * Finds the previous non-empty GIT strictly before currentGitId in sequential order.
 */
export function getPreviousNonEmptyGitId(gits: GIT[], currentGitId: string): string | null {
  const ordered = getOrderedGits(gits);
  const idx = ordered.findIndex((g) => g.id === currentGitId);
  if (idx <= 0) return null;
  for (let i = idx - 1; i >= 0; i--) {
    if (ordered[i].lanes.length > 0) return ordered[i].id;
  }
  return null;
}

/**
 * Determines whether a GIT is 'completed', 'active', 'locked', or 'empty' under strict sequential order.
 * Only 'completed' and 'active' GITs may be opened/timed; future GITs stay 'locked'.
 */
export function getGitAccessState(
  gits: GIT[],
  activeGitId: string,
  candidateGitId: string
): GitSequenceAccess {
  const ordered = getOrderedGits(gits);
  const candidate = ordered.find((g) => g.id === candidateGitId);
  if (!candidate || candidate.lanes.length === 0) return 'empty';

  const safeActiveId = resolveActiveGitId(ordered, activeGitId);
  const activeIdx = ordered.findIndex((g) => g.id === safeActiveId);
  const candidateIdx = ordered.findIndex((g) => g.id === candidateGitId);

  if (candidateIdx === activeIdx) return 'active';
  if (candidateIdx < activeIdx) return 'completed';
  return 'locked';
}

/**
 * Removes any GIT that became empty after reassignment/consolidation and renumbers remaining GITs sequentially (GIT 1..N)
 * while preserving each GIT's stable `id` so activeGitId references stay intact.
 */
export function pruneEmptyAndRenumberGits(gits: GIT[]): GIT[] {
  const orderedNonEmpty = getOrderedGits(gits).filter((g) => g.lanes.length > 0);
  return orderedNonEmpty.map((git, idx) => ({
    ...git,
    gitNumber: idx + 1,
    gitName: `GIT ${idx + 1}`,
  }));
}

/**
 * Picks a free lane (1..6) on a GIT, honoring preferredLane if unoccupied or falling back to FINA central seeding.
 */
export function findFirstFreeLane(git: GIT, preferredLane?: number): number | null {
  const occupied = new Set(git.lanes.map((l) => l.lane));
  if (preferredLane && preferredLane >= 1 && preferredLane <= 6 && !occupied.has(preferredLane)) {
    return preferredLane;
  }
  for (const lane of FINA_LANE_ORDER) {
    if (!occupied.has(lane)) return lane;
  }
  return null;
}

/**
 * Safely moves a swimmer between GITs or swaps lanes within the same GIT without ever deleting another swimmer.
 * Moving to a different GIT clears officialTime/NS so the target chronometer is immediately ready to record a time.
 */
export function moveSwimmerBetweenGits(
  gits: GIT[],
  swimmerId: string,
  sourceGitId: string,
  targetGitId: string,
  preferredTargetLane?: number
): MoveSwimmerResult {
  const sourceGit = gits.find((g) => g.id === sourceGitId);
  const targetGit = gits.find((g) => g.id === targetGitId);

  if (!sourceGit || !targetGit) {
    return {
      gits,
      moved: false,
      movedLane: null,
      movedSwimmerName: '',
      sourceGitName: sourceGit?.gitName || '',
      targetGitName: targetGit?.gitName || '',
      sourceBecameEmpty: false,
      reason: 'GIT origen o destino no encontrado.',
    };
  }

  const swimmerToMove = sourceGit.lanes.find((l) => l.swimmerId === swimmerId);
  if (!swimmerToMove) {
    return {
      gits,
      moved: false,
      movedLane: null,
      movedSwimmerName: '',
      sourceGitName: sourceGit.gitName,
      targetGitName: targetGit.gitName,
      sourceBecameEmpty: false,
      reason: 'Nadador no encontrado en el GIT de origen.',
    };
  }

  // Case 1: Same GIT -> swap lanes safely
  if (sourceGitId === targetGitId) {
    const desiredLane =
      preferredTargetLane && preferredTargetLane >= 1 && preferredTargetLane <= 6
        ? preferredTargetLane
        : swimmerToMove.lane;

    const updated = gits.map((g) => {
      if (g.id !== sourceGitId) return g;
      const occupant = g.lanes.find((l) => l.lane === desiredLane && l.swimmerId !== swimmerId);
      const nextLanes = g.lanes.map((l) => {
        if (l.swimmerId === swimmerId) {
          return { ...l, lane: desiredLane };
        }
        if (occupant && l.swimmerId === occupant.swimmerId) {
          return { ...l, lane: swimmerToMove.lane };
        }
        return l;
      });
      return {
        ...g,
        lanes: calculateGitRanks(nextLanes),
      };
    });

    return {
      gits: updated,
      moved: true,
      movedLane: desiredLane,
      movedSwimmerName: swimmerToMove.swimmerName,
      sourceGitName: sourceGit.gitName,
      targetGitName: targetGit.gitName,
      sourceBecameEmpty: false,
    };
  }

  // Case 2: Different GIT -> pick free lane so we never overwrite an existing swimmer
  const assignedLane = findFirstFreeLane(targetGit, preferredTargetLane);
  if (assignedLane === null) {
    return {
      gits,
      moved: false,
      movedLane: null,
      movedSwimmerName: swimmerToMove.swimmerName,
      sourceGitName: sourceGit.gitName,
      targetGitName: targetGit.gitName,
      sourceBecameEmpty: false,
      reason: `${targetGit.gitName} ya tiene los 6 carriles ocupados.`,
    };
  }

  const movedRecord: GitLaneAssignment = {
    ...swimmerToMove,
    lane: assignedLane,
    attendance: 'presente',
    isNS: false,
    officialTime: '',
    rank: null,
    updatedAt: new Date().toISOString(),
  };

  let sourceBecameEmpty = false;
  const updated = gits.map((g) => {
    if (g.id === sourceGitId) {
      const remaining = g.lanes.filter((l) => l.swimmerId !== swimmerId);
      sourceBecameEmpty = remaining.length === 0;
      return {
        ...g,
        lanes: calculateGitRanks(remaining),
      };
    }
    if (g.id === targetGitId) {
      const nextLanes = [...g.lanes, movedRecord].sort((a, b) => a.lane - b.lane);
      return {
        ...g,
        lanes: calculateGitRanks(nextLanes),
      };
    }
    return g;
  });

  const finalGits = sourceBecameEmpty ? pruneEmptyAndRenumberGits(updated) : updated;
  const finalTarget = finalGits.find((g) => g.id === targetGitId);

  return {
    gits: finalGits,
    moved: true,
    movedLane: assignedLane,
    movedSwimmerName: swimmerToMove.swimmerName,
    sourceGitName: sourceGit.gitName,
    targetGitName: finalTarget?.gitName || targetGit.gitName,
    sourceBecameEmpty,
  };
}

/**
 * Consolidates as many swimmers as fit (up to 6 lanes) from sourceGitId (e.g. GIT 10) into targetGitId (e.g. GIT 9),
 * deleting the source GIT automatically if all swimmers were moved and renumbering remaining GITs cleanly.
 */
export function consolidateGitIntoTarget(
  gits: GIT[],
  sourceGitId: string,
  targetGitId: string
): ConsolidateGitResult {
  const sourceGit = gits.find((g) => g.id === sourceGitId);
  const targetGit = gits.find((g) => g.id === targetGitId);

  if (!sourceGit || !targetGit || sourceGitId === targetGitId) {
    return {
      gits,
      movedCount: 0,
      affectedLanes: [],
      sourceGitName: sourceGit?.gitName || '',
      targetGitName: targetGit?.gitName || '',
      sourceBecameEmpty: false,
    };
  }

  let workingGits = gits;
  const affectedLanes: number[] = [];
  let movedCount = 0;
  let sourceBecameEmpty = false;

  const swimmersToMove = [...sourceGit.lanes].sort((a, b) => a.lane - b.lane);
  for (const laneEntry of swimmersToMove) {
    const res = moveSwimmerBetweenGits(workingGits, laneEntry.swimmerId, sourceGitId, targetGitId);
    if (!res.moved || res.movedLane === null) break;
    workingGits = res.gits;
    affectedLanes.push(res.movedLane);
    movedCount += 1;
    sourceBecameEmpty = res.sourceBecameEmpty;
  }

  const finalTarget = workingGits.find((g) => g.id === targetGitId);

  return {
    gits: workingGits,
    movedCount,
    affectedLanes,
    sourceGitName: sourceGit.gitName,
    targetGitName: finalTarget?.gitName || targetGit.gitName,
    sourceBecameEmpty,
  };
}

/**
 * Clears official times & NS flags across all GITs so a fresh live meet can be run from GIT 1 in strict order.
 */
export function resetMeetTimesForLiveRun(gits: GIT[]): GIT[] {
  return gits.map((g) => ({
    ...g,
    lanes: g.lanes.map((l) => ({
      ...l,
      officialTime: '',
      isNS: false,
      attendance: l.attendance === 'ns' ? 'pendiente' : l.attendance,
      rank: null,
    })),
  }));
}
