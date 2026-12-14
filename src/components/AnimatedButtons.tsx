import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Download, Check } from 'lucide-react';
import {
  FizzyDownloadPhase,
  generateFizzyParticles,
} from '../utils/buttonAnimations';

/**
 * Shared SVG Gooey Filter required by the liquid Blob Button (#5 Blobs).
 * Mounted once at the application root so every BlobButton shares #swim-goo.
 */
export const GooeyFilterDefs: React.FC = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    className="pointer-events-none fixed w-0 h-0 overflow-hidden"
  >
    <defs>
      <filter id="swim-goo">
        <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
        <feColorMatrix
          in="blur"
          mode="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
          result="goo"
        />
        <feBlend in2="goo" in="SourceGraphic" result="mix" />
      </filter>
    </defs>
  </svg>
);

export type BlobButtonVariant = 'primary' | 'cyan' | 'outline';

interface BlobButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BlobButtonVariant;
  children: React.ReactNode;
}

/**
 * Botón #5 Blobs — Liquid Gooey Blob Hover Button.
 * Four staggered circles rise organically from below and merge via SVG #swim-goo.
 */
export const BlobButton: React.FC<BlobButtonProps> = ({
  variant = 'primary',
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const variantClass =
    variant === 'cyan'
      ? 'blob-btn--cyan'
      : variant === 'outline'
      ? 'blob-btn--outline'
      : 'blob-btn--primary';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`blob-btn ${variantClass} ${className}`}
      {...rest}
    >
      <span className="blob-btn__content">{children}</span>
      <span className="blob-btn__inner" aria-hidden="true">
        <span className="blob-btn__blobs">
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
          <span className="blob-btn__blob" />
        </span>
      </span>
    </button>
  );
};

interface FizzyDownloadButtonProps {
  label: string;
  downloadingLabel?: string;
  doneLabel?: string;
  onDownload: () => void;
  className?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  title?: string;
}

/**
 * Botón #9 Efervescente CSS — Fizzy CSS Download Button.
 * Morphs from button -> vertical effervescent capsule with fizzy radial bubbles
 * -> circular checkmark confirmation -> resets smoothly back to idle.
 */
export const FizzyDownloadButton: React.FC<FizzyDownloadButtonProps> = ({
  label,
  downloadingLabel = 'Descargando',
  doneLabel = 'Descarga lista',
  onDownload,
  className = '',
  disabled = false,
  icon,
  title,
}) => {
  const [phase, setPhase] = useState<FizzyDownloadPhase>('idle');
  const timersRef = useRef<number[]>([]);
  const particles = useMemo(() => generateFizzyParticles(24), []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleClick = () => {
    if (disabled || phase !== 'idle') return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPhase('downloading');

    const t1 = window.setTimeout(() => {
      setPhase('done');
      try {
        onDownload();
      } catch (e) {
        console.error(e);
      }
    }, 1550);

    const t2 = window.setTimeout(() => {
      setPhase('idle');
    }, 3450);

    timersRef.current.push(t1, t2);
  };

  const accessibleLabel =
    phase === 'downloading'
      ? downloadingLabel
      : phase === 'done'
      ? doneLabel
      : label;

  return (
    <div className={`fizzy-wrap ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        aria-label={accessibleLabel}
        title={title || label}
        data-phase={phase}
        className={`fizzy-btn fizzy-btn--${phase}`}
      >
        {/* Radial Effervescent Fizzy Bubbles */}
        {(phase === 'downloading' || phase === 'done') && (
          <span className="fizzy-particles" aria-hidden="true">
            {particles.map((p) => (
              <span
                key={p.id}
                className={`fizzy-particle ${p.colorClass}`}
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    '--tx': `${p.tx}px`,
                    '--ty': `${p.ty}px`,
                    '--delay': `${p.delayMs}ms`,
                    '--dur': `${p.durationMs}ms`,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
        )}

        {/* Phase 1: Idle Button Content */}
        {phase === 'idle' && (
          <span className="fizzy-btn__idle">
            {icon ?? <Download className="w-4 h-4 shrink-0 text-sky-400" />}
            <span>{label}</span>
          </span>
        )}

        {/* Phase 2: Morphing Vertical Capsule + Animated Arrow + Fizz Progress Ring */}
        {phase === 'downloading' && (
          <span className="fizzy-btn__progress" aria-hidden="true">
            <span className="fizzy-ring" />
            <Download className="w-5 h-5 text-sky-300 fizzy-arrow-drop" />
          </span>
        )}

        {/* Phase 3: Circular Checkmark Confirmation */}
        {phase === 'done' && (
          <span className="fizzy-btn__done" aria-hidden="true">
            <Check className="w-6 h-6 text-emerald-400 fizzy-check-pop" strokeWidth={2.8} />
          </span>
        )}
      </button>
    </div>
  );
};
