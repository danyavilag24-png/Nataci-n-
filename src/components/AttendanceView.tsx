import React, { useState } from 'react';
import { AttendanceStatus, GIT } from '../types/swimControl';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  Clock, 
  UserX, 
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';

interface AttendanceViewProps {
  gits: GIT[];
  onUpdateAttendance: (gitId: string, swimmerId: string, status: AttendanceStatus) => void;
  canEdit: boolean;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  gits,
  onUpdateAttendance,
  canEdit,
}) => {
  const [selectedGitId, setSelectedGitId] = useState<string>(gits[0]?.id || '');

  const activeGit = gits.find((g) => g.id === selectedGitId) || gits[0];

  // Overall statistics
  let totalAssigned = 0;
  let totalPresent = 0;
  let totalPending = 0;
  let totalNS = 0;

  gits.forEach((g) => {
    g.lanes.forEach((l) => {
      totalAssigned++;
      if (l.attendance === 'presente') totalPresent++;
      else if (l.attendance === 'ns') totalNS++;
      else totalPending++;
    });
  });

  return (
    <div className="space-y-6">
      {/* Header and KPI Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-emerald-400" />
            Pase de Asistencia Oficial (Oficina Mayor)
          </h2>
          <p className="text-xs text-slate-400">
            Control de nadadores por GIT antes de entrar a carril. El estado <strong className="text-rose-400">NS</strong> bloquea la captura en Cronos y clasifica automáticamente sin lugar.
          </p>
        </div>

        {/* Global Attendance Counters */}
        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="block text-[10px] text-slate-400">Presentes</span>
            <span className="font-black text-emerald-400 text-sm">{totalPresent}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="block text-[10px] text-slate-400">Pendientes</span>
            <span className="font-black text-amber-400 text-sm">{totalPending}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="block text-[10px] text-slate-400">No se presentó</span>
            <span className="font-black text-rose-400 text-sm">{totalNS}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* GITs list selector */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
            Seleccionar GIT ({gits.length})
          </p>
          {gits.map((g) => {
            const isSelected = (activeGit?.id === g.id);
            const presentInThisGit = g.lanes.filter((l) => l.attendance === 'presente').length;
            const nsInThisGit = g.lanes.filter((l) => l.attendance === 'ns').length;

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
                    {g.gitName} • Día {g.day}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-emerald-400 font-bold">{presentInThisGit}✓</span>
                    {nsInThisGit > 0 && <span className="text-rose-400 font-bold">{nsInThisGit}NS</span>}
                  </div>
                </div>
                <p className="text-xs font-semibold text-white mt-1 truncate">{g.styleName}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>{g.lanes.length} nadadores</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected GIT Roll Call Sheet */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
          {activeGit ? (
            <>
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
                    Día {activeGit.day} • Categoría {activeGit.gender} • Rango: {activeGit.ageRange}
                  </p>
                </div>

                {/* Mark all present shortcut */}
                {canEdit && (
                  <button
                    onClick={() => {
                      activeGit.lanes.forEach((l) => {
                        onUpdateAttendance(activeGit.id, l.swimmerId, 'presente');
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-300 text-xs font-bold transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Marcar Todos Presentes
                  </button>
                )}
              </div>

              {/* Lane Attendance Rows */}
              <div className="space-y-3">
                {activeGit.lanes.map((lane) => {
                  const isProf = lane.swimmerType === 'profesor';

                  return (
                    <div
                      key={lane.lane}
                      className={`p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        lane.attendance === 'ns'
                          ? 'bg-rose-950/20 border-rose-900/60'
                          : lane.attendance === 'presente'
                          ? 'bg-emerald-950/20 border-emerald-900/60'
                          : isProf
                          ? 'bg-blue-950/40 border-blue-600/70'
                          : 'bg-slate-800/60 border-slate-700/60'
                      }`}
                    >
                      {/* Lane & Swimmer info */}
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black font-mono text-sm ${
                          lane.lane === 3 || lane.lane === 4
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'bg-slate-800 text-slate-200 border border-slate-700'
                        }`}>
                          C{lane.lane}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`font-bold text-sm ${isProf ? 'text-blue-100' : 'text-white'}`}>
                              {lane.swimmerName}
                            </span>
                            {isProf && (
                              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-blue-900 text-blue-100 border border-blue-400">
                                PROFESOR
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span>{lane.age} años</span>
                            <span>•</span>
                            <span className="capitalize">{lane.gender}</span>
                            <span>•</span>
                            <span>Inscripción: <strong className="font-mono text-cyan-400">{lane.entryTime}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Attendance Buttons: Pendiente, Presente, NS */}
                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        <button
                          disabled={!canEdit}
                          onClick={() => onUpdateAttendance(activeGit.id, lane.swimmerId, 'pendiente')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                            lane.attendance === 'pendiente'
                              ? 'bg-amber-500 text-slate-950 shadow-sm'
                              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          Pendiente
                        </button>

                        <button
                          disabled={!canEdit}
                          onClick={() => onUpdateAttendance(activeGit.id, lane.swimmerId, 'presente')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                            lane.attendance === 'presente'
                              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                              : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Presente
                        </button>

                        <button
                          disabled={!canEdit}
                          onClick={() => onUpdateAttendance(activeGit.id, lane.swimmerId, 'ns')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                            lane.attendance === 'ns'
                              ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/30'
                              : 'bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700'
                          }`}
                        >
                          <UserX className="w-3.5 h-3.5" />
                          NS (No Asistió)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-14 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 space-y-2">
              <ClipboardCheck className="w-8 h-8 mx-auto text-cyan-400" />
              <p className="font-bold text-white text-sm">
                {gits.length === 0 ? 'Base de Datos Limpia: 0 Series Programadas' : 'Selecciona un GIT para pasar lista'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {gits.length === 0 ? 'Registra participantes con sus respectivos estilos (Crol, Dorso, Pecho, Mariposa, etc.) para habilitar el pase de lista.' : 'Usa la lista de la izquierda para escoger el GIT correspondiente.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
