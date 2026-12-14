import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GIT, UserAccount } from '../types/swimControl';
import { formatTimeInput, millisecondsToTimeString } from '../utils/swimMeetEngine';
import {
  LiveLaneChangeNotice,
  getGitAccessState,
  getGitCompletionStats,
  getNextNonEmptyGitId,
  getOrderedGits,
  resolveActiveGitId,
} from '../utils/gitSequenceRules';
import { 
  Timer, 
  Save, 
  UserX, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  Radio,
  ArrowRight,
  Bell,
  X,
  RefreshCw
} from 'lucide-react';

interface ChronometerViewProps {
  currentUser: UserAccount;
  gits: GIT[];
  onSaveOfficialTime: (gitId: string, laneNumber: number, timeStr: string, isNS: boolean) => void;
  canOperateAllLanes: boolean; // true if admin
  activeMeetGitId?: string;
  onAdvanceActiveGit?: () => void;
  onStartFreshLiveMeet?: () => void;
  liveLaneChange?: LiveLaneChangeNotice | null;
  onDismissLiveLaneChange?: () => void;
}

export const ChronometerView: React.FC<ChronometerViewProps> = ({
  currentUser,
  gits,
  onSaveOfficialTime,
  canOperateAllLanes,
  activeMeetGitId,
  onAdvanceActiveGit,
  onStartFreshLiveMeet,
  liveLaneChange,
  onDismissLiveLaneChange,
}) => {
  const orderedGits = useMemo(() => getOrderedGits(gits), [gits]);
  const effectiveActiveGitId = useMemo(
    () => resolveActiveGitId(orderedGits, activeMeetGitId),
    [orderedGits, activeMeetGitId]
  );

  // Determine assigned lane strictly: if user has an assigned lane, they cannot change it
  const isCronoRole = !!currentUser.lane;
  const [adminSelectedLane, setAdminSelectedLane] = useState<number>(currentUser.lane || 1);
  const activeLane = isCronoRole ? currentUser.lane! : adminSelectedLane;
  const [selectedGitId, setSelectedGitId] = useState<string>(effectiveActiveGitId || orderedGits[0]?.id || '');
  const [sequenceLockNotice, setSequenceLockNotice] = useState<string | null>(null);
  // On mobile (<lg), tapping a GIT drills directly into the chronometer view; desktop always shows both columns
  const [mobileStage, setMobileStage] = useState<'list' | 'crono'>('list');

  // Input time buffer for mask (pure numeric digits)
  const [timeDigits, setTimeDigits] = useState<string>('');
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  // Live stopwatch tool state
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const swStartTimeRef = useRef<number>(0);
  const swIntervalRef = useRef<any>(null);

  useEffect(() => {
    if (currentUser.lane) {
      setAdminSelectedLane(currentUser.lane);
    }
  }, [currentUser]);

  // Follow global active GIT automatically whenever competition advances in strict order (GIT 1 -> GIT 2 -> ...)
  const prevActiveMeetIdRef = useRef<string>(effectiveActiveGitId);
  useEffect(() => {
    if (!effectiveActiveGitId) return;
    const activeChanged = prevActiveMeetIdRef.current !== effectiveActiveGitId;
    prevActiveMeetIdRef.current = effectiveActiveGitId;

    const currentAccess = selectedGitId
      ? getGitAccessState(orderedGits, effectiveActiveGitId, selectedGitId)
      : 'empty';

    if (activeChanged || !selectedGitId || currentAccess === 'locked' || currentAccess === 'empty') {
      setSelectedGitId(effectiveActiveGitId);
      setSequenceLockNotice(null);
    }
  }, [effectiveActiveGitId, orderedGits, selectedGitId]);

  const activeMeetGit = orderedGits.find((g) => g.id === effectiveActiveGitId) || orderedGits[0];
  const activeMeetStats = activeMeetGit ? getGitCompletionStats(activeMeetGit) : null;
  const nextGitInOrderId = activeMeetGit ? getNextNonEmptyGitId(orderedGits, activeMeetGit.id) : null;
  const nextGitInOrder = nextGitInOrderId ? orderedGits.find((g) => g.id === nextGitInOrderId) : null;

  // Current selected GIT & Swimmer in active lane
  const activeGit = orderedGits.find((g) => g.id === selectedGitId) || activeMeetGit || orderedGits[0];
  const activeGitAccess = activeGit
    ? getGitAccessState(orderedGits, effectiveActiveGitId, activeGit.id)
    : 'empty';
  const laneAssignment = activeGit?.lanes.find((l) => l.lane === activeLane);
  const isRecentlyReassignedLane = Boolean(
    liveLaneChange &&
      activeGit &&
      liveLaneChange.targetGitId === activeGit.id &&
      liveLaneChange.affectedLanes.includes(activeLane)
  );

  // Sync digit buffer only when switching GIT, lane, or assigned swimmer (never wipe confirmation on save)
  const assignedSwimmerId = laneAssignment?.swimmerId || '';
  const assignedOfficialTime = laneAssignment?.officialTime || '';
  useEffect(() => {
    if (assignedOfficialTime && assignedOfficialTime !== '00:00.00') {
      setTimeDigits(assignedOfficialTime.replace(/\D/g, ''));
    } else {
      setTimeDigits('');
    }
    setIsSavedSuccess(false);
    setValidationError(null);
  }, [activeGit?.id, activeLane, assignedSwimmerId]);

  useEffect(() => {
    return () => {
      if (swIntervalRef.current) clearInterval(swIntervalRef.current);
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const openCronoOnMobile = () => {
    setMobileStage('crono');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectGit = (git: GIT) => {
    const access = getGitAccessState(orderedGits, effectiveActiveGitId, git.id);
    if (access === 'locked') {
      const pendingMsg = activeMeetStats
        ? `(${activeMeetStats.resolved}/${activeMeetStats.total} carriles completos)`
        : '';
      setSequenceLockNotice(
        `Regla de orden estricto: ${git.gitName} está en espera. Todos los cronos deben ir en orden desde ${activeMeetGit?.gitName || 'GIT 1'} ${pendingMsg} antes de avanzar.`
      );
      return;
    }
    setSequenceLockNotice(null);
    setSelectedGitId(git.id);
    openCronoOnMobile();
  };

  const handleJumpToLiveChange = () => {
    if (!liveLaneChange) return;
    const targetGit = orderedGits.find((g) => g.id === liveLaneChange.targetGitId);
    if (!targetGit) return;
    const access = getGitAccessState(orderedGits, effectiveActiveGitId, targetGit.id);
    if (access === 'locked') {
      setSequenceLockNotice(
        `${targetGit.gitName} recibió el reacomodo y se abrirá automáticamente al llegar su turno después de ${activeMeetGit?.gitName || 'el GIT actual'}.`
      );
      return;
    }
    setSequenceLockNotice(null);
    setSelectedGitId(targetGit.id);
    if (canOperateAllLanes && liveLaneChange.affectedLanes.length > 0) {
      setAdminSelectedLane(liveLaneChange.affectedLanes[0]);
    }
    openCronoOnMobile();
  };

  // Stopwatch controls
  const handleStartStopwatch = () => {
    if (!swRunning) {
      swStartTimeRef.current = performance.now() - swElapsedMs;
      swIntervalRef.current = setInterval(() => {
        setSwElapsedMs(performance.now() - swStartTimeRef.current);
      }, 30);
      setSwRunning(true);
    } else {
      clearInterval(swIntervalRef.current);
      setSwRunning(false);
    }
  };

  const handleResetStopwatch = () => {
    clearInterval(swIntervalRef.current);
    setSwRunning(false);
    setSwElapsedMs(0);
  };

  const handleUseStopwatchTime = () => {
    const formatted = millisecondsToTimeString(swElapsedMs);
    setTimeDigits(formatted.replace(/\D/g, ''));
    setValidationError(null);
  };

  // Mask formatting
  const formattedDisplayTime = formatTimeInput(timeDigits);

  const handleDigitsInput = (val: string) => {
    // Keep only numbers (max 6 digits MMSScc)
    const cleaned = val.replace(/\D/g, '').slice(-6);
    setTimeDigits(cleaned);
    setValidationError(null);
  };

  const triggerSavedBanner = () => {
    setIsSavedSuccess(true);
    if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  const handleSave = () => {
    if (!activeGit || !laneAssignment || activeGitAccess === 'locked') return;
    if (formattedDisplayTime === '00:00.00') {
      setValidationError('Ingresa un tiempo mayor a 00:00.00 antes de guardar, o usa "Marcar NS".');
      return;
    }
    setValidationError(null);
    onSaveOfficialTime(activeGit.id, activeLane, formattedDisplayTime, false);
    triggerSavedBanner();
  };

  const handleMarkNS = () => {
    if (!activeGit || !laneAssignment || activeGitAccess === 'locked') return;
    setValidationError(null);
    onSaveOfficialTime(activeGit.id, activeLane, '', true);
    setTimeDigits('');
    triggerSavedBanner();
  };

  const isProf = laneAssignment?.swimmerType === 'profesor';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header and Lane Selector (collapsed on mobile when focused inside a selected GIT's chronometer) */}
      <div className={`${mobileStage === 'crono' ? 'hidden lg:flex' : 'flex'} flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Timer className="w-6 h-6 text-cyan-400" />
            Captura Oficial de Tiempos • Cronometrista Carril {activeLane}
          </h2>
          <p className="text-xs text-slate-400">
            Formato con máscara automática <code className="text-cyan-400 font-mono font-bold">00:00.00</code>. Digite solo los números (ej. <span className="text-white font-mono">11001</span> → <span className="text-cyan-300 font-mono">01:10.01</span>).
          </p>
        </div>

        {/* Lane Switcher for Admin / Supervision */}
        {canOperateAllLanes && (
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 px-2">Supervisión Carril:</span>
            {[1, 2, 3, 4, 5, 6].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setAdminSelectedLane(l)}
                className={`w-8 h-8 rounded-lg font-mono font-black text-xs transition cursor-pointer ${
                  activeLane === l
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                C{l}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Global Sequential Order Control Bar (GIT 1 -> GIT 2 -> ... -> GIT N) */}
      {activeMeetGit && activeMeetStats && (
        <div className={`${mobileStage === 'crono' ? 'hidden lg:flex' : 'flex'} bg-slate-900 border border-cyan-500/40 rounded-2xl p-4 flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-md`}>
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500 text-slate-950">
                  GIT EN CURSO
                </span>
                <span className="font-mono font-black text-sm text-white">
                  {activeMeetGit.gitName} · {activeMeetGit.styleName}
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                  activeMeetStats.complete
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                    : 'bg-amber-950/80 text-amber-300 border-amber-700/70'
                }`}>
                  {activeMeetStats.resolved}/{activeMeetStats.total} carriles listos
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Regla secuencial activa para todos: solo se captura en <strong className="text-slate-200">{activeMeetGit.gitName}</strong> (o anteriores para corrección). Los GITs siguientes se desbloquean en orden estricto.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeGit && activeGit.id !== activeMeetGit.id && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGitId(activeMeetGit.id);
                  setSequenceLockNotice(null);
                  openCronoOnMobile();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Ir a {activeMeetGit.gitName}
              </button>
            )}

            {onAdvanceActiveGit && nextGitInOrder && (
              <button
                type="button"
                onClick={onAdvanceActiveGit}
                disabled={!activeMeetStats.complete}
                title={
                  activeMeetStats.complete
                    ? `Avanzar todos los cronos al siguiente heat (${nextGitInOrder.gitName})`
                    : `Faltan ${activeMeetStats.pending} carril(es) por registrar en ${activeMeetGit.gitName}`
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Avanzar a {nextGitInOrder.gitName}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {canOperateAllLanes && onStartFreshLiveMeet && (
              <button
                type="button"
                onClick={onStartFreshLiveMeet}
                title="Reinicia los tiempos oficiales e inicia la secuencia en vivo desde GIT 1"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Iniciar en vivo desde GIT 1</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Live Reassignment Alert (e.g., GIT 10 moved into GIT 9 & deleted) */}
      {liveLaneChange && (
        <div
          role="status"
          className={`${mobileStage === 'crono' ? 'hidden lg:flex' : 'flex'} p-4 rounded-2xl bg-sky-950/70 border border-sky-500/60 flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md`}
        >
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="flex items-center gap-2">
                <span className="font-black uppercase tracking-wider text-sky-300">
                  Actualización en Vivo de Series
                </span>
                <span className="text-[10px] font-mono text-slate-400">{liveLaneChange.timestamp}</span>
              </div>
              <p className="text-slate-100 font-medium mt-0.5">{liveLaneChange.message}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {liveLaneChange.targetGitId && liveLaneChange.affectedLanes.length > 0 && (
              <button
                type="button"
                onClick={handleJumpToLiveChange}
                className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition cursor-pointer"
              >
                Ir a {liveLaneChange.targetGitName} (C{liveLaneChange.affectedLanes[0]})
              </button>
            )}
            {onDismissLiveLaneChange && (
              <button
                type="button"
                onClick={onDismissLiveLaneChange}
                aria-label="Cerrar aviso de cambio en vivo"
                className="p-1.5 rounded-lg bg-slate-900/70 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Strict Sequence Lock Feedback */}
      {sequenceLockNotice && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-amber-950/80 border border-amber-600/80 text-amber-200 text-xs font-semibold flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{sequenceLockNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSequenceLockNotice(null)}
            aria-label="Cerrar aviso de orden"
            className="p-1 text-amber-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: GIT Selector (Strict Sequential Order; hidden on mobile once a GIT is opened) */}
        <div
          className={`lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto ${
            mobileStage === 'list' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between px-1 mb-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Orden Oficial ({orderedGits.length} GITs)
            </p>
            <span className="text-[10px] font-mono text-cyan-400">GIT 1 → {orderedGits.length}</span>
          </div>
          <p className="text-[11px] text-slate-400 px-1 pb-1 lg:hidden">
            Toca un GIT disponible para abrir su cronómetro al instante.
          </p>
          {orderedGits.map((g) => {
            const access = getGitAccessState(orderedGits, effectiveActiveGitId, g.id);
            const isLocked = access === 'locked';
            const isCurrentActive = access === 'active';
            const isSelected = activeGit?.id === g.id;
            const thisLane = g.lanes.find((l) => l.lane === activeLane);
            const hasTime = !!thisLane?.officialTime && thisLane.officialTime !== '00:00.00';
            const isNS = thisLane?.isNS || thisLane?.attendance === 'ns';

            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleSelectGit(g)}
                aria-label={`${g.gitName} ${g.styleName}${isLocked ? ' (Bloqueado en espera)' : isCurrentActive ? ' (En curso)' : ''}`}
                className={`w-full text-left p-3 rounded-xl transition border ${
                  isLocked
                    ? 'bg-slate-950/60 border-slate-800/70 opacity-55 hover:opacity-75 cursor-not-allowed'
                    : isSelected
                    ? 'bg-cyan-950/80 border-cyan-500 shadow-sm cursor-pointer'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-xs font-black ${isSelected ? 'text-cyan-300' : isLocked ? 'text-slate-500' : 'text-slate-300'}`}>
                      {g.gitName}
                    </span>
                    {isCurrentActive && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-cyan-500 text-slate-950">
                        En curso
                      </span>
                    )}
                  </div>
                  <div>
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-900 text-slate-500 border border-slate-800">
                        <Lock className="w-2.5 h-2.5" /> En espera
                      </span>
                    ) : !thisLane ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-900/70 text-slate-500 border border-slate-700/60">
                        Sin nadador
                      </span>
                    ) : hasTime ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {thisLane.officialTime}
                      </span>
                    ) : isNS ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                        NS
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-700/70">
                        Pendiente
                      </span>
                    )}
                  </div>
                </div>
                <p className={`text-xs font-semibold mt-1 truncate ${isLocked ? 'text-slate-400' : 'text-white'}`}>
                  {g.styleName}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>Día {g.day} • {g.gender}</span>
                  {isLocked ? (
                    <Lock className="w-3 h-3 text-slate-600" />
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-cyan-400 font-semibold">
                      <span className="lg:hidden">Abrir crono</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Column: Big Time Pad and Swimmer Card (opens full-screen on mobile when a GIT is selected) */}
        <div className={`lg:col-span-2 space-y-6 ${mobileStage === 'crono' ? 'block' : 'hidden lg:block'}`}>
          {activeGit ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6">
              {/* Mobile Back-to-GITs Bar (<lg only) */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileStage('list')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Volver a Lista de GITs</span>
                </button>
                <span className="text-[11px] font-mono font-bold text-slate-400">
                  {activeGit.gitName} · C{activeLane}
                </span>
              </div>
              {/* Event Header info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-cyan-600 text-white font-mono font-black text-xs">
                      {activeGit.gitName}
                    </span>
                    {activeGitAccess === 'active' && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] uppercase">
                        En Curso
                      </span>
                    )}
                    <h3 className="font-extrabold text-base sm:text-lg text-white">
                      {activeGit.styleName}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Día {activeGit.day} • Categoría {activeGit.gender} • Rango de Edad: {activeGit.ageRange}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-slate-800 text-cyan-300 font-mono font-black text-sm border border-slate-700">
                    CARRIL {activeLane}
                  </span>
                </div>
              </div>

              {/* Swimmer on Deck in this Lane */}
              {laneAssignment ? (
                <div className={`p-4 rounded-xl border ${
                  isRecentlyReassignedLane
                    ? 'bg-sky-950/60 border-sky-400 shadow-md ring-1 ring-sky-400/50'
                    : isProf
                    ? 'bg-blue-950/80 border-blue-500 shadow-md ring-1 ring-blue-500/50'
                    : 'bg-slate-800/80 border-slate-700'
                }`}>
                  {isRecentlyReassignedLane && (
                    <div className="mb-2.5 px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[11px] font-bold flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                      <span>Nadador recién acomodado en este carril — Cronómetro listo para capturar y guardar tiempo.</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-base sm:text-lg font-black ${isProf ? 'text-blue-100' : 'text-white'}`}>
                          {laneAssignment.swimmerName}
                        </span>
                        {isProf && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                            PROFESOR
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {laneAssignment.age} años • {laneAssignment.gender}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase">Tiempo Inscripción</span>
                      <span className="text-sm sm:text-base font-mono font-bold text-cyan-400">
                        {laneAssignment.entryTime}
                      </span>
                    </div>
                  </div>

                  {/* Attendance Alert if NS */}
                  {laneAssignment.attendance === 'ns' && (
                    <div className="mt-3 p-2 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Este nadador fue marcado <strong>NS (No se presentó)</strong> en el pase de lista de Oficina Mayor.</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center space-y-2.5">
                  <p className="text-slate-300 text-xs font-semibold">
                    El Carril {activeLane} está libre (sin nadador asignado) en {activeGit.gitName}.
                  </p>
                  {canOperateAllLanes && activeGit.lanes.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-[11px] text-slate-400">Ir a carril con nadador:</span>
                      {[...activeGit.lanes]
                        .sort((a, b) => a.lane - b.lane)
                        .map((occ) => (
                          <button
                            key={occ.lane}
                            type="button"
                            onClick={() => setAdminSelectedLane(occ.lane)}
                            className="px-2.5 py-1 rounded-lg bg-cyan-950 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-700/70 text-[11px] font-mono font-bold transition cursor-pointer"
                          >
                            C{occ.lane} · {occ.swimmerName.split(' ')[0]}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* Automatic Mask Numeric Pad & Display */}
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-4">
                <span className="text-xs uppercase font-bold tracking-widest text-slate-400 block">
                  Tiempo Oficial Registrado (MM:SS.CC)
                </span>

                {/* Big Formatted Display */}
                <div className="inline-block relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={timeDigits}
                    onChange={(e) => handleDigitsInput(e.target.value)}
                    placeholder="11001"
                    className="opacity-0 absolute inset-0 w-full h-full cursor-text"
                    autoFocus
                  />
                  <div className="px-6 py-4 rounded-2xl bg-slate-900 border-2 border-cyan-500/60 shadow-2xl font-mono text-4xl sm:text-6xl font-black tracking-wider text-cyan-400 ring-4 ring-cyan-500/10">
                    {formattedDisplayTime}
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Haz clic en el cronómetro y escribe números directamente en tu teclado o usa los botones rápidos:
                </p>

                {/* Number Pad for Mobile / Touch screens */}
                <div className="max-w-xs mx-auto grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setTimeDigits((prev) => `${prev}${num}`.slice(-6));
                        setValidationError(null);
                      }}
                      className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-mono font-bold text-lg border border-slate-700 transition cursor-pointer active:scale-95"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTimeDigits((prev) => prev.slice(0, -1))}
                    className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-sm border border-slate-700 transition cursor-pointer active:scale-95"
                  >
                    Borrar
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeDigits('')}
                    className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-rose-400 font-bold text-sm border border-slate-700 transition cursor-pointer active:scale-95"
                  >
                    C
                  </button>
                </div>

                {/* Save and NS Action Buttons */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!laneAssignment}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-sm shadow-xl shadow-cyan-600/30 transition cursor-pointer disabled:opacity-40"
                  >
                    <Save className="w-4 h-4" /> Guardar Tiempo Oficial
                  </button>

                  <button
                    type="button"
                    onClick={handleMarkNS}
                    disabled={!laneAssignment}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-sm transition cursor-pointer disabled:opacity-40"
                  >
                    <UserX className="w-4 h-4" /> Marcar NS (No se presentó)
                  </button>
                </div>

                {validationError && (
                  <div className="p-3 rounded-xl bg-amber-950/80 border border-amber-700 text-amber-200 text-xs font-semibold flex items-center justify-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                    <span>{validationError}</span>
                  </div>
                )}

                {isSavedSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    ¡Resultado guardado correctamente y clasificación actualizada!
                  </div>
                )}
              </div>

              {/* Convenience Live Stopwatch Tool */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Timer className="w-4 h-4 text-cyan-400" /> Cronómetro Manual Digital de Respaldo
                  </span>
                  <p className="text-[10px] text-slate-400">Útil para cronometrar en vivo desde el navegador si no cuentas con cronómetro físico</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-xl text-white">
                    {millisecondsToTimeString(swElapsedMs)}
                  </span>

                  <button
                    onClick={handleStartStopwatch}
                    className={`p-2 rounded-lg font-bold text-xs transition cursor-pointer ${
                      swRunning ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {swRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={handleResetStopwatch}
                    className="p-2 rounded-lg bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleUseStopwatchTime}
                    disabled={swElapsedMs === 0}
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold text-xs hover:bg-cyan-900 transition disabled:opacity-40 cursor-pointer"
                  >
                    Transferir
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              Selecciona un GIT para iniciar el cronometraje.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
