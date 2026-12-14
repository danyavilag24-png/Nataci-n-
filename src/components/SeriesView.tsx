import React, { useState, useMemo } from 'react';
import { GIT, GitLaneAssignment, Swimmer } from '../types/swimControl';
import {
  LiveLaneChangeNotice,
  findFirstFreeLane,
  getOrderedGits,
} from '../utils/gitSequenceRules';
import { 
  Layers, 
  Sparkles, 
  RefreshCw, 
  Calendar, 
  ArrowRightLeft, 
  CheckCircle2,
  Trash2,
  Radio,
  X
} from 'lucide-react';

interface SeriesViewProps {
  gits: GIT[];
  useSpecialGitInterleaved: boolean;
  onToggleSpecialInterleaved: (enabled: boolean) => void;
  onRegenerateGits: () => void;
  onMoveSwimmer: (swimmerId: string, sourceGitId: string, targetGitId: string, targetLane: number) => void;
  onConsolidateGit?: (sourceGitId: string, targetGitId: string) => void;
  activeMeetGitId?: string;
  liveLaneChange?: LiveLaneChangeNotice | null;
  onDismissLiveLaneChange?: () => void;
  canEdit: boolean;
  swimmers: Swimmer[];
}

export const SeriesView: React.FC<SeriesViewProps> = ({
  gits,
  useSpecialGitInterleaved,
  onToggleSpecialInterleaved,
  onRegenerateGits,
  onMoveSwimmer,
  onConsolidateGit,
  activeMeetGitId,
  liveLaneChange,
  onDismissLiveLaneChange,
  canEdit,
}) => {
  const orderedGits = useMemo(() => getOrderedGits(gits), [gits]);
  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);
  const [selectedStyleFilter, setSelectedStyleFilter] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [moveModal, setMoveModal] = useState<{
    swimmerId: string;
    swimmerName: string;
    sourceGitId: string;
    currentLane: number;
  } | null>(null);

  const [targetGitId, setTargetGitId] = useState('');
  const [targetLane, setTargetLane] = useState(1);

  // Filter GITs by Day, Style, and Category (strict sequential order)
  const filteredGits = orderedGits.filter((g) => {
    if (g.day !== selectedDay) return false;
    if (selectedStyleFilter !== 'all' && !g.styleName.toLowerCase().includes(selectedStyleFilter.toLowerCase())) {
      return false;
    }
    if (selectedCategoryFilter !== 'all') {
      const cat = g.categoryName || g.ageRange;
      if (!cat.toLowerCase().includes(selectedCategoryFilter.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  // Unique styles and categories for filter
  const dayGits = orderedGits.filter((g) => g.day === selectedDay);
  const availableStyles = Array.from(new Set(dayGits.map((g) => g.styleName)));
  const availableCategories = Array.from(new Set(dayGits.map((g) => g.categoryName || g.ageRange).filter(Boolean)));

  const handleOpenMove = (swimmer: GitLaneAssignment, gitId: string) => {
    setMoveModal({
      swimmerId: swimmer.swimmerId,
      swimmerName: swimmer.swimmerName,
      sourceGitId: gitId,
      currentLane: swimmer.lane,
    });
    setTargetGitId(gitId);
    setTargetLane(swimmer.lane);
  };

  const handleChangeTargetGit = (nextGitId: string) => {
    setTargetGitId(nextGitId);
    const nextGit = orderedGits.find((g) => g.id === nextGitId);
    if (nextGit && moveModal && nextGitId !== moveModal.sourceGitId) {
      const freeLane = findFirstFreeLane(nextGit);
      if (freeLane !== null) setTargetLane(freeLane);
    }
  };

  const selectedTargetGit = orderedGits.find((g) => g.id === targetGitId);
  const isTargetFull = Boolean(
    moveModal &&
      selectedTargetGit &&
      selectedTargetGit.id !== moveModal.sourceGitId &&
      selectedTargetGit.lanes.length >= 6
  );

  const handleExecuteMove = () => {
    if (!moveModal || !targetGitId || isTargetFull) return;
    onMoveSwimmer(moveModal.swimmerId, moveModal.sourceGitId, targetGitId, Number(targetLane));
    setMoveModal(null);
  };

  // Finds best earlier GIT on the same day with free lanes to consolidate & delete a heat (e.g. GIT 10 -> GIT 9)
  const findConsolidationTarget = (git: GIT): GIT | undefined => {
    const earlierSameDay = orderedGits
      .filter((cand) => cand.day === git.day && cand.gitNumber < git.gitNumber && cand.lanes.length < 6)
      .sort((a, b) => b.gitNumber - a.gitNumber);

    const sameStyle = earlierSameDay.find((cand) => cand.styleName === git.styleName);
    if (sameStyle) return sameStyle;

    const immediatePrev = earlierSameDay.find(
      (cand) => cand.gitNumber === git.gitNumber - 1 && git.lanes.length <= 6 - cand.lanes.length
    );
    return immediatePrev;
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-cyan-400" />
              Series y GITs Oficiales (6 Carriles)
            </h2>
            <p className="text-xs text-slate-400">
              Siembra por Día, Estilo, Sexo, Rango de Edad y Tiempo de Inscripción. Máximo 6 nadadores por GIT sin GITs huérfanos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Special Interleaved Sequence Switch */}
            <label className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 cursor-pointer transition hover:bg-slate-750">
              <input
                type="checkbox"
                checked={useSpecialGitInterleaved}
                onChange={(e) => onToggleSpecialInterleaved(e.target.checked)}
                className="w-4 h-4 text-cyan-500 rounded focus:ring-0"
              />
              <div className="text-left">
                <span className="text-xs font-bold text-white flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Usar GIT especial
                </span>
                <span className="text-[10px] text-slate-400 block">Secuencia intercalada Día 1</span>
              </div>
            </label>

            {canEdit && (
              <button
                onClick={onRegenerateGits}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reorganizar Series
              </button>
            )}
          </div>
        </div>

        {/* Day selection tabs and style filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDay(1)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedDay === 1
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>DÍA 1 (Velocidad & Especiales)</span>
            </button>
            <button
              onClick={() => setSelectedDay(2)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedDay === 2
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>DÍA 2 (Pecho, Mariposa & Finales)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Filtrar Categoría:</span>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">Todas las Categorías ({availableCategories.length})</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Filtrar Estilo:</span>
              <select
                value={selectedStyleFilter}
                onChange={(e) => setSelectedStyleFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="all">Todos los Estilos ({availableStyles.length})</option>
                {availableStyles.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Interleaved explanation note for Day 1 */}
      {selectedDay === 1 && useSpecialGitInterleaved && (
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-950/60 via-slate-900 to-cyan-950/40 border border-cyan-700/60 text-xs text-blue-200 flex items-start gap-2.5 shadow-md">
          <Sparkles className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
          <div>
            <strong className="text-cyan-300">Secuencia Intercalada por Categoría Activa:</strong>{' '}
            Para cada categoría de participantes, los eventos avanzan en el orden reglamentario:
            <div className="mt-1 font-semibold text-white flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-700 text-amber-300 text-[11px]">
                1. KIT Especial (Perrito)
              </span>
              <span>➔</span>
              <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300 text-[11px]">
                2. 50m Crol Libre
              </span>
              <span>➔</span>
              <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-700 text-amber-300 text-[11px]">
                3. KIT Especial (Patada Crol)
              </span>
              <span>➔</span>
              <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300 text-[11px]">
                4. 50m Dorso
              </span>
            </div>
            <p className="text-slate-400 text-[11px] mt-1.5">
              La cantidad de GITs se calcula dinámicamente según los participantes inscritos en esa categoría (6 carriles por heat sin series huérfanas). Al completar todos sus eventos, se avanza a la siguiente categoría y a los KITs normales sucesivamente.
            </p>
          </div>
        </div>
      )}

      {/* Live Update Confirmation Banner (Synced to Cronos) */}
      {liveLaneChange && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-950/75 border border-emerald-600/70 text-emerald-200 text-xs flex items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-emerald-100">Cambio sincronizado con Cronómetros:</strong>{' '}
              {liveLaneChange.message}
            </span>
          </div>
          {onDismissLiveLaneChange && (
            <button
              type="button"
              onClick={onDismissLiveLaneChange}
              aria-label="Cerrar notificación de cambio"
              className="p-1 text-emerald-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* GITs Cards List */}
      <div className="space-y-6">
        {filteredGits.map((git) => {
          const isCurrentActiveGit = activeMeetGitId === git.id;
          const mergeTarget = canEdit && onConsolidateGit ? findConsolidationTarget(git) : undefined;

          return (
          <div
            key={git.id}
            className={`border rounded-2xl overflow-hidden shadow-sm transition ${
              isCurrentActiveGit
                ? 'bg-slate-900 border-cyan-500/80 ring-1 ring-cyan-500/40'
                : git.isSpecial
                ? 'bg-amber-950/20 border-amber-800/80'
                : 'bg-slate-900 border-slate-800'
            }`}
          >
            {/* GIT Header */}
            <div className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b ${
              git.isSpecial ? 'bg-amber-950/40 border-amber-900/60' : 'bg-slate-950 border-slate-800'
            }`}>
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-lg font-black text-xs font-mono uppercase tracking-wider ${
                  git.isSpecial ? 'bg-amber-500 text-slate-950' : 'bg-cyan-600 text-white'
                }`}>
                  {git.gitName}
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-white">
                      {git.styleName}
                    </h3>
                    {isCurrentActiveGit && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500 text-slate-950 uppercase">
                        <Radio className="w-3 h-3" /> En Curso
                      </span>
                    )}
                    {git.isSpecial && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-900/80 text-amber-300 border border-amber-700">
                        KIT ESPECIAL
                      </span>
                    )}
                    {git.sequenceStep && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                        {git.sequenceStep}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-slate-400 mt-1">
                    <span>Categoría: <strong className="text-cyan-300 font-semibold">{git.categoryName || git.ageRange}</strong></span>
                    <span>•</span>
                    <span>Rama: <strong className="text-slate-200 capitalize">{git.gender}</strong></span>
                    <span>•</span>
                    <span>Día {git.day}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {mergeTarget && onConsolidateGit && (
                  <button
                    type="button"
                    onClick={() => onConsolidateGit(git.id, mergeTarget.id)}
                    title={`Mueve los nadadores de ${git.gitName} a los carriles libres de ${mergeTarget.gitName} y elimina ${git.gitName} si queda vacío`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/50 text-[11px] font-bold transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar y Acomodar en {mergeTarget.gitName}</span>
                  </button>
                )}
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {git.lanes.length} / 6 Carriles Asignados
                </span>
              </div>
            </div>

            {/* 6 Lanes Grid Visual */}
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                {[1, 2, 3, 4, 5, 6].map((laneNum) => {
                  const assignment = git.lanes.find((l) => l.lane === laneNum);
                  const isProf = assignment?.swimmerType === 'profesor';

                  return (
                    <div
                      key={laneNum}
                      className={`relative rounded-xl p-3 border transition flex flex-col justify-between min-h-[140px] ${
                        assignment
                          ? isProf
                            ? 'bg-blue-950/90 border-blue-500 shadow-md ring-1 ring-blue-500/50'
                            : 'bg-slate-800/80 border-slate-700'
                          : 'bg-slate-950/40 border-slate-800/60 border-dashed text-slate-600'
                      }`}
                    >
                      {/* Top Lane Badge */}
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono ${
                          assignment
                            ? laneNum === 3 || laneNum === 4
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-700 text-slate-200'
                            : 'bg-slate-900 text-slate-600'
                        }`}>
                          CARRIL {laneNum}
                        </span>

                        {isProf && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-900 text-blue-100 border border-blue-400">
                            PROFESOR
                          </span>
                        )}
                      </div>

                      {/* Swimmer Info */}
                      {assignment ? (
                        <div className="space-y-1">
                          <p className={`font-bold text-xs leading-snug line-clamp-2 ${isProf ? 'text-blue-100' : 'text-white'}`}>
                            {assignment.swimmerName}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                            <span>{assignment.age} años</span>
                            <span className="capitalize font-medium">{assignment.gender[0]}</span>
                          </div>
                          <div className="pt-1 border-t border-slate-700/50 flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 text-[10px]">Inscripción:</span>
                            <span className="font-mono font-bold text-cyan-400">{assignment.entryTime}</span>
                          </div>

                          {/* Move action for Oficina Mayor / Admin */}
                          {canEdit && (
                            <button
                              onClick={() => handleOpenMove(assignment, git.id)}
                              className="w-full mt-2 py-1 px-1.5 rounded bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                              title="Mover de GIT o carril"
                            >
                              <ArrowRightLeft className="w-3 h-3 text-cyan-400" />
                              Mover
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                          <span className="text-[11px] font-mono text-slate-600">Vacío</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          );
        })}

        {filteredGits.length === 0 && (
          <div className="text-center py-14 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 max-w-xl mx-auto space-y-3">
            <Layers className="w-10 h-10 text-cyan-400 mx-auto" />
            <h4 className="font-black text-white text-base">
              {gits.length === 0 ? 'Base de Datos Limpia: Sin Series ni Tiempos' : 'No hay GITs generados para este filtro'}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
              {gits.length === 0
                ? 'Todos los competidores y tiempos anteriores fueron limpiados. Registra participantes en Recepción u Oficina con sus respectivos estilos e incisos (Crol, Dorso, Pecho, Mariposa, Perrito, Patada) para generar los GITs automáticamente.'
                : 'Intenta seleccionar otro día o presiona "Reorganizar Series" para regenerar la siembra con los nadadores inscritos.'}
            </p>
          </div>
        )}
      </div>

      {/* Modal: Move Swimmer between GITs or change lane */}
      {moveModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
              Reasignar Participante de GIT / Carril
            </h3>

            <div className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs space-y-1">
              <p className="text-slate-400">Participante:</p>
              <p className="font-bold text-sm text-white">{moveModal.swimmerName}</p>
              <p className="text-[11px] text-cyan-400">Carril actual: {moveModal.currentLane}</p>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">GIT de Destino</label>
                <select
                  value={targetGitId}
                  onChange={(e) => handleChangeTargetGit(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                >
                  {orderedGits
                    .filter((g) => g.day === selectedDay)
                    .map((g) => {
                      const isSame = g.id === moveModal.sourceGitId;
                      const freeCount = 6 - g.lanes.length;
                      return (
                        <option key={g.id} value={g.id}>
                          {g.gitName} - {g.styleName} ({g.lanes.length}/6{!isSame ? (freeCount > 0 ? ` · ${freeCount} libre(s)` : ' · LLENO') : ' · Actual'})
                        </option>
                      );
                    })}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Carril de Destino (1 a 6)</label>
                <select
                  value={targetLane}
                  onChange={(e) => setTargetLane(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                >
                  {[1, 2, 3, 4, 5, 6].map((l) => {
                    const occ = selectedTargetGit?.lanes.find((entry) => entry.lane === l);
                    const isSelf = occ?.swimmerId === moveModal.swimmerId;
                    const suffix = isSelf
                      ? ' (Actual)'
                      : occ
                      ? selectedTargetGit?.id === moveModal.sourceGitId
                        ? ` (Intercambiar con ${occ.swimmerName.split(' ')[0]})`
                        : ` (Ocupado por ${occ.swimmerName.split(' ')[0]})`
                      : ' (Libre)';
                    return (
                      <option key={l} value={l}>
                        Carril {l}{suffix}
                      </option>
                    );
                  })}
                </select>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Si el GIT de origen queda vacío, se eliminará y renumerará automáticamente y el cronómetro destino quedará listo para guardar tiempo.
                </p>
              </div>

              {isTargetFull && (
                <p className="text-xs font-semibold text-amber-300 bg-amber-950/70 border border-amber-700 rounded-lg p-2.5">
                  {selectedTargetGit?.gitName} ya tiene los 6 carriles ocupados. Selecciona otro GIT con carriles libres.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setMoveModal(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleExecuteMove}
                disabled={isTargetFull}
                className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold text-xs shadow-md cursor-pointer disabled:cursor-not-allowed"
              >
                Confirmar Reubicación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
