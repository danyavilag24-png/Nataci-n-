import React from 'react';
import { GIT, InventoryItem, PoolInspectionReport, Swimmer } from '../types/swimControl';
import { BlobButton } from './AnimatedButtons';
import {
  Users,
  Layers,
  Trophy,
  Timer,
  CheckCircle2,
  Package,
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';

interface DashboardViewProps {
  swimmers: Swimmer[];
  gits: GIT[];
  inspection: PoolInspectionReport;
  inventory: InventoryItem[];
  useSpecialGitInterleaved: boolean;
  onNavigate: (tab: string) => void;
  day1Name: string;
  day2Name: string;
  onLoadDemoSwimmers?: () => void;
  onClearSwimmers?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  swimmers,
  gits,
  inspection,
  inventory,
  useSpecialGitInterleaved,
  onNavigate,
  day1Name,
  day2Name,
  onLoadDemoSwimmers,
}) => {
  const totalSwimmers = swimmers.length;
  const professorsCount = swimmers.filter((s) => s.type === 'profesor').length;
  const competitorsCount = swimmers.filter((s) => s.type === 'competidor').length;

  const womenCount = swimmers.filter((s) => s.gender === 'mujer').length;
  const menCount = swimmers.filter((s) => s.gender === 'hombre').length;

  let capturedTimesCount = 0;
  let totalAssignedSwimmerSlots = 0;
  let presentCount = 0;
  let nsCount = 0;

  gits.forEach((g) => {
    g.lanes.forEach((l) => {
      totalAssignedSwimmerSlots++;
      if (l.officialTime && l.officialTime !== '00:00.00') {
        capturedTimesCount++;
      }
      if (l.attendance === 'presente') presentCount++;
      if (l.attendance === 'ns' || l.isNS) nsCount++;
    });
  });

  const profPercent = totalSwimmers > 0 ? Math.round((professorsCount / totalSwimmers) * 100) : 0;
  const compPercent = 100 - profPercent;

  const inventoryTotalValue = inventory.reduce((acc, item) => acc + item.stock * item.unitPrice, 0);
  const lowStockItems = inventory.filter((i) => i.stock <= i.minStock);

  return (
    <div className="space-y-12">
      {/* ================================================================= */}
      {/* SECCIÓN 1: RESUMEN GENERAL                                        */}
      {/* ================================================================= */}
      <section id="resumen" aria-labelledby="sec-resumen-titulo" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
            <span>Panel de Control</span>
            <span aria-hidden="true">·</span>
            <span>Alberca 6 Carriles</span>
            <span aria-hidden="true">·</span>
            <span>Competencia de 2 Jornadas</span>
          </div>
          <nav aria-label="Secciones del tablero" className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-400">
            <a href="#resumen" className="hover:text-cyan-300 transition-colors whitespace-nowrap">
              Resumen
            </a>
            <a href="#metricas" className="hover:text-cyan-300 transition-colors whitespace-nowrap">
              Indicadores
            </a>
            <a href="#jornadas" className="hover:text-cyan-300 transition-colors whitespace-nowrap">
              Jornadas y Carriles
            </a>
            <a href="#operaciones" className="hover:text-cyan-300 transition-colors whitespace-nowrap">
              Alberca e Inventario
            </a>
          </nav>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8">
          <div className="max-w-3xl space-y-3">
            <h1
              id="sec-resumen-titulo"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]"
            >
              Gestión integral de competencias, tiempos oficiales y alberca
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Administra las 2 jornadas de competencia, las series y GITs intercalados, el pase de lista de Oficina Mayor, los 6 cronómetros de carril, el chequeo técnico de fosa y el inventario.
            </p>

            <div className="pt-3 flex flex-wrap gap-3">
              <BlobButton
                type="button"
                variant="cyan"
                onClick={() => onNavigate('series')}
                className="px-5 py-2.5 rounded-full font-semibold text-sm whitespace-nowrap"
              >
                <Layers className="w-4 h-4" />
                <span>Ver Series y GITs</span>
              </BlobButton>
              <BlobButton
                type="button"
                variant="outline"
                onClick={() => onNavigate('cronos')}
                className="px-5 py-2.5 rounded-full font-semibold text-sm whitespace-nowrap"
              >
                <Timer className="w-4 h-4" />
                <span>Captura de Cronos 1 a 6</span>
              </BlobButton>
              <BlobButton
                type="button"
                variant="outline"
                onClick={() => onNavigate('reportes')}
                className="px-5 py-2.5 rounded-full font-semibold text-sm whitespace-nowrap"
              >
                <Trophy className="w-4 h-4" />
                <span>Programas y Reportes PDF</span>
              </BlobButton>
            </div>
          </div>
        </div>

        {/* Estado de base de datos limpia */}
        {totalSwimmers === 0 && (
          <div className="p-5 rounded-2xl bg-slate-900 border border-cyan-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-bold text-white text-base">
                Registro limpio: listo para inscribir competidores
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                0 atletas y 0 tiempos registrados. Los incisos oficiales (Crol, Dorso, Pecho, Mariposa, Perrito y Patada con Tabla) están configurados y activos.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <BlobButton
                type="button"
                variant="cyan"
                onClick={() => onNavigate('participantes')}
                className="px-4 py-2 rounded-full font-semibold text-xs whitespace-nowrap"
              >
                Registrar Atletas
              </BlobButton>
              {onLoadDemoSwimmers && (
                <BlobButton
                  type="button"
                  variant="outline"
                  onClick={onLoadDemoSwimmers}
                  className="px-4 py-2 rounded-full font-semibold text-xs whitespace-nowrap"
                >
                  Cargar Demo (76)
                </BlobButton>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 2: INDICADORES CLAVE DE LA COMPETENCIA                    */}
      {/* ================================================================= */}
      <section
        id="metricas"
        aria-labelledby="sec-metricas-titulo"
        className="border-t border-slate-800/80 pt-10 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="sec-metricas-titulo" className="text-xl font-bold text-white">
              Indicadores del Evento
            </h2>
            <p className="text-sm text-slate-400">
              Estado general de inscripciones, series generadas, cronometraje y alberca.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-slate-400">
              <p className="text-xs font-medium">Total Inscritos</p>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-white mt-2">
              {totalSwimmers}
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>{competitorsCount} Competidores</span>
              <span className="text-blue-300 font-semibold">{professorsCount} Profesores</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-slate-400">
              <p className="text-xs font-medium">GITs Activos</p>
              <Layers className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-white mt-2">
              {gits.length}
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400">
              {useSpecialGitInterleaved ? 'Secuencia intercalada activa' : 'Orden estándar'}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-slate-400">
              <p className="text-xs font-medium">Tiempos Oficiales</p>
              <Timer className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-white mt-2">
              {capturedTimesCount}{' '}
              <span className="text-sm text-slate-400 font-normal">/ {totalAssignedSwimmerSlots}</span>
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 flex justify-between">
              <span>Presentes: {presentCount}</span>
              <span className="text-rose-400 font-semibold">{nsCount} NS</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-slate-400">
              <p className="text-xs font-medium">Chequeo Alberca</p>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-emerald-400 mt-2">
              {inspection.items.length > 0
                ? `${Math.round(
                    (inspection.items.filter((item) => item.status === 'conforme').length /
                      inspection.items.length) *
                      100
                  )}%`
                : '—'}
            </p>
            <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 truncate font-mono tabular-nums">
              {inspection.waterTemp} · pH {inspection.waterPh} · {inspection.chlorinePpm}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 3: POBLACIÓN, JORNADAS DE 2 DÍAS Y 6 CARRILES             */}
      {/* ================================================================= */}
      <section
        id="jornadas"
        aria-labelledby="sec-jornadas-titulo"
        className="border-t border-slate-800/80 pt-10 space-y-5"
      >
        <div>
          <h2 id="sec-jornadas-titulo" className="text-xl font-bold text-white">
            Estructura de 2 Jornadas y Distribución de Población
          </h2>
          <p className="text-sm text-slate-400">
            Programación de pruebas especiales intercaladas, estilos técnicos y asignación de los 6 carriles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Población de la competencia */}
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Población de la Competencia</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Competidores generales y profesores participantes
              </p>
            </div>

            <div className="my-6 flex flex-col items-center">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e293b" strokeWidth="14" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#06b6d4"
                    strokeWidth="14"
                    strokeDasharray={`${(compPercent * 251.2) / 100} 251.2`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#1e3a8a"
                    strokeWidth="14"
                    strokeDasharray={`${(profPercent * 251.2) / 100} 251.2`}
                    strokeDashoffset={`${-(compPercent * 251.2) / 100}`}
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-3xl font-extrabold font-mono tabular-nums text-white">
                    {totalSwimmers}
                  </span>
                  <span className="block text-xs text-slate-400">Nadadores</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-t border-slate-800">
                <span className="text-slate-300 font-medium">Competidores</span>
                <span className="font-mono tabular-nums text-white font-semibold">
                  {competitorsCount} ({compPercent}%)
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#1e3a8a]/40 border border-blue-700/70">
                <span className="text-blue-200 font-semibold">Profesores (azul fuerte)</span>
                <span className="font-mono tabular-nums text-blue-100 font-bold">
                  {professorsCount} ({profPercent}%)
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between text-slate-400">
                <span>Mujeres: <strong className="text-white font-mono tabular-nums">{womenCount}</strong></span>
                <span>Hombres: <strong className="text-white font-mono tabular-nums">{menCount}</strong></span>
              </div>
            </div>
          </div>

          {/* Jornadas y 6 carriles */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex items-baseline justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Calendario de 2 Días</h3>
              <span className="text-xs font-mono text-cyan-400">Reglamento FINA 2026</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    Día 1 · Sábado 14 Nov
                  </span>
                </div>
                <p className="text-xs font-medium text-cyan-300">{day1Name}</p>
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1 pt-1">
                  <li>GIT Especial: Perrito</li>
                  <li>Todos los GITs de Crol (Mujeres, luego Hombres)</li>
                  <li>GIT Especial: Patada Crol con Tabla</li>
                  <li>Todos los GITs de Dorso</li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    Día 2 · Domingo 15 Nov
                  </span>
                </div>
                <p className="text-xs font-medium text-cyan-300">{day2Name}</p>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 pt-1">
                  <li>50m Pecho (Mujeres, luego Hombres)</li>
                  <li>50m Mariposa (Mujeres, luego Hombres)</li>
                  <li>Finales por categoría y cierre de resultados</li>
                </ul>
              </div>
            </div>

            {/* 6 Carriles */}
            <div className="pt-4 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
                <span className="font-semibold text-slate-200">Distribución Oficial de los 6 Carriles</span>
                <span className="text-slate-400 font-mono">Siembra: 3-4-2-5-1-6</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((lane) => (
                  <div
                    key={lane}
                    className={`p-2.5 text-center rounded-lg border ${
                      lane === 3 || lane === 4
                        ? 'bg-cyan-950/60 border-cyan-600/80 text-cyan-100'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="text-[11px] block text-slate-400">Carril</span>
                    <span className="text-lg font-extrabold font-mono tabular-nums text-white">
                      {lane}
                    </span>
                    <span className="text-[10px] block text-slate-400">
                      {lane === 3 || lane === 4 ? 'Líder' : `Crono ${lane}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 4: OPERACIÓN DE ALBERCA E INVENTARIO                      */}
      {/* ================================================================= */}
      <section
        id="operaciones"
        aria-labelledby="sec-operaciones-titulo"
        className="border-t border-slate-800/80 pt-10 space-y-5"
      >
        <div>
          <h2 id="sec-operaciones-titulo" className="text-xl font-bold text-white">
            Alberca e Inventario de Instalaciones
          </h2>
          <p className="text-sm text-slate-400">
            Acceso rápido al dictamen técnico de la fosa y al almacén de insumos y bajas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('chequeo')}
            className="text-left p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-600/60 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors">
                  Chequeo Técnico de Alberca
                </h3>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="mt-2 text-sm text-slate-400">
              {inspection.poolName}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-3 text-xs text-slate-400">
              <span className="text-emerald-400 font-semibold">Apta para competencia FINA</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{inspection.items.length} parámetros auditados</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inventario')}
            className="text-left p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-600/60 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Package className="w-5 h-5 text-cyan-400 shrink-0" />
                <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors">
                  Inventario Activo y Bajas de Material
                </h3>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <p className="mt-2 text-sm text-slate-400">
              Suministros de alberca, cronómetros, químicos, tienda y registro de artículos inservibles.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-mono tabular-nums">
                Valuación activa: ${inventoryTotalValue.toLocaleString()} MXN
              </span>
              {lowStockItems.length > 0 && (
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {lowStockItems.length} alertas stock
                </span>
              )}
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
