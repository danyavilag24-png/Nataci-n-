import React, { useState } from 'react';
import { CompetitionConfig, GIT } from '../types/swimControl';
import { calculateGitRanks } from '../utils/swimMeetEngine';
import { downloadProgramOrResultsPdf } from '../utils/pdfGenerator';
import { FizzyDownloadButton } from './AnimatedButtons';
import { 
  FileText, 
  Printer, 
  Download, 
  Calendar, 
  Trophy, 
  Waves, 
  CheckCircle2,
  Award
} from 'lucide-react';

interface ProgramReportsViewProps {
  config: CompetitionConfig;
  gits: GIT[];
}

export const ProgramReportsView: React.FC<ProgramReportsViewProps> = ({ config, gits }) => {
  const [reportType, setReportType] = useState<'programa' | 'resultados'>('programa');
  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);

  // Filter GITs strictly for the chosen day (never mixed!)
  const dayGits = gits.filter((g) => g.day === selectedDay);

  const handlePrint = () => {
    downloadProgramOrResultsPdf({
      config,
      gits,
      selectedDay,
      reportType,
    });
  };

  const handleDownloadCsv = () => {
    const headers = ['Jornada', 'Serie', 'Prueba', 'Carril', 'Participante', 'Tipo', 'Tiempo Inscripción', 'Tiempo Oficial', 'Estado'];
    const rows: string[][] = [];
    dayGits.forEach((git) => {
      git.lanes.forEach((lane) => {
        rows.push([
          `Día ${git.day}`,
          git.gitName,
          git.styleName,
          `Carril ${lane.lane}`,
          lane.swimmerName,
          lane.swimmerType === 'profesor' ? 'Profesor' : 'Competidor',
          lane.entryTime || '00:00.00',
          lane.officialTime || '',
          lane.isNS ? 'NS' : lane.attendance,
        ]);
      });
    });

    const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `swimcontrol-${reportType}-dia${selectedDay}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Configuration & Action Bar (Hidden in Print) */}
      <div className="print:hidden bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-cyan-400" />
              Generador de Programas y Reportes Oficiales
            </h2>
            <p className="text-xs text-slate-400">
              Documentos federativos separados por jornada: <strong className="text-white">Día 1</strong> y <strong className="text-white">Día 2</strong> (sin mezclar). Listos para descargar en CSV o guardar como PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <FizzyDownloadButton
              label="Descargar CSV"
              downloadingLabel="Generando CSV"
              doneLabel="CSV descargado"
              onDownload={handleDownloadCsv}
              icon={<Download className="w-4 h-4 shrink-0 text-sky-400" />}
            />
            <FizzyDownloadButton
              label="Guardar en PDF"
              downloadingLabel="Preparando PDF"
              doneLabel="PDF listo"
              onDownload={handlePrint}
              icon={<Printer className="w-4 h-4 shrink-0 text-cyan-400" />}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Tipo de Documento:</span>
            <button
              onClick={() => setReportType('programa')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                reportType === 'programa'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Programa Oficial de Competencia
            </button>
            <button
              onClick={() => setReportType('resultados')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                reportType === 'resultados'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Reporte Oficial de Resultados
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Jornada:</span>
            <button
              onClick={() => setSelectedDay(1)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                selectedDay === 1
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              DÍA 1 (14 Nov)
            </button>
            <button
              onClick={() => setSelectedDay(2)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                selectedDay === 2
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              DÍA 2 (15 Nov)
            </button>
          </div>
        </div>
      </div>

      {/* Printable Document Container */}
      <div className="print-paper-sheet bg-white text-slate-900 rounded-2xl p-6 sm:p-10 shadow-2xl border border-slate-300 max-w-5xl mx-auto print:shadow-none print:border-none print:p-0 print:m-0">
        {/* Meet Document Header */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-blue-900 text-white flex items-center justify-center font-black text-2xl shadow">
                <Waves className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-blue-950">
                  {config.name}
                </h1>
                <p className="text-xs font-bold text-slate-600 uppercase">
                  {reportType === 'programa' ? 'PROGRAMA OFICIAL DE SERIES Y GITS' : 'REPORTE OFICIAL DE RESULTADOS Y POSICIONES'}
                </p>
                <p className="text-xs text-slate-500">
                  {config.poolName} • Alberca {config.poolLengthMeters}m (6 Carriles)
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded bg-blue-950 text-white font-mono font-bold text-xs">
                DÍA {selectedDay} EXCLUSIVO
              </span>
              <p className="text-xs font-bold text-slate-700 mt-1">
                {selectedDay === 1 ? config.day1Date : config.day2Date}
              </p>
              <p className="text-[11px] text-slate-500">
                {selectedDay === 1 ? config.day1Name : config.day2Name}
              </p>
            </div>
          </div>
        </div>

        {/* Table of Heats / GITs */}
        <div className="space-y-6">
          {dayGits.map((git, idx) => {
            const rankedLanes = calculateGitRanks(git.lanes);
            // In results mode, sort by rank; in program mode, sort by lane (1 to 6)
            const displayLanes = reportType === 'resultados'
              ? [...rankedLanes].sort((a, b) => {
                  const rankA = a.rank ?? null;
                  const rankB = b.rank ?? null;
                  if (rankA !== null && rankB !== null) return rankA - rankB;
                  if (rankA !== null) return -1;
                  if (rankB !== null) return 1;
                  return a.lane - b.lane;
                })
              : [...git.lanes].sort((a, b) => a.lane - b.lane);

            return (
              <div key={git.id} className="border border-slate-300 rounded-lg overflow-hidden break-inside-avoid">
                {/* GIT Header */}
                <div className="bg-slate-100 border-b border-slate-300 px-4 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-blue-900 text-white">
                      {git.gitName}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900">
                      {git.styleName}
                    </span>
                    {git.isSpecial && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                        Prueba Especial Intercalada
                      </span>
                    )}
                  </div>

                  <div className="text-xs font-medium text-slate-600">
                    Rama: <strong className="capitalize">{git.gender}</strong> • Rango: <strong>{git.ageRange}</strong>
                  </div>
                </div>

                {/* Swimmers Table */}
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      {reportType === 'resultados' && <th className="py-2 px-3 w-16 whitespace-nowrap">Lugar</th>}
                      <th className="py-2 px-3 w-24 whitespace-nowrap">Carril</th>
                      <th className="py-2 px-3">Participante</th>
                      <th className="py-2 px-3 w-16">Edad</th>
                      <th className="py-2 px-3 w-28">Tipo</th>
                      <th className="py-2 px-3 w-28">Tiempo Inscripción</th>
                      {reportType === 'resultados' && <th className="py-2 px-3 w-28 text-right">Tiempo Oficial</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-sans">
                    {displayLanes.map((lane) => {
                      const isProf = lane.swimmerType === 'profesor';
                      const isNS = lane.isNS || lane.attendance === 'ns';

                      return (
                        <tr
                          key={lane.lane}
                          className={isProf ? 'bg-blue-50 font-semibold' : 'hover:bg-slate-50'}
                        >
                          {reportType === 'resultados' && (
                            <td className="py-2 px-3 font-black">
                              {lane.rank ? (
                                <span className={`px-1.5 py-0.5 rounded text-xs ${
                                  lane.rank === 1 ? 'bg-amber-300 text-amber-950 font-black' :
                                  lane.rank === 2 ? 'bg-slate-200 text-slate-900 font-black' :
                                  lane.rank === 3 ? 'bg-amber-200 text-amber-950 font-black' : ''
                                }`}>
                                  {lane.rank}º
                                </span>
                              ) : (
                                <span className="text-slate-400 font-mono">—</span>
                              )}
                            </td>
                          )}

                          <td className="py-2 px-3 font-mono font-bold text-slate-800">
                            Carril {lane.lane}
                          </td>

                          <td className="py-2 px-3">
                            <span className={isProf ? 'text-blue-900 font-bold' : 'text-slate-900 font-semibold'}>
                              {lane.swimmerName}
                            </span>
                          </td>

                          <td className="py-2 px-3 text-slate-600">
                            {lane.age}
                          </td>

                          <td className="py-2 px-3">
                            {isProf ? (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-blue-900 text-white">
                                PROFESOR
                              </span>
                            ) : (
                              <span className="text-slate-600 text-[11px]">
                                Competidor
                              </span>
                            )}
                          </td>

                          <td className="py-2 px-3 font-mono font-semibold text-slate-700">
                            {lane.entryTime}
                          </td>

                          {reportType === 'resultados' && (
                            <td className="py-2 px-3 text-right font-mono font-bold">
                              {lane.officialTime && lane.officialTime !== '00:00.00' ? (
                                <span className="text-blue-900 font-black">{lane.officialTime}</span>
                              ) : isNS ? (
                                <span className="text-rose-600 font-black">NS</span>
                              ) : (
                                <span className="text-slate-400 italic font-normal text-[11px]">Pendiente</span>
                              )}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Footer & Referee Signatures */}
        <div className="mt-10 pt-6 border-t-2 border-slate-300 grid grid-cols-3 gap-6 text-center text-xs text-slate-600">
          <div>
            <div className="h-12 border-b border-slate-400 mb-2"></div>
            <p className="font-bold text-slate-900">Juez Árbitro General</p>
            <p className="text-[10px] text-slate-500">Comité Organizador FINA</p>
          </div>
          <div>
            <div className="h-12 border-b border-slate-400 mb-2"></div>
            <p className="font-bold text-slate-900">Jefe de Cronometristas</p>
            <p className="text-[10px] text-slate-500">Mesa de Control Oficial</p>
          </div>
          <div>
            <div className="h-12 border-b border-slate-400 mb-2"></div>
            <p className="font-bold text-slate-900">Oficina Mayor de Jueces</p>
            <p className="text-[10px] text-slate-500">Pase de Lista y Resultados</p>
          </div>
        </div>
      </div>
    </div>
  );
};
