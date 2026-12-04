import React, { useState } from 'react';
import { PastCompetition, Swimmer, GIT, HistoricalSwimmerRecord } from '../types/swimControl';
import { 
  History, 
  Calendar, 
  Trophy, 
  Clock, 
  Search, 
  Archive, 
  Sparkles, 
  ChevronRight, 
  ChevronDown, 
  UserCheck, 
  TrendingUp, 
  Layers, 
  X, 
  Plus, 
  FileText, 
  CheckCircle2, 
  Award,
  Waves
} from 'lucide-react';

interface HistoryCompetitionsViewProps {
  pastCompetitions: PastCompetition[];
  onArchiveCurrentMeet: (name: string, type: 'competencia' | 'chequeo', notes?: string) => void;
  onAddPastCompetition: (newMeet: PastCompetition) => void;
  currentSwimmers: Swimmer[];
  currentGits: GIT[];
  currentMeetName: string;
  athleteHistory: HistoricalSwimmerRecord[];
  canEdit: boolean;
}

export const HistoryCompetitionsView: React.FC<HistoryCompetitionsViewProps> = ({
  pastCompetitions,
  onArchiveCurrentMeet,
  onAddPastCompetition,
  currentSwimmers,
  currentGits,
  currentMeetName,
  athleteHistory,
  canEdit,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'competencia' | 'chequeo'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'competencias' | 'evolucion'>('competencias');

  // Archive Current Modal State
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [archiveName, setArchiveName] = useState(currentMeetName || 'Chequeo de Tiempos');
  const [archiveType, setArchiveType] = useState<'competencia' | 'chequeo'>('chequeo');
  const [archiveNotes, setArchiveNotes] = useState('');

  // Selected Competition detail view
  const [selectedComp, setSelectedComp] = useState<PastCompetition | null>(null);

  // Swimmer progression search
  const [progressionSearch, setProgressionSearch] = useState('');

  const filteredCompetitions = pastCompetitions.filter((comp) => {
    const matchesFilter = filterType === 'all' || comp.type === filterType;
    const matchesSearch = comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          comp.poolName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleExecuteArchive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!archiveName.trim()) return;
    onArchiveCurrentMeet(archiveName.trim(), archiveType, archiveNotes.trim());
    setIsArchiveModalOpen(false);
    setArchiveNotes('');
  };

  // Filtered athlete historical progression
  const filteredAthletes = athleteHistory.filter((ath) => {
    return ath.fullName.toLowerCase().includes(progressionSearch.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-indigo-800/60 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/40">
              <History className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-xl sm:text-2xl tracking-wide text-white">
                  Historial de Competencias y Chequeos Anteriores
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-200 border border-indigo-700">
                  {pastCompetitions.length} Eventos Guardados
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Consulta los tiempos registrados en torneos y evaluaciones previas. Al registrar atletas en un nuevo chequeo, el sistema <strong>carga sus últimos tiempos en automático</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <button
                onClick={() => {
                  setArchiveName(currentMeetName || 'Chequeo de Tiempos');
                  setIsArchiveModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-xs sm:text-sm text-white shadow-lg shadow-indigo-600/30 transition cursor-pointer"
                title="Archivar la competencia o chequeo actual con todos sus resultados"
              >
                <Archive className="w-4 h-4" /> Archivar Competencia Actual
              </button>
            )}
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-indigo-900/60 text-xs">
          <button
            onClick={() => setActiveTab('competencias')}
            className={`px-4 py-2 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'competencias'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" /> Competencias y Chequeos ({pastCompetitions.length})
          </button>
          <button
            onClick={() => setActiveTab('evolucion')}
            className={`px-4 py-2 rounded-xl font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'evolucion'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" /> Evolución y Memoria de Tiempos ({athleteHistory.length} Atletas)
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: LISTADO DE COMPETENCIAS Y CHEQUEOS */}
      {/* ========================================================= */}
      {activeTab === 'competencias' && (
        <div className="space-y-6">
          {/* Filters & Search */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por nombre de competencia, chequeo o sede..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Todos ({pastCompetitions.length})
              </button>
              <button
                onClick={() => setFilterType('chequeo')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'chequeo' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Chequeos de Tiempos ({pastCompetitions.filter((c) => c.type === 'chequeo').length})
              </button>
              <button
                onClick={() => setFilterType('competencia')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  filterType === 'competencia' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Torneos Oficiales ({pastCompetitions.filter((c) => c.type === 'competencia').length})
              </button>
            </div>
          </div>

          {/* Competitions Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredCompetitions.map((comp) => {
              const isChequeo = comp.type === 'chequeo';

              return (
                <div
                  key={comp.id}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-700/80 rounded-2xl p-5 shadow-lg space-y-4 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                          isChequeo 
                            ? 'bg-purple-950 text-purple-200 border border-purple-800' 
                            : 'bg-cyan-950 text-cyan-200 border border-cyan-800'
                        }`}>
                          {isChequeo ? '⏱️ Chequeo Técnico' : '🏆 Torneo Oficial'}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" /> {comp.date}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-white mt-1.5 leading-snug">
                        {comp.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Waves className="w-3.5 h-3.5 text-cyan-400" /> {comp.poolName}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedComp(comp)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600 hover:text-white text-indigo-300 font-bold text-xs border border-slate-700 transition flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>Ver Detalles</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Summary Metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Inscritos</span>
                      <span className="text-base font-black text-white mt-0.5 block">{comp.totalParticipants}</span>
                      <span className="text-[9px] text-blue-300 block">{comp.professorsCount} Profesores</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Series / GITs</span>
                      <span className="text-base font-black text-cyan-400 mt-0.5 block">{comp.totalGits}</span>
                      <span className="text-[9px] text-slate-500 block">6 Carriles</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Tiempos Registrados</span>
                      <span className="text-base font-black text-emerald-400 mt-0.5 block">{comp.recordedTimesCount}</span>
                      <span className="text-[9px] text-slate-500 block">Oficiales</span>
                    </div>
                  </div>

                  {/* Best Times Snapshot */}
                  {comp.summaryBestTimes && comp.summaryBestTimes.length > 0 && (
                    <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 space-y-2">
                      <p className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        Mejores Marcas Registradas en este Evento:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {comp.summaryBestTimes.slice(0, 4).map((best, bIdx) => (
                          <div key={bIdx} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]">
                            <div className="truncate mr-2">
                              <span className="font-semibold text-slate-200 block truncate">{best.swimmerName}</span>
                              <span className="text-[10px] text-slate-400">{best.styleName}</span>
                            </div>
                            <span className="font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800 shrink-0">
                              {best.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {comp.notes && (
                    <p className="text-[11px] text-slate-400 italic bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                      "{comp.notes}"
                    </p>
                  )}
                </div>
              );
            })}

            {filteredCompetitions.length === 0 && (
              <div className="col-span-full text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 space-y-2">
                <History className="w-10 h-10 text-indigo-400/60 mx-auto" />
                <h4 className="font-bold text-white text-base">Sin eventos encontrados</h4>
                <p className="text-xs text-slate-500">
                  No se encontraron competencias o chequeos con el filtro seleccionado.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: EVOLUCIÓN Y MEMORIA DE TIEMPOS DE ATLETAS */}
      {/* ========================================================= */}
      {activeTab === 'evolucion' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar nadador para ver su memoria histórica de tiempos..."
                value={progressionSearch}
                onChange={(e) => setProgressionSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-semibold px-2">
              Mostrando {filteredAthletes.length} nadadores con memoria de tiempos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAthletes.map((ath) => {
              const isProf = ath.type === 'profesor';

              return (
                <div
                  key={ath.id}
                  className={`border rounded-2xl p-5 shadow-sm space-y-3 transition ${
                    isProf
                      ? 'bg-blue-950/40 border-blue-600/70'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-black text-base ${isProf ? 'text-blue-100' : 'text-white'}`}>
                          {ath.fullName}
                        </span>
                        {isProf && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-blue-900 text-blue-100 border border-blue-500">
                            PROFESOR
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {ath.age} años • {ath.gender === 'mujer' ? 'Femenil' : 'Varonil'} • Último chequeo: <strong className="text-indigo-300">{ath.lastMeetName || 'Evaluación previa'}</strong> ({ath.lastMeetDate})
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                      ⚡ Auto-Tiempos
                    </span>
                  </div>

                  {/* Best Recorded Times Catalog */}
                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] font-bold text-slate-300 block mb-2">
                      Últimos Tiempos que se Cargarán en Automático:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(ath.bestTimes).map(([styleId, time]) => (
                        <div
                          key={styleId}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs flex items-center gap-2"
                        >
                          <span className="text-slate-400 capitalize font-medium">{styleId.replace('_', ' ')}:</span>
                          <span className="font-mono font-black text-cyan-400">{time}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Historical entries */}
                  {ath.history && ath.history.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">Historial de registros:</span>
                      <ul className="mt-1 space-y-1">
                        {ath.history.map((h, hIdx) => (
                          <li key={hIdx} className="flex items-center justify-between">
                            <span>{h.date} • {h.meetName} ({h.styleName})</span>
                            <span className="font-mono font-bold text-indigo-300">{h.officialTime}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ARCHIVAR COMPETENCIA ACTUAL */}
      {/* ========================================================= */}
      {isArchiveModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Archive className="w-5 h-5 text-indigo-400" />
                Archivar Competencia / Chequeo Actual
              </h3>
              <button
                onClick={() => setIsArchiveModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteArchive} className="space-y-4 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-indigo-950/50 border border-indigo-800/60 text-indigo-200 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-white">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Resumen de lo que se guardará en el Historial:
                </p>
                <p>• {currentSwimmers.length} participantes ({currentSwimmers.filter(s => s.type === 'profesor').length} profesores).</p>
                <p>• {currentGits.length} series oficiales (GITs) de 6 carriles.</p>
                <p>• Todos los tiempos oficiales quedarán vinculados a cada atleta para <strong>autocompletado en el siguiente chequeo</strong>.</p>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre Oficial del Evento</label>
                <input
                  type="text"
                  required
                  value={archiveName}
                  onChange={(e) => setArchiveName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Ej. 2do Chequeo Técnico de Velocidad 2026"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Tipo de Evento</label>
                <select
                  value={archiveType}
                  onChange={(e) => setArchiveType(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="chequeo">⏱️ Chequeo Técnico de Tiempos y Marcas</option>
                  <option value="competencia">🏆 Competencia Oficial Federada (2 Días)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Notas u Observaciones del Torneo</label>
                <textarea
                  value={archiveNotes}
                  onChange={(e) => setArchiveNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Comentarios sobre el rendimiento, jueces, clima o incidencias..."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsArchiveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs text-slate-300 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-xs text-white shadow-md transition cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirmar y Guardar en Historial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DETALLES DE COMPETENCIA HISTÓRICA */}
      {/* ========================================================= */}
      {selectedComp && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                  Detalles del Evento Histórico
                </span>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  {selectedComp.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedComp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Fecha</span>
                <span className="font-bold text-white text-xs">{selectedComp.date}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Tipo</span>
                <span className="font-bold text-indigo-300 capitalize text-xs">{selectedComp.type}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Participantes</span>
                <span className="font-bold text-white text-xs">{selectedComp.totalParticipants}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Tiempos Capturados</span>
                <span className="font-bold text-emerald-400 text-xs">{selectedComp.recordedTimesCount}</span>
              </div>
            </div>

            {/* Best Times of this meet */}
            <div className="space-y-2">
              <h4 className="font-bold text-sm text-slate-200 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" /> Mejores Marcas Registradas en este Torneo:
              </h4>
              <div className="divide-y divide-slate-800 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                {selectedComp.summaryBestTimes.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{item.swimmerName}</p>
                      <p className="text-[10px] text-slate-400">{item.styleName} • {item.category || 'Categoría Oficial'}</p>
                    </div>
                    <span className="font-mono font-black text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded border border-cyan-800 text-sm">
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {selectedComp.notes && (
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300">
                <strong className="text-white block mb-1">Notas Oficiales:</strong>
                {selectedComp.notes}
              </div>
            )}

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedComp(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
              >
                Cerrar Ventana
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
