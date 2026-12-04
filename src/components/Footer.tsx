import React from 'react';
import { 
  Waves, 
  Database, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  Users, 
  Trophy, 
  CheckCircle2, 
  Layers, 
  ArrowUp,
  FileCode2,
  Sparkles
} from 'lucide-react';
import { UserAccount } from '../types/swimControl';

interface FooterProps {
  competitionName: string;
  day1Name: string;
  day2Name: string;
  currentUser?: UserAccount | null;
  onNavigateTab?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  competitionName,
  day1Name,
  day2Name,
  currentUser,
  onNavigateTab,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="print:hidden bg-slate-950 border-t-2 border-slate-800/80 text-slate-400 mt-12 transition-colors">
      {/* Top Banner inside Footer: Status of the 6 Lanes and Database Connection */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border-b border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Fosa 6 Lanes Diagram */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Fosa Oficial de 6 Carriles:
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { num: 1, label: 'C1', role: 'crono1' },
                { num: 2, label: 'C2', role: 'crono2' },
                { num: 3, label: 'C3 (Líder)', role: 'crono3', leader: true },
                { num: 4, label: 'C4 (Líder)', role: 'crono4', leader: true },
                { num: 5, label: 'C5', role: 'crono5' },
                { num: 6, label: 'C6', role: 'crono6' },
              ].map((c) => (
                <span
                  key={c.num}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold border transition ${
                    c.leader
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-300 ring-1 ring-cyan-500/30'
                      : 'bg-slate-800/90 border-slate-700 text-slate-300'
                  }`}
                  title={`Carril ${c.num} - Cronometrista asignado (@${c.role})`}
                >
                  {c.label}
                </span>
              ))}
            </div>
            <span className="text-[11px] text-slate-500 hidden lg:inline font-mono">
              (Siembra Olímpica FINA: 3-4-2-5-1-6)
            </span>
          </div>

          {/* Database and Engine Status */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700/80">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>BD: <strong className="text-white font-mono">swimcontrol</strong></span>
              <span className="text-slate-500">•</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                En Línea
              </span>
            </div>

            <button
              onClick={scrollToTop}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
              title="Subir al inicio de la página"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand & Meet Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-cyan-500 to-sky-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Waves className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-black text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-white">
                  SWIMCONTROL
                </span>
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  6 CARRILES
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sistema integral de administración para competencias de natación de 2 jornadas, chequeo técnico de fosa olímpica e inventario de suministros acuáticos.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-950 text-blue-200 border border-blue-800/80">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                Profesores Identificados en Azul Fuerte
              </span>
            </div>
          </div>

          {/* Col 2: Calendar & 2-Day Structure */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              Estructura Oficial de 2 Días
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <p className="font-bold text-white flex items-center justify-between">
                  <span>DÍA 1: Sábado 14 Nov</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Jornada 1</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Velocidad y Pruebas Especiales: Perrito, Crol, Patada con Tabla y Dorso (Secuencia Intercalada).
                </p>
              </li>
              <li className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <p className="font-bold text-white flex items-center justify-between">
                  <span>DÍA 2: Domingo 15 Nov</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Jornada 2</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Resistencia y Estilos Técnicos: 50m Pecho, 50m Mariposa, Finales y Ceremonia de Premiación.
                </p>
              </li>
            </ul>
          </div>

          {/* Col 3: Role Privileges & Access */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              Roles y Permisos del Sistema
            </h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span><strong className="text-slate-300">Administrador:</strong> Acceso total, series y logos</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span><strong className="text-slate-300">Oficina Mayor:</strong> Asistencia, kits y nadadores</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span><strong className="text-slate-300">Recepción:</strong> Check-in, kits y taquilla gradas</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                <span><strong className="text-slate-300">Mantenimiento:</strong> Chequeo fosa e inventario</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                <span><strong className="text-slate-300">Micrófono:</strong> Voceo y podio en vivo 1º al 6º</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                <span><strong className="text-slate-300">Cronos 1 al 6:</strong> Tiempos oficiales por carril</span>
              </p>
            </div>
          </div>

          {/* Col 4: Technical Specs & Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
              Especificaciones Técnicas
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                <p className="text-[11px] text-slate-300">
                  <span className="text-slate-500">Reglamento:</span> World Aquatics / FINA 2026
                </p>
                <p className="text-[11px] text-slate-300">
                  <span className="text-slate-500">Máscara de Tiempos:</span> <code className="text-cyan-400 font-mono">00:00.00</code>
                </p>
                <p className="text-[11px] text-slate-300">
                  <span className="text-slate-500">Exportación:</span> SQL con tablas y PHP con PDO
                </p>
              </div>

              {currentUser && (
                <div className="pt-1 text-[11px]">
                  <span className="text-slate-500">Sesión Activa:</span>{' '}
                  <strong className="text-white">{currentUser.name}</strong>{' '}
                  <span className="text-cyan-400 font-mono">(@{currentUser.username})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright and Signature */}
        <div className="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © 2026 <strong>SwimControl</strong> • Sistema Oficial de Competencias de Natación, Chequeo de Alberca y Gestión de Inventarios.
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-slate-400">Versión 2.5.0 • Conexión en Vivo</span>
            <span>•</span>
            <span>Base de datos: <code className="text-cyan-400">swimcontrol</code></span>
          </div>
        </div>
      </div>
    </footer>
  );
};
