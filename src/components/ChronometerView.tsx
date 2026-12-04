import React, { useState, useEffect, useRef } from 'react';
import { GIT, UserAccount } from '../types/swimControl';
import { formatTimeInput, millisecondsToTimeString } from '../utils/swimMeetEngine';
import { 
  Timer, 
  Save, 
  UserX, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  Award,
  ChevronRight,
  Layers
} from 'lucide-react';

interface ChronometerViewProps {
  currentUser: UserAccount;
  gits: GIT[];
  onSaveOfficialTime: (gitId: string, laneNumber: number, timeStr: string, isNS: boolean) => void;
  canOperateAllLanes: boolean; // true if admin
}

export const ChronometerView: React.FC<ChronometerViewProps> = ({
  currentUser,
  gits,
  onSaveOfficialTime,
  canOperateAllLanes,
}) => {
  // Determine assigned lane strictly: if user has an assigned lane, they cannot change it
  const isCronoRole = !!currentUser.lane;
  const [adminSelectedLane, setAdminSelectedLane] = useState<number>(currentUser.lane || 1);
  const activeLane = isCronoRole ? currentUser.lane! : adminSelectedLane;
  const [selectedGitId, setSelectedGitId] = useState<string>(gits[0]?.id || '');

  // Input time buffer for mask
  const [timeDigits, setTimeDigits] = useState<string>('');
  const [isSavedSuccess, setIsSavedSuccess] = useState(false);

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

  // Current selected GIT & Swimmer in active lane
  const activeGit = gits.find((g) => g.id === selectedGitId) || gits[0];
  const laneAssignment = activeGit?.lanes.find((l) => l.lane === activeLane);

  // Sync buffer when laneAssignment changes
  useEffect(() => {
    if (laneAssignment?.officialTime && laneAssignment.officialTime !== '00:00.00') {
      setTimeDigits(laneAssignment.officialTime);
    } else {
      setTimeDigits('');
    }
    setIsSavedSuccess(false);
  }, [laneAssignment, selectedGitId, activeLane]);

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
    setTimeDigits(formatted);
  };

  // Mask formatting
  const formattedDisplayTime = formatTimeInput(timeDigits);

  const handleDigitsInput = (val: string) => {
    // Keep only numbers
    const cleaned = val.replace(/\D/g, '');
    setTimeDigits(cleaned);
  };

  const handleSave = () => {
    if (!activeGit) return;
    onSaveOfficialTime(activeGit.id, activeLane, formattedDisplayTime, false);
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  const handleMarkNS = () => {
    if (!activeGit) return;
    onSaveOfficialTime(activeGit.id, activeLane, '', true);
    setIsSavedSuccess(true);
    setTimeout(() => setIsSavedSuccess(false), 3000);
  };

  const isProf = laneAssignment?.swimmerType === 'profesor';

  return (
    <div className="space-y-6">
      {/* Header and Lane Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: GIT Selector */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
            Seleccionar GIT / Prueba ({gits.length})
          </p>
          {gits.map((g) => {
            const isSelected = activeGit?.id === g.id;
            const thisLane = g.lanes.find((l) => l.lane === activeLane);
            const hasTime = !!thisLane?.officialTime && thisLane.officialTime !== '00:00.00';
            const isNS = thisLane?.isNS || thisLane?.attendance === 'ns';

            return (
              <button
                key={g.id}
                onClick={() => setSelectedGitId(g.id)}
                className={`w-full text-left p-3 rounded-xl transition cursor-pointer border ${
                  isSelected
                    ? 'bg-cyan-950/80 border-cyan-500 shadow-sm'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-xs font-black ${isSelected ? 'text-cyan-300' : 'text-slate-300'}`}>
                    {g.gitName}
                  </span>
                  <div>
                    {hasTime ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {thisLane?.officialTime}
                      </span>
                    ) : isNS ? (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                        NS
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500">Pendiente</span>
                    )}
                  </div>
                </div>
                <p className="text-xs font-semibold text-white mt-1 truncate">{g.styleName}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>Día {g.day} • {g.gender}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Column: Big Time Pad and Swimmer Card */}
        <div className="lg:col-span-2 space-y-6">
          {activeGit ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
              {/* Event Header info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-cyan-600 text-white font-mono font-black text-xs">
                      {activeGit.gitName}
                    </span>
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
                  isProf
                    ? 'bg-blue-950/80 border-blue-500 shadow-md ring-1 ring-blue-500/50'
                    : 'bg-slate-800/80 border-slate-700'
                }`}>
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
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center text-slate-400 text-xs">
                  El Carril {activeLane} no tiene nadador asignado en este GIT.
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
                      onClick={() => setTimeDigits((prev) => prev + num)}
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

                {isSavedSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 animate-pulse">
                    <CheckCircle2 className="w-4 h-4" />
                    ¡Resultado guardado correctamente en la base de datos!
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
