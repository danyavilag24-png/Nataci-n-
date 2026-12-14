export type FizzyDownloadPhase = 'idle' | 'downloading' | 'done';

export interface FizzyParticle {
  id: number;
  tx: number; // horizontal travel in px
  ty: number; // vertical travel in px
  size: number; // diameter in px
  delayMs: number;
  durationMs: number;
  colorClass: string;
}

const PARTICLE_COLORS = [
  'bg-cyan-400',
  'bg-sky-400',
  'bg-blue-400',
  'bg-teal-300',
  'bg-indigo-400',
];

/**
 * Deterministically generates radial fizzy particle trajectories for the
 * Fizzy CSS Download Button (effervescent bubble burst).
 */
export function generateFizzyParticles(count: number = 24): FizzyParticle[] {
  const safeCount = Math.max(0, Math.min(48, Math.floor(count)));
  const particles: FizzyParticle[] = [];

  for (let i = 0; i < safeCount; i++) {
    const angle = (i / Math.max(1, safeCount)) * Math.PI * 2 + (i % 3) * 0.12;
    const distance = 28 + ((i * 19) % 34); // 28px to 61px burst radius
    const tx = Math.round(Math.cos(angle) * distance);
    const ty = Math.round(Math.sin(angle) * distance);
    const size = 4 + (i % 4) * 2; // 4px, 6px, 8px, 10px
    const delayMs = (i % 6) * 140;
    const durationMs = 750 + (i % 4) * 180;
    const colorClass = PARTICLE_COLORS[i % PARTICLE_COLORS.length];

    particles.push({ id: i, tx, ty, size, delayMs, durationMs, colorClass });
  }

  return particles;
}

export function getNextFizzyPhase(current: FizzyDownloadPhase): FizzyDownloadPhase {
  if (current === 'idle') return 'downloading';
  if (current === 'downloading') return 'done';
  return 'idle';
}
