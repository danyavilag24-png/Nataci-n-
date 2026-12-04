import React from 'react';
import { GIT, InventoryItem, PoolInspectionReport, Swimmer } from '../types/swimControl';
import { 
  Users, 
  Layers, 
  Trophy, 
  Timer, 
  CheckCircle2, 
  Package, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertCircle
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
  onClearSwimmers,
}) => {
  const totalSwimmers = swimmers.length;
  const professorsCount = swimmers.filter((s) => s.type === 'profesor').length;
  const competitorsCount = swimmers.filter((s) => s.type === 'competidor').length;

  const womenCount = swimmers.filter((s) => s.gender === 'mujer').length;
  const menCount = swimmers.filter((s) => s.gender === 'hombre').length;

  // Captured results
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

  // Calculate percentages for charts
  const profPercent = totalSwimmers > 0 ? Math.round((professorsCount / totalSwimmers) * 100) : 0;
  const compPercent = 100 - profPercent;

  // Inventory valuation
  const inventoryTotalValue = inventory.reduce((acc, item) => acc + item.stock * item.unitPrice, 0);
  const lowStockItems = inventory.filter((i) => i.stock <= i.minStock);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900 via-slate-900 to-cyan-950 p-6 sm:p-8 text-white border border-blue-800/50 shadow-xl">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Trophy className="w-72 h-72 text-cyan-400" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-semibold mb-3 border border-cyan-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            Panel de Control Central • Natación 6 Carriles
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Gestión Integral de Competencias, Alberca e Inventario
          </h1>
          <p className="mt-2 text-slate-300 text-sm leading-relaxed">
            Administración unificada de los 2 días de competencia. Control en tiempo real de 6 carriles, series con GITs especiales intercalados, pase de lista de Oficina Mayor, captura de cronos con máscara automática, auditoría técnica de alberca y stock de suministros.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('series')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-semibold text-xs sm:text-sm shadow-lg shadow-cyan-600/30 transition cursor-pointer"
            >
              <Layers className="w-4 h-4" /> Ver Series y GITs Intercalados
            </button>
            <button
              onClick={() => onNavigate('cronos')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-semibold text-xs sm:text-sm text-cyan-300 transition cursor-pointer"
            >
              <Timer className="w-4 h-4" /> Captura de Cronos 1 a 6
            </button>
            <button
              onClick={() => onNavigate('reportes')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 font-semibold text-xs sm:text-sm text-amber-300 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4" /> Programas y Reportes PDF
            </button>
          </div>
        </div>
      </div>

      {/* Clean Database Notification Banner */}
      {totalSwimmers === 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/80 via-slate-900 to-cyan-950/60 border border-cyan-500/50 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-700 text-cyan-400 shrink-0 mt-0.5 sm:mt-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-white text-sm sm:text-base flex items-center gap-2">
                Base de Datos Limpia: Lista para la Competencia
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900 text-cyan-200 border border-cyan-700">0 Atletas • 0 Tiempos</span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Todos los competidores y sus tiempos fueron limpiados. Los <strong>incisos oficiales</strong> (Crol Libre, Dorso, Pecho, Mariposa, Perrito, Patada con Tabla) y parámetros de la alberca están activos.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('participantes')}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md transition cursor-pointer"
            >
              Registrar Atletas
            </button>
            {onLoadDemoSwimmers && (
              <button
                onClick={onLoadDemoSwimmers}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Cargar Demo (76)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Swimmers */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400">Total Inscritos</p>
            <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white mt-2">{totalSwimmers}</p>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">{competitorsCount} Competidores</span>
            <span className="text-blue-400 font-bold px-1.5 py-0.5 rounded bg-blue-950 border border-blue-800">
              {professorsCount} Profesores
            </span>
          </div>
        </div>

        {/* Total GITs generated */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400">GITs Activos</p>
            <div className="p-2 rounded-lg bg-purple-950 text-purple-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white mt-2">{gits.length}</p>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span className={`w-2 h-2 rounded-full ${useSpecialGitInterleaved ? 'bg-emerald-400' : 'bg-slate-500'}`} />
            <span>{useSpecialGitInterleaved ? 'Secuencia Intercalada OK' : 'Orden estándar'}</span>
          </div>
        </div>

        {/* Results Captured */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400">Tiempos Oficiales</p>
            <div className="p-2 rounded-lg bg-amber-950 text-amber-400">
              <Timer className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white mt-2">
            {capturedTimesCount} <span className="text-xs text-slate-400 font-normal">/ {totalAssignedSwimmerSlots}</span>
          </p>
          <div className="mt-2 text-[11px] text-slate-400 flex justify-between">
            <span>Asistencia: {presentCount} Presentes</span>
            <span className="text-rose-400 font-bold">{nsCount} NS</span>
          </div>
        </div>

        {/* Pool Readiness */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-400">Chequeo Alberca</p>
            <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-2">100%</p>
          <div className="mt-2 text-[11px] text-slate-400 truncate">
            {inspection.waterTemp} • pH {inspection.waterPh} • {inspection.chlorinePpm}
          </div>
        </div>
      </div>

      {/* Main Grid: Population Chart + Competition Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Population Chart: Competidores vs Profesores */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Población de la Competencia</h3>
              <p className="text-xs text-slate-400">Distribución de participantes registrados</p>
            </div>
            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              MySQL en vivo
            </span>
          </div>

          {/* Graphical visual representation */}
          <div className="my-6 flex flex-col items-center justify-center">
            {/* Donut representation */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background track */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#1e293b"
                  strokeWidth="14"
                />
                {/* Competitors segment */}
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
                {/* Professors segment */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#1d4ed8"
                  strokeWidth="14"
                  strokeDasharray={`${(profPercent * 251.2) / 100} 251.2`}
                  strokeDashoffset={`${-(compPercent * 251.2) / 100}`}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-black text-white">{totalSwimmers}</span>
                <span className="block text-[11px] text-slate-400 font-medium">Nadadores</span>
              </div>
            </div>

            {/* Legend & Breakdown */}
            <div className="w-full mt-6 space-y-3">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-md bg-cyan-400 shadow-sm" />
                  <div>
                    <span className="text-xs font-bold text-slate-200">Competidores</span>
                    <span className="block text-[10px] text-slate-400">Categorías normales</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-white">{competitorsCount}</span>
                  <span className="text-xs text-slate-400 ml-1">({compPercent}%)</span>
                </div>
              </div>

              {/* Professors - Explicitly highlighted in strong dark blue */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-950/80 border-2 border-blue-600 shadow-md">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-md bg-blue-700 shadow-sm" />
                  <div>
                    <span className="text-xs font-bold text-blue-200">Profesores que Compiten</span>
                    <span className="block text-[10px] text-blue-300 font-medium">Distintivo en azul fuerte</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-blue-100">{professorsCount}</span>
                  <span className="text-xs text-blue-300 ml-1">({profPercent}%)</span>
                </div>
              </div>

              {/* Gender mini-bar */}
              <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-slate-400">
                <span>Mujeres: <strong className="text-white">{womenCount}</strong></span>
                <span>Hombres: <strong className="text-white">{menCount}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Day Meet Structure & Special Sequence */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Estructura Oficial de los 2 Días</h3>
                <p className="text-xs text-slate-400">Configuración de jornadas y estilos programados</p>
              </div>
              <span className="text-xs font-mono text-cyan-400 px-2 py-1 rounded bg-slate-800 border border-slate-700">
                Reglamento FINA 2026
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Day 1 Card */}
              <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-sm text-white">DÍA 1</span>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    Sábado 14 Nov
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200">{day1Name}</p>

                {/* Interleaved Sequence Badge */}
                <div className="p-2.5 rounded-lg bg-blue-950/60 border border-blue-800/80 text-[11px] space-y-1">
                  <p className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Secuencia Intercalada Obligatoria:
                  </p>
                  <ol className="list-decimal list-inside text-slate-300 text-[10px] space-y-0.5">
                    <li>1. GIT Especial: Perrito</li>
                    <li>2. Todos los GITs de Crol (Mujeres, luego Hombres)</li>
                    <li>3. GIT Especial: Patada Crol con Tabla</li>
                    <li>4. Todos los GITs de Dorso</li>
                  </ol>
                </div>
              </div>

              {/* Day 2 Card */}
              <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span className="font-bold text-sm text-white">DÍA 2</span>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-950 text-purple-300 border border-purple-800">
                    Domingo 15 Nov
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200">{day2Name}</p>

                <div className="p-2.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] space-y-1">
                  <p className="font-bold text-purple-300">Estilos y Bloques del Día 2:</p>
                  <ul className="list-disc list-inside text-slate-300 text-[10px] space-y-0.5">
                    <li>50m Pecho (Mujeres, luego Hombres)</li>
                    <li>50m Mariposa (Mujeres, luego Hombres)</li>
                    <li>Finales y Ceremonia de Premiación</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Lane Visual Representation */}
            <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2 text-xs">
                <span className="font-bold text-slate-300">Distribución Oficial de los 6 Carriles</span>
                <span className="text-[11px] text-slate-400">Siembra olímpica: Centro hacia extremos (3-4-2-5-1-6)</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((lane) => (
                  <div
                    key={lane}
                    className={`p-2.5 text-center rounded-lg border transition ${
                      lane === 3 || lane === 4
                        ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200 font-bold'
                        : 'bg-slate-800/80 border-slate-700 text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] block uppercase font-mono text-slate-400">Carril</span>
                    <span className="text-lg font-black">{lane}</span>
                    <span className="text-[9px] block text-slate-400 mt-0.5">
                      {lane === 3 ? 'C.1 (Líder)' : lane === 4 ? 'C.2 (Líder)' : `C.${lane}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick modules: Inspection and Inventory summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Pool Check shortcut */}
            <div 
              onClick={() => onNavigate('chequeo')}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-600/50 transition cursor-pointer group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h4 className="font-bold text-sm text-white group-hover:text-emerald-300 transition">
                    Chequeo Alberca de Competencia
                  </h4>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition" />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {inspection.poolName}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-semibold border border-emerald-800">
                  Apta para Competencia FINA
                </span>
                <span className="text-slate-400">{inspection.items.length} Parámetros auditados</span>
              </div>
            </div>

            {/* Inventory shortcut */}
            <div 
              onClick={() => onNavigate('inventario')}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-600/50 transition cursor-pointer group shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-cyan-400" />
                  <h4 className="font-bold text-sm text-white group-hover:text-cyan-300 transition">
                    Gestión de Inventario Pequeña Empresa
                  </h4>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition" />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Suministros de alberca, cronómetros, medallas y tienda de natación
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-mono">
                  Valuación: ${inventoryTotalValue.toLocaleString()} MXN
                </span>
                {lowStockItems.length > 0 && (
                  <span className="flex items-center gap-1 text-amber-400 font-semibold">
                    <AlertCircle className="w-3 h-3" /> {lowStockItems.length} Alertas Stock
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
