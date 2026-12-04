import { GIT, GitLaneAssignment, Swimmer, Gender } from '../types/swimControl';

/**
 * Automatically formats numeric input into strict swimming time format: 00:00.00
 * Example:
 * "" -> "00:00.00"
 * "1" -> "00:00.01"
 * "11001" -> "01:10.01"
 * "3620" -> "00:36.20"
 */
export function formatTimeInput(input: string): string {
  // Extract only digits
  const digits = input.replace(/\D/g, '');
  if (!digits || digits === '0'.repeat(digits.length)) {
    return '00:00.00';
  }

  // Pad left with zeros to ensure at least 6 digits (MM:SS:cc)
  const padded = digits.slice(-6).padStart(6, '0');
  const mm = padded.substring(0, 2);
  const ss = padded.substring(2, 4);
  const cc = padded.substring(4, 6);

  return `${mm}:${ss}.${cc}`;
}

/**
 * Converts a time string "MM:SS.CC" into total milliseconds
 */
export function timeStringToMilliseconds(timeStr: string): number {
  if (!timeStr || timeStr === '00:00.00') return Infinity;
  const parts = timeStr.trim().split(':');
  if (parts.length !== 2) return Infinity;

  const minutes = parseInt(parts[0], 10);
  const secondsParts = parts[1].split('.');
  if (secondsParts.length !== 2) return Infinity;

  const seconds = parseInt(secondsParts[0], 10);
  const centiseconds = parseInt(secondsParts[1], 10);

  if (isNaN(minutes) || isNaN(seconds) || isNaN(centiseconds)) return Infinity;

  return minutes * 60000 + seconds * 1000 + centiseconds * 10;
}

/**
 * Converts milliseconds back to "MM:SS.CC"
 */
export function millisecondsToTimeString(ms: number): string {
  if (ms === Infinity || isNaN(ms) || ms <= 0) return '00:00.00';
  const minutes = Math.floor(ms / 60000);
  const remainingAfterMin = ms % 60000;
  const seconds = Math.floor(remainingAfterMin / 1000);
  const centis = Math.floor((remainingAfterMin % 1000) / 10);

  const mm = minutes.toString().padStart(2, '0');
  const ss = seconds.toString().padStart(2, '0');
  const cc = centis.toString().padStart(2, '0');
  return `${mm}:${ss}.${cc}`;
}

/**
 * Calculates official rankings within a GIT or event.
 * Lower official time = 1st place.
 * Swimmers marked NS or with no official time receive rank null.
 */
export function calculateGitRanks(lanes: GitLaneAssignment[]): GitLaneAssignment[] {
  // Separate valid times from NS or pending
  const validTimes = lanes
    .filter((lane) => !lane.isNS && lane.attendance !== 'ns' && lane.officialTime && lane.officialTime !== '00:00.00')
    .map((lane) => ({
      ...lane,
      ms: timeStringToMilliseconds(lane.officialTime),
    }))
    .filter((lane) => lane.ms !== Infinity)
    .sort((a, b) => a.ms - b.ms);

  // Assign ranks
  let currentRank = 1;
  const rankMap = new Map<string, number>();

  for (let i = 0; i < validTimes.length; i++) {
    if (i > 0 && validTimes[i].ms === validTimes[i - 1].ms) {
      rankMap.set(validTimes[i].swimmerId, rankMap.get(validTimes[i - 1].swimmerId)!);
    } else {
      currentRank = i + 1;
      rankMap.set(validTimes[i].swimmerId, currentRank);
    }
  }

  return lanes.map((lane) => {
    if (lane.isNS || lane.attendance === 'ns' || !lane.officialTime || lane.officialTime === '00:00.00') {
      return {
        ...lane,
        rank: null,
      };
    }
    return {
      ...lane,
      rank: rankMap.get(lane.swimmerId) ?? null,
    };
  });
}

/**
 * Standard competitive swimming lane seeding order for 6 lanes:
 * Fastest swimmer in Lane 3, second in Lane 4, third in Lane 2, fourth in Lane 5, fifth in Lane 1, sixth in Lane 6.
 */
export const SEEDING_LANE_ORDER = [3, 4, 2, 5, 1, 6];

export interface AgeCategory {
  label: string;
  min: number;
  max: number;
}

export const AGE_CATEGORIES: AgeCategory[] = [
  { label: '9 a 12 años', min: 9, max: 12 },
  { label: '13 a 18 años', min: 13, max: 18 },
  { label: '19 a 25 años', min: 19, max: 25 },
  { label: '26 a 35 años', min: 26, max: 35 },
  { label: '36 años en adelante', min: 36, max: 99 },
];

