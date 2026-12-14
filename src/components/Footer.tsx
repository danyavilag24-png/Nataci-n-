import React from 'react';
import {
  Calendar,
  Users,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import { UserAccount } from '../types/swimControl';
import { BrandLogo } from './BrandLogo';

export interface FooterNavLink {
  label: string;
  href?: string;
  tabId?: string;
}

interface FooterProps {
  brandName?: string;
  logoUrl?: string;
  competitionName: string;
  day1Name: string;
  day2Name: string;
  currentUser?: UserAccount | null;
  onNavigateTab?: (tab: string) => void;
  navLinks?: FooterNavLink[];
}

export const Footer: React.FC<FooterProps> = ({
  brandName = 'SWIMCONTROL',
  logoUrl,
  competitionName,
  day1Name,
  day2Name,
  currentUser,
  onNavigateTab,
  navLinks,
}) => {
  const defaultAuthLinks: FooterNavLink[] = [
    { label: 'Tablero Principal', tabId: 'dashboard' },
    { label: 'Participantes', tabId: 'participantes' },
    { label: 'Series y GITs', tabId: 'series' },
    { label: 'Resultados Oficiales', tabId: 'resultados' },
    { label: 'Historial de Chequeos', tabId: 'historial' },
    { label: 'Inventario y Almacén', tabId: 'inventario' },
  ];

  const defaultPublicLinks: FooterNavLink[] = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Acceso por Rol', href: '#acceso' },
  ];

  const linksToRender = navLinks ?? (currentUser ? defaultAuthLinks : defaultPublicLinks);

  return (
    <footer
      id="footer"
      aria-label="Pie de página"
      className="print:hidden bg-slate-950 border-t border-slate-800 text-slate-400 mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Columna 1: Marca y descripción */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo logoUrl={logoUrl} alt={`Logo ${brandName}`} sizeClass="w-9 h-9" iconClass="w-5 h-5" />
              <span className="font-extrabold text-lg tracking-tight text-white">
                {brandName}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {competitionName}. Plataforma web para competencias de natación de 2 jornadas en alberca de 6 carriles, control de tiempos oficiales e inventario acuático.
            </p>
            <div className="flex items-center gap-2 text-xs text-blue-300 font-medium pt-1">
              <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Profesores identificados en azul fuerte</span>
            </div>
          </div>

          {/* Columna 2: Navegación / Secciones */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Secciones de la Página
            </h4>
            <ul className="space-y-2.5 text-sm">
              {linksToRender.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-slate-400 hover:text-cyan-300 transition-colors"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (item.tabId && onNavigateTab) {
                          onNavigateTab(item.tabId);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer text-left"
                    >
                      {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Estructura de 2 Jornadas y 6 Carriles */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Jornadas y Fosa Oficial
            </h4>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="pb-3 border-b border-slate-800/80">
                <p className="font-semibold text-slate-200">Día 1 · {day1Name}</p>
                <p className="text-slate-400 mt-1">
                  Secuencia intercalada: Perrito, Crol, Patada con Tabla y Dorso.
                </p>
              </div>
              <div className="pb-3 border-b border-slate-800/80">
                <p className="font-semibold text-slate-200">Día 2 · {day2Name}</p>
                <p className="text-slate-400 mt-1">
                  50m Pecho, 50m Mariposa y finales por categoría.
                </p>
              </div>
              <p className="text-slate-400 font-mono tabular-nums">
                6 Carriles · Siembra FINA: 3-4-2-5-1-6
              </p>
            </div>
          </div>

          {/* Columna 4: Roles y Acceso Rápido */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Roles del Evento
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>
                <strong className="text-slate-200">Administrador:</strong> Gestión general, series y configuración
              </li>
              <li>
                <strong className="text-slate-200">Oficina Mayor:</strong> Asistencia, kits, series e historial
              </li>
              <li>
                <strong className="text-slate-200">Recepción:</strong> Check-in, kits y taquilla
              </li>
              <li>
                <strong className="text-slate-200">Mantenimiento:</strong> Chequeo de fosa e inventario
              </li>
              <li>
                <strong className="text-slate-200">Micrófono y Cronos 1–6:</strong> Voceo y tiempos oficiales
              </li>
            </ul>

            {currentUser && (
              <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                Sesión activa: <strong className="text-slate-200">{currentUser.name}</strong>{' '}
                <span className="font-mono text-cyan-400">(@{currentUser.username})</span>
              </div>
            )}
          </div>
        </div>

        {/* Barra inferior limpia */}
        <div className="mt-10 pt-6 border-t border-slate-800/80 flex items-center justify-center text-center text-xs text-slate-500">
          <p>
            © 2026 <strong className="text-slate-300">{brandName}</strong> · Sistema de Competencias de Natación, Chequeo de Alberca e Inventario.
          </p>
        </div>
      </div>
    </footer>
  );
};
