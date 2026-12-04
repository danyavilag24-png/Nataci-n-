import React, { useState } from 'react';
import { GIT } from '../types/swimControl';
import { calculateGitRanks } from '../utils/swimMeetEngine';
import { 
  Trophy, 
  Medal, 
  Award, 
  Calendar, 
  Search, 
  Printer, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface ResultsViewProps {
  gits: GIT[];
}

export const ResultsView: React.FC<ResultsViewProps> = ({ gits }) => {
  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);
  const [selectedGitId, setSelectedGitId] = useState<string>(
    gits.find((g) => g.day === 1)?.id || gits[0]?.id || ''
  );

  const activeGit = gits.find((g) => g.id === selectedGitId) || gits[0];

  // Calculate official ranks
  const rankedLanes = activeGit ? calculateGitRanks(activeGit.lanes) : [];

  // Sort by rank (1, 2, 3...) then NS/pending at bottom
  const sortedRanks = [...rankedLanes].sort((a, b) => {
    const rankA = a.rank ?? null;
    const rankB = b.rank ?? null;
    if (rankA !== null && rankB !== null) return rankA - rankB;
    if (rankA !== null) return -1;
    if (rankB !== null) return 1;
    return a.lane - b.lane;
  });

  return (
    <div className="space-y-6">
      {/* Header and Day Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            Clasificación Oficial y Resultados por GIT
          </h2>
          <p className="text-xs text-slate-400">
            El menor tiempo oficial obtiene el 1.º lugar. Los participantes con <strong className="text-rose-400">NS</strong> no reciben posición.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedDay(1);
              const firstDay1 = gits.find((g) => g.day === 1);
              if (firstDay1) setSelectedGitId(firstDay1.id);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedDay === 1
                ? 'bg-cyan-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            DÍA 1
          </button>
          <button
            onClick={() => {
              setSelectedDay(2);
              const firstDay2 = gits.find((g) => g.day === 2);
              if (firstDay2) setSelectedGitId(firstDay2.id);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              selectedDay === 2
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            DÍA 2
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* GIT List for the selected day */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
            GITs Día {selectedDay} ({gits.filter((g) => g.day === selectedDay).length})
          </p>
          {gits
            .filter((g) => g.day === selectedDay)
            .map((g) => {
              const isSelected = activeGit?.id === g.id;
              const hasTimes = g.lanes.some((l) => l.officialTime && l.officialTime !== '00:00.00');

              return (
                <button
                  key={g.id}
                  onClick={() => setSelectedGitId(g.id)}
                  className={`w-full text-left p-3 rounded-xl transition cursor-pointer border ${
                    isSelected
                      ? 'bg-amber-950/40 border-amber-500 shadow-sm'
                      : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs font-black ${isSelected ? 'text-amber-300' : 'text-slate-300'}`}>
                      {g.gitName}
                    </span>
                    {hasTimes && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                        Resultados ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-white mt-1 truncate">{g.styleName}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>{g.gender} • {g.ageRange}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </button>
              );
            })}
        </div>

        {/* Official Rankings Table */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          {activeGit ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-black text-xs">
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
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    6 Carriles
                  </span>
                </div>
              </div>

              {/* Podium Highlight */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[1, 2, 3].map((pos) => {
                  const medalist = sortedRanks.find((r) => r.rank === pos);
                  const isProf = medalist?.swimmerType === 'profesor';

                  return (
                    <div
                      key={pos}
                      className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                        pos === 1
                          ? 'bg-amber-950/40 border-amber-500 ring-1 ring-amber-500/40'
                          : pos === 2
                          ? 'bg-slate-800/80 border-slate-400'
                          : 'bg-amber-950/20 border-amber-700'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                        pos === 1
                          ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                          : pos === 2
                          ? 'bg-slate-300 text-slate-950'
                          : 'bg-amber-700 text-amber-100'
                      }`}>
                        {pos}º
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          {pos === 1 ? '1.er Lugar' : pos === 2 ? '2.º Lugar' : '3.er Lugar'}
                        </span>
                        {medalist ? (
                          <>
                            <p className={`font-bold text-xs truncate ${isProf ? 'text-blue-300' : 'text-white'}`}>
                              {medalist.swimmerName}
                            </p>
                            <span className="text-[11px] font-mono font-bold text-cyan-400 block mt-0.5">
                              {medalist.officialTime} (Carril {medalist.lane})
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-500 italic">Por definir</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Exact Specification Table */}
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Lugar</th>
                      <th className="py-3 px-4">Carril</th>
                      <th className="py-3 px-4">Participante</th>
                      <th className="py-3 px-4">Tipo</th>
                      <th className="py-3 px-4">Tiempo Inscripción</th>
                      <th className="py-3 px-4 text-right">Tiempo Oficial</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {sortedRanks.map((item) => {
                      const isProf = item.swimmerType === 'profesor';
                      const isNS = item.isNS || item.attendance === 'ns';

                      return (
                        <tr
                          key={item.lane}
                          className={`transition ${
                            isProf
                              ? 'bg-blue-950/40 hover:bg-blue-950/70 border-l-4 border-l-blue-600'
                              : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="py-3 px-4 font-black">
                            {item.rank ? (
                              <span className={`px-2 py-0.5 rounded text-xs font-mono ${
                                item.rank === 1
                                  ? 'bg-amber-400 text-slate-950 font-black'
                                  : item.rank === 2
                                  ? 'bg-slate-300 text-slate-950 font-black'
                                  : item.rank === 3
                                  ? 'bg-amber-700 text-white font-black'
                                  : 'text-slate-300'
                              }`}>
                                {item.rank}.º
                              </span>
                            ) : (
                              <span className="text-slate-500 font-mono">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-300">
                            Carril {item.lane}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`font-bold ${isProf ? 'text-blue-100' : 'text-white'}`}>
                                {item.swimmerName}
                              </span>
                              {isProf && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                                  PROFESOR
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400">{item.age} años • {item.gender}</span>
                          </td>
                          <td className="py-3 px-4">
                            {isProf ? (
                              <span className="px-2 py-0.5 rounded bg-blue-900 text-blue-100 font-bold text-[10px] border border-blue-400">
                                Profesor
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] border border-slate-700">
                                Competidor
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400">
                            {item.entryTime}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-sm">
                            {item.officialTime && item.officialTime !== '00:00.00' ? (
                              <span className="text-cyan-400 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800">
                                {item.officialTime}
                              </span>
                            ) : isNS ? (
                              <span className="text-rose-400 bg-rose-950/70 px-2 py-0.5 rounded border border-rose-800 font-bold">
                                NS
                              </span>
                            ) : (
                              <span className="text-slate-500 font-normal italic text-xs">Pendiente de crono</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center py-14 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 space-y-2">
              <Trophy className="w-8 h-8 mx-auto text-amber-400" />
              <p className="font-bold text-white text-sm">
                {gits.length === 0 ? 'Base de Datos Limpia: 0 Tiempos y Resultados' : 'Selecciona un GIT para consultar los resultados'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {gits.length === 0 ? 'Todos los tiempos y competidores anteriores fueron limpiados. Los incisos oficiales (Crol, Dorso, Pecho, Mariposa) están listos.' : 'Usa el menú de la izquierda para seleccionar la prueba.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