/**
 * Generates all Series and GITs respecting SwimControl rules:
 * - 6 lanes max per GIT.
 * - No 1-2 person orphan GITs (consolidates into compatible adjacent age/time groups).
 * - Day 1 interleaving if enabled: Special GIT -> Crol -> Special GIT -> Dorso -> Special GIT -> Pecho -> Special GIT -> Mariposa.
 * - Women first, then Men. Mixed first if present.
 */
export function generateCompetitionGits(
  swimmers: Swimmer[],
  useSpecialGitInterleaved: boolean = true
): { gits: GIT[]; notifications: string[] } {
  const gits: GIT[] = [];
  const notifications: string[] = [];

  // Helper to get swimmers for a style, gender, and age range
  function getSwimmersForStyle(
    styleId: string, 
    gender?: 'mujer' | 'hombre',
    minAge: number = 0,
    maxAge: number = 999
  ): Array<{ swimmer: Swimmer; entryTime: string }> {
    const list: Array<{ swimmer: Swimmer; entryTime: string }> = [];
    for (const s of swimmers) {
      if (s.age < minAge || s.age > maxAge) continue;
      if (gender && s.gender !== gender) continue;
      const st = s.styles.find((x) => x.styleId === styleId);
      if (st) {
        list.push({ swimmer: s, entryTime: st.entryTime });
      }
    }
    return list;
  }

  // Builds GITs from a pool of swimmers for a specific style, gender, and age category
  function buildGitsForPool(
    pool: Array<{ swimmer: Swimmer; entryTime: string }>,
    styleName: string,
    isSpecial: boolean,
    day: 1 | 2,
    gender: Gender,
    ageLabel: string,
    startGitIndex: number,
    categoryName?: string,
    sequenceStep?: string
  ): GIT[] {
    if (pool.length === 0) return [];

    // Sort by entry time ascending (fastest seeds)
    const sorted = [...pool].sort((a, b) => timeStringToMilliseconds(a.entryTime) - timeStringToMilliseconds(b.entryTime));

    const resultGits: GIT[] = [];
    let currentIdx = 0;

    while (currentIdx < sorted.length) {
      const remaining = sorted.length - currentIdx;
      let countForThisGit = Math.min(6, remaining);

      // Check for orphan 1-2 person situation:
      // If taking 6 leaves 1 or 2 remaining for the next GIT, balance them!
      // Example: 7 swimmers -> split as 4 and 3 instead of 6 and 1.
      // Example: 8 swimmers -> split as 4 and 4 instead of 6 and 2.
      if (remaining === 7) {
        countForThisGit = 4;
      } else if (remaining === 8) {
        countForThisGit = 4;
      }

      const chunk = sorted.slice(currentIdx, currentIdx + countForThisGit);
      currentIdx += countForThisGit;

      // Assign to lanes using seeding order: Lane 3, 4, 2, 5, 1, 6
      const lanes: GitLaneAssignment[] = [];
      const laneAssignmentsMap = new Map<number, typeof chunk[0]>();

      chunk.forEach((item, pos) => {
        const laneNumber = SEEDING_LANE_ORDER[pos] || pos + 1;
        laneAssignmentsMap.set(laneNumber, item);
      });

      for (let l = 1; l <= 6; l++) {
        const swimmerEntry = laneAssignmentsMap.get(l);
        if (swimmerEntry) {
          lanes.push({
            lane: l,
            swimmerId: swimmerEntry.swimmer.id,
            swimmerName: `${swimmerEntry.swimmer.firstName} ${swimmerEntry.swimmer.lastName}`,
            swimmerType: swimmerEntry.swimmer.type,
            age: swimmerEntry.swimmer.age,
            gender: swimmerEntry.swimmer.gender,
            entryTime: swimmerEntry.entryTime,
            attendance: 'pendiente',
            officialTime: '',
            isNS: false,
            rank: null,
          });
        }
      }

      resultGits.push({
        id: `git-${styleName.toLowerCase().replace(/\s+/g, '-')}-${day}-${gender}-${startGitIndex + resultGits.length + 1}`,
        eventId: `ev-${styleName.toLowerCase().replace(/\s+/g, '-')}-${day}`,
        gitNumber: startGitIndex + resultGits.length + 1,
        gitName: `GIT ${startGitIndex + resultGits.length + 1}`,
        styleName,
        isSpecial,
        day,
        gender,
        ageRange: ageLabel,
        categoryName: categoryName || ageLabel,
        sequenceStep,
        lanes,
      });
    }

    return resultGits;
  }

  // =========================================================================
  // DÍA 1 Y DÍA 2: GENERACIÓN POR CATEGORÍA CON SECUENCIA INTERCALADA
  // Regla solicitada:
  // "KIT especial y después crol, después KIT especial y dorso dependiendo los
  // participantes que tenga, y si pasaron todos en esa categoría cambiamos
  // los KITs normales y así sucesivamente"
  // =========================================================================
  if (useSpecialGitInterleaved) {
    // 1. DÍA 1: Por cada categoría de edad (Infantil, Juvenil, Máster A, B, Plus)
    for (const cat of AGE_CATEGORIES) {
      // Paso 1: KIT Especial 1 (Perrito) para esta categoría si tiene participantes
      const perritoPool = getSwimmersForStyle('perrito', undefined, cat.min, cat.max);
      if (perritoPool.length > 0) {
        const g = buildGitsForPool(
          perritoPool,
          `Especial Perrito Día 1`,
          true,
          1,
          'mixto',
          cat.label,
          gits.length,
          cat.label,
          '1. KIT Especial (Perrito)'
        );
        gits.push(...g);
      }

      // Paso 2: Crol Libre para esta categoría (Mujeres primero, luego Hombres)
      const crolMujeres = getSwimmersForStyle('crol', 'mujer', cat.min, cat.max);
      const crolHombres = getSwimmersForStyle('crol', 'hombre', cat.min, cat.max);
      if (crolMujeres.length > 0) {
        const g = buildGitsForPool(
          crolMujeres,
          `50m Crol Libre`,
          false,
          1,
          'mujer',
          cat.label,
          gits.length,
          cat.label,
          '2. Crol Libre'
        );
        gits.push(...g);
      }
      if (crolHombres.length > 0) {
        const g = buildGitsForPool(
          crolHombres,
          `50m Crol Libre`,
          false,
          1,
          'hombre',
          cat.label,
          gits.length,
          cat.label,
          '2. Crol Libre'
        );
        gits.push(...g);
      }

      // Paso 3: KIT Especial 2 (Patada Crol con Tabla) para esta categoría si tiene participantes
      const patadaPool = getSwimmersForStyle('patada_crol', undefined, cat.min, cat.max);
      if (patadaPool.length > 0) {
        const g = buildGitsForPool(
          patadaPool,
          `Especial Patada Crol con Tabla Día 1`,
          true,
          1,
          'mixto',
          cat.label,
          gits.length,
          cat.label,
          '3. KIT Especial (Patada Crol)'
        );
        gits.push(...g);
      }

      // Paso 4: Dorso para esta categoría (Mujeres primero, luego Hombres)
      const dorsoMujeres = getSwimmersForStyle('dorso', 'mujer', cat.min, cat.max);
      const dorsoHombres = getSwimmersForStyle('dorso', 'hombre', cat.min, cat.max);
      if (dorsoMujeres.length > 0) {
        const g = buildGitsForPool(
          dorsoMujeres,
          `50m Dorso`,
          false,
          1,
          'mujer',
          cat.label,
          gits.length,
          cat.label,
          '4. Dorso'
        );
        gits.push(...g);
      }
      if (dorsoHombres.length > 0) {
        const g = buildGitsForPool(
          dorsoHombres,
          `50m Dorso`,
          false,
          1,
          'hombre',
          cat.label,
          gits.length,
          cat.label,
          '4. Dorso'
        );
        gits.push(...g);
      }

      // "Al pasar todos en esta categoría, se avanza a la siguiente..."
    }

    // 2. DÍA 2: Estilos Normales Sucesivos por Categoría (Pecho y Mariposa)
    for (const cat of AGE_CATEGORIES) {
      // 50m Pecho Día 2 (Mujeres luego Hombres)
      const pechoMujeres = getSwimmersForStyle('pecho', 'mujer', cat.min, cat.max);
      const pechoHombres = getSwimmersForStyle('pecho', 'hombre', cat.min, cat.max);
      if (pechoMujeres.length > 0) {
        const g = buildGitsForPool(
          pechoMujeres,
          `50m Pecho`,
          false,
          2,
          'mujer',
          cat.label,
          gits.length,
          cat.label,
          'KIT Normal (Pecho)'
        );
        gits.push(...g);
      }
      if (pechoHombres.length > 0) {
        const g = buildGitsForPool(
          pechoHombres,
          `50m Pecho`,
          false,
          2,
          'hombre',
          cat.label,
          gits.length,
          cat.label,
          'KIT Normal (Pecho)'
        );
        gits.push(...g);
      }

      // 50m Mariposa Día 2 (Mujeres luego Hombres)
      const mariposaMujeres = getSwimmersForStyle('mariposa', 'mujer', cat.min, cat.max);
      const mariposaHombres = getSwimmersForStyle('mariposa', 'hombre', cat.min, cat.max);
      if (mariposaMujeres.length > 0) {
        const g = buildGitsForPool(
          mariposaMujeres,
          `50m Mariposa`,
          false,
          2,
          'mujer',
          cat.label,
          gits.length,
          cat.label,
          'KIT Normal (Mariposa)'
        );
        gits.push(...g);
      }
      if (mariposaHombres.length > 0) {
        const g = buildGitsForPool(
          mariposaHombres,
          `50m Mariposa`,
          false,
          2,
          'hombre',
          cat.label,
          gits.length,
          cat.label,
          'KIT Normal (Mariposa)'
        );
        gits.push(...g);
      }
    }

    notifications.push(
      'Secuencia por Categoría Activa: [KIT Especial] ➔ [Crol] ➔ [KIT Especial] ➔ [Dorso] según cantidad de participantes. Al pasar toda la categoría avanzan los KITs normales sucesivamente.'
    );
  } else {
    // Modo estándar sin intercalación por categoría (bloques masivos de estilo)
    const perritoPool = getSwimmersForStyle('perrito');
    const perritoGits = buildGitsForPool(perritoPool, 'Especial Perrito Día 1', true, 1, 'mixto', 'Infantil y Juvenil', 0);
    const patadaPool = getSwimmersForStyle('patada_crol');
    const patadaGits = buildGitsForPool(patadaPool, 'Especial Patada Crol con Tabla Día 1', true, 1, 'mixto', 'Todas las Edades', 0);

    const crolMujeres = getSwimmersForStyle('crol', 'mujer');
    const crolHombres = getSwimmersForStyle('crol', 'hombre');
    const crolGits: GIT[] = [];
    crolGits.push(...buildGitsForPool(crolMujeres, '50m Crol Libre', false, 1, 'mujer', 'General', crolGits.length));
    crolGits.push(...buildGitsForPool(crolHombres, '50m Crol Libre', false, 1, 'hombre', 'General', crolGits.length));

    const dorsoMujeres = getSwimmersForStyle('dorso', 'mujer');
    const dorsoHombres = getSwimmersForStyle('dorso', 'hombre');
    const dorsoGits: GIT[] = [];
    dorsoGits.push(...buildGitsForPool(dorsoMujeres, '50m Dorso', false, 1, 'mujer', 'General', dorsoGits.length));
    dorsoGits.push(...buildGitsForPool(dorsoHombres, '50m Dorso', false, 1, 'hombre', 'General', dorsoGits.length));

    const pechoMujeres = getSwimmersForStyle('pecho', 'mujer');
    const pechoHombres = getSwimmersForStyle('pecho', 'hombre');
    const pechoGits: GIT[] = [];
    pechoGits.push(...buildGitsForPool(pechoMujeres, '50m Pecho', false, 2, 'mujer', 'General', pechoGits.length));
    pechoGits.push(...buildGitsForPool(pechoHombres, '50m Pecho', false, 2, 'hombre', 'General', pechoGits.length));

    const mariposaMujeres = getSwimmersForStyle('mariposa', 'mujer');
    const mariposaHombres = getSwimmersForStyle('mariposa', 'hombre');
    const mariposaGits: GIT[] = [];
    mariposaGits.push(...buildGitsForPool(mariposaMujeres, '50m Mariposa', false, 2, 'mujer', 'General', mariposaGits.length));
    mariposaGits.push(...buildGitsForPool(mariposaHombres, '50m Mariposa', false, 2, 'hombre', 'General', mariposaGits.length));

    gits.push(...perritoGits, ...patadaGits, ...crolGits, ...dorsoGits, ...pechoGits, ...mariposaGits);
  }

  // Numeración consecutiva oficial de los GITs
  gits.forEach((g, idx) => {
    g.gitNumber = idx + 1;
    g.gitName = `GIT ${idx + 1}`;
  });

  return { gits, notifications };
}
