import React, { useState, useEffect, useRef } from 'react';
import { UserAccount } from '../types/swimControl';
import { BrandLogo } from './BrandLogo';
import {
  Home,
  Users,
  Layers,
  ClipboardCheck,
  Timer,
  Trophy,
  Mic,
  FileText,
  CheckCircle2,
  Package,
  Settings,
  LogOut,
  Shield,
  Ticket,
  Wrench,
  ChevronDown,
  Eye,
  History,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { ThemeMode } from '../utils/theme';
import { isAdminRole, isSuperAdminRole } from '../utils/security';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserAccount;
  isActualAdmin?: boolean;
  isActualSuperAdmin?: boolean;
  isPreviewMode?: boolean;
  isGuestPreview?: boolean;
  previewUser?: UserAccount | null;
  onSelectPreviewUser?: (user: UserAccount | null) => void;
  onExitPreview?: () => void;
  allUsers?: UserAccount[];
  onLogout: () => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  brandName?: string;
  competitionName: string;
  logoUrl?: string;
}

interface NavItem {
  id: string;
  label: string;
  fullLabel?: string;
  description?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  isActualAdmin = false,
  isActualSuperAdmin = false,
  isPreviewMode = false,
  isGuestPreview = false,
  previewUser = null,
  onSelectPreviewUser,
  onExitPreview,
  allUsers,
  onLogout,
  theme = 'dark',
  onToggleTheme,
  brandName = 'SWIMCONTROL',
  logoUrl,
}) => {
  const isLight = theme === 'light';
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const isSuperAdmin = isSuperAdminRole(currentUser.role) && !isPreviewMode && !isGuestPreview;
  const isAdmin = isAdminRole(currentUser.role) && !isGuestPreview;
  const showFullDock = isAdmin || isGuestPreview;
  const role = currentUser.role;

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Flat pill-dock items for Admin (active expands into blue gradient pill; inactive shows crisp outline icon + tooltip)
  const adminDockItems: NavItem[] = [
    { id: 'dashboard', label: 'Inicio', fullLabel: 'Inicio / Tablero', icon: Home },
    { id: 'participantes', label: 'Participantes', fullLabel: 'Participantes', icon: Users },
    { id: 'recepcion', label: 'Recepción', fullLabel: 'Recepción y Kits', icon: Ticket },
    { id: 'series', label: 'Series', fullLabel: 'Series y GITs', icon: Layers },
    { id: 'asistencia', label: 'Asistencia', fullLabel: 'Asistencia', icon: ClipboardCheck },
    { id: 'cronos', label: 'Cronos', fullLabel: 'Cronos (1–6)', icon: Timer },
    { id: 'resultados', label: 'Resultados', fullLabel: 'Resultados', icon: Trophy },
    { id: 'microfono', label: 'Micrófono', fullLabel: 'Micrófono y Podio', icon: Mic },
    { id: 'reportes', label: 'Programas', fullLabel: 'Programas / PDF', icon: FileText },
    { id: 'historial', label: 'Historial', fullLabel: 'Historial de Eventos', icon: History },
    { id: 'chequeo', label: 'Chequeo', fullLabel: 'Chequeo Alberca', icon: CheckCircle2 },
    { id: 'mantenimiento', label: 'Mantto.', fullLabel: 'Mantenimiento', icon: Wrench },
    { id: 'inventario', label: 'Inventario', fullLabel: 'Inventario', icon: Package },
  ];

  // Grouped structure kept for the mobile drawer (< lg)
  const adminGroups: NavGroup[] = [
    {
      id: 'competencia',
      label: 'Competencia',
      items: [
        { id: 'participantes', label: 'Participantes', description: 'Padrón, registros y profesores', icon: Users },
        { id: 'recepcion', label: 'Recepción y Kits', description: 'Check-in, entregas y taquilla', icon: Ticket },
        { id: 'series', label: 'Series y GITs', description: 'Intercalado y carriles', icon: Layers },
        { id: 'asistencia', label: 'Asistencia', description: 'Pase de lista oficial', icon: ClipboardCheck },
      ],
    },
    {
      id: 'envivo',
      label: 'En Vivo',
      items: [
        { id: 'cronos', label: 'Cronos (1–6)', description: 'Captura de tiempos por carril', icon: Timer },
        { id: 'resultados', label: 'Resultados', description: 'Tiempos oficiales y lugares', icon: Trophy },
        { id: 'microfono', label: 'Micrófono', description: 'Cabina de voceo y podio', icon: Mic },
      ],
    },
    {
      id: 'alberca',
      label: 'Alberca',
      items: [
        { id: 'chequeo', label: 'Chequeo Alberca', description: 'Auditoría técnica FINA', icon: CheckCircle2 },
        { id: 'mantenimiento', label: 'Mantenimiento', description: 'Equipos y órdenes de fosa', icon: Wrench },
        { id: 'inventario', label: 'Inventario', description: 'Almacén y bajas de material', icon: Package },
      ],
    },
    {
      id: 'reportes',
      label: 'Reportes',
      items: [
        { id: 'reportes', label: 'Programas / PDF', description: 'Hojas oficiales imprimibles', icon: FileText },
        { id: 'historial', label: 'Historial', description: 'Chequeos y eventos previos', icon: History },
      ],
    },
  ];

  const getNonAdminItems = (): NavItem[] => {
    if (role === 'oficina') {
      return [
        { id: 'asistencia', label: 'Asistencia', icon: ClipboardCheck },
        { id: 'recepcion', label: 'Recepción', fullLabel: 'Kits y Recepción', icon: Ticket },
        { id: 'series', label: 'Series', fullLabel: 'Series y GITs', icon: Layers },
        { id: 'participantes', label: 'Participantes', icon: Users },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
        { id: 'reportes', label: 'Programas', fullLabel: 'Programas / PDF', icon: FileText },
        { id: 'historial', label: 'Historial', icon: History },
      ];
    }
    if (role === 'recepcion') {
      return [
        { id: 'recepcion', label: 'Recepción', fullLabel: 'Recepción y Kits', icon: Ticket },
        { id: 'participantes', label: 'Participantes', icon: Users },
        { id: 'series', label: 'Series', fullLabel: 'Series y GITs', icon: Layers },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
      ];
    }
    if (role === 'mantenimiento') {
      return [
        { id: 'mantenimiento', label: 'Mantenimiento', icon: Wrench },
        { id: 'chequeo', label: 'Chequeo', fullLabel: 'Chequeo Alberca', icon: CheckCircle2 },
        { id: 'inventario', label: 'Inventario', icon: Package },
      ];
    }
    if (role === 'microfono') {
      return [
        { id: 'microfono', label: 'Micrófono', fullLabel: 'Cabina de Locución', icon: Mic },
        { id: 'series', label: 'Series', fullLabel: 'Series y GITs', icon: Layers },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
      ];
    }
    return [
      { id: 'cronos', label: `Carril ${currentUser.lane}`, fullLabel: `Cronómetro Carril ${currentUser.lane}`, icon: Timer },
      { id: 'resultados', label: 'Resultados', fullLabel: 'Resultados Oficiales', icon: Trophy },
    ];
  };

  const nonAdminItems = getNonAdminItems();
  const dockItems = showFullDock ? adminDockItems : nonAdminItems;
  const homeTabId = showFullDock ? 'dashboard' : nonAdminItems[0]?.id || 'dashboard';

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-slate-950/92 backdrop-blur-xl border-b border-slate-800/90 text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16">
          {/* Left: Brand Lockup */}
          <button
            type="button"
            onClick={() => handleSelectTab(homeTabId)}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <BrandLogo
              logoUrl={logoUrl}
              alt={`Logo ${brandName}`}
              sizeClass="w-8 h-8 sm:w-9 sm:h-9"
              iconClass="w-4 h-4 sm:w-5 sm:h-5"
            />
            <span className="font-extrabold text-sm sm:text-base lg:text-lg tracking-tight text-white group-hover:text-cyan-200 transition-colors truncate max-w-[130px] sm:max-w-[210px]">
              {brandName}
            </span>
          </button>

          {/* Center: Floating Capsule Pill-Dock Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 p-1.5 rounded-full bg-slate-900/95 border border-slate-700/70 shadow-lg shadow-black/50 ring-1 ring-white/5 backdrop-blur-xl"
          >
            {dockItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const tooltipLabel = item.fullLabel || item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={tooltipLabel}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleSelectTab(item.id)}
                  className={
                    isActive
                      ? 'flex items-center gap-2 px-3.5 xl:px-4 py-1.5 xl:py-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white text-xs xl:text-sm font-semibold shadow-md shadow-blue-600/35 ring-1 ring-white/15 whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer'
                      : 'group relative w-8 h-8 xl:w-9 xl:h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-200 shrink-0 cursor-pointer'
                  }
                >
                  <Icon
                    className={isActive ? 'w-4 h-4 xl:w-[18px] xl:h-[18px] shrink-0' : 'w-[17px] h-[17px] xl:w-[18px] xl:h-[18px] shrink-0'}
                    strokeWidth={1.9}
                  />
                  {isActive && <span>{item.label}</span>}
                  {!isActive && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-700/90 text-[11px] font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-xl z-50"
                    >
                      {tooltipLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Theme Switcher + Unified Account Submenu + Mobile Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                aria-pressed={isLight}
                title={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                className="w-9 h-9 rounded-full border border-slate-700/70 bg-slate-900/95 hover:bg-slate-800 flex items-center justify-center text-slate-200 transition-all shrink-0 cursor-pointer"
              >
                {isLight ? (
                  <Moon className="w-4 h-4 text-blue-600" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400" />
                )}
              </button>
            )}
            <div className="relative">
              <button
                type="button"
                aria-label="Menú de cuenta, configuración y sesión"
                aria-expanded={openDropdown === 'account'}
                aria-haspopup="menu"
                onClick={() => {
                  setOpenDropdown(openDropdown === 'account' ? null : 'account');
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isGuestPreview
                    ? 'bg-sky-950/80 hover:bg-sky-900/80 border-sky-500/60 text-sky-200'
                    : isPreviewMode && previewUser
                    ? 'bg-amber-950/80 hover:bg-amber-900/80 border-amber-500/70 text-amber-200'
                    : activeTab === 'config'
                    ? isLight
                      ? 'bg-[#e0f2fe] border-[#7dd3fc] text-[#0f172a] shadow-xs'
                      : 'bg-gradient-to-r from-blue-600/25 to-sky-500/20 border-sky-400/60 text-white shadow-sm shadow-blue-600/20'
                    : openDropdown === 'account'
                    ? 'bg-slate-800 border-slate-600 text-white'
                    : 'bg-slate-900/95 hover:bg-slate-800 border-slate-700/70 hover:border-slate-600 text-slate-200'
                }`}
                title={isGuestPreview ? 'Modo Vista Previa (Prueba sin datos reales)' : 'Cuenta, Configuración, Vista Previa de Roles y Cerrar Sesión'}
              >
                {isGuestPreview ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="max-w-[120px] truncate">Vista Previa</span>
                  </>
                ) : isPreviewMode && previewUser ? (
                  <>
                    <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="max-w-[110px] truncate">Vista: {previewUser.role}</span>
                  </>
                ) : (
                  <>
                    <Shield
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSuperAdmin ? 'text-amber-400' : isAdmin ? 'text-sky-400' : 'text-cyan-400'
                      }`}
                    />
                    <span className="hidden sm:inline max-w-[140px] truncate">
                      {isSuperAdmin ? 'Super Usuario' : isAdmin ? 'Administrador' : currentUser.name}
                    </span>
                    <span className="sm:hidden uppercase font-mono text-[11px]">
                      {isSuperAdmin
                        ? 'Super'
                        : isAdmin
                        ? 'Admin'
                        : currentUser.lane
                        ? `C${currentUser.lane}`
                        : currentUser.role}
                    </span>
                  </>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                    openDropdown === 'account' ? 'rotate-180 text-cyan-400' : 'text-slate-400'
                  }`}
                />
              </button>

              {openDropdown === 'account' && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-slate-900/98 backdrop-blur-xl border border-slate-700/80 shadow-2xl shadow-black/70 p-2 z-50 text-xs divide-y divide-slate-800"
                >
                  {/* 1. User Identity Header */}
                  <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {isGuestPreview
                          ? 'Modo Vista Previa (Prueba)'
                          : isPreviewMode && previewUser
                          ? `Vista: ${previewUser.name}`
                          : currentUser.name}
                      </p>
                      <p className="text-[11px] text-cyan-400 font-mono truncate">
                        {isGuestPreview
                          ? 'Sin datos reales · Solo prueba'
                          : `@${currentUser.username} · ${
                              isPreviewMode && previewUser
                                ? `Supervisando ${previewUser.role === 'admin' ? 'Administrador' : previewUser.role}`
                                : currentUser.role === 'superadmin'
                                ? 'Super Usuario'
                                : currentUser.role === 'admin'
                                ? 'Administrador'
                                : currentUser.role
                            }`}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                      {isGuestPreview ? (
                        <Eye className="w-4 h-4 text-sky-400" />
                      ) : isPreviewMode ? (
                        <Eye className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Shield
                          className={`w-4 h-4 ${
                            isSuperAdmin ? 'text-amber-400' : isAdmin ? 'text-sky-400' : 'text-cyan-400'
                          }`}
                        />
                      )}
                    </span>
                  </div>

                  {/* 2. Quick Actions (Configuración / Return to Admin) */}
                  {(isAdmin || isPreviewMode) && (
                    <div className="py-1.5 space-y-1">
                      {isPreviewMode && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onExitPreview?.();
                            setOpenDropdown(null);
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 flex items-center gap-2.5 transition-colors cursor-pointer"
                        >
                          <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>
                            <span className="block font-bold">
                              Volver a {isActualSuperAdmin ? 'Super Usuario' : 'Administrador'}
                            </span>
                            <span className="block text-[11px] text-amber-300/80">Salir de vista previa</span>
                          </span>
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          aria-current={activeTab === 'config' ? 'page' : undefined}
                          onClick={() => handleSelectTab('config')}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-colors cursor-pointer ${
                            activeTab === 'config'
                              ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/35'
                              : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              activeTab === 'config'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold">Configuración</span>
                            <span className="block text-[11px] text-slate-400">
                              Nombre, logotipo, jornadas y seguridad
                            </span>
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* 3. Role Preview Switcher (Super Usuario / Administrator) */}
                  {isActualAdmin && allUsers && onSelectPreviewUser && (
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                        Supervisar otro rol
                      </p>
                      <div className="max-h-48 overflow-y-auto space-y-0.5 pr-0.5">
                        {allUsers
                          .filter((u) => {
                            if (isSuperAdminRole(u.role)) return false;
                            if (!isActualSuperAdmin && isAdminRole(u.role)) return false;
                            return true;
                          })
                          .map((u) => {
                            const isPreviewed = isPreviewMode && previewUser?.username === u.username;
                            return (
                              <button
                                key={u.username}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  onSelectPreviewUser(u);
                                  setOpenDropdown(null);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                                  isPreviewed
                                    ? 'bg-amber-950/60 text-amber-200'
                                    : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                                }`}
                              >
                                <span className="truncate font-medium">{u.name}</span>
                                <span className="text-[10px] font-mono text-cyan-400 ml-2 shrink-0">
                                  {u.lane ? `Carril ${u.lane}` : u.role === 'admin' ? 'Admin' : u.role}
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* 4. Theme Toggle & Logout Action */}
                  <div className="pt-1.5 space-y-1">
                    {onToggleTheme && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onToggleTheme();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 flex items-center justify-between gap-2.5 font-medium transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700/70 flex items-center justify-center shrink-0">
                            {isLight ? (
                              <Moon className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <Sun className="w-3.5 h-3.5 text-amber-400" />
                            )}
                          </span>
                          <span>{isLight ? 'Cambiar a Modo Oscuro' : 'Cambiar a Modo Claro'}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {isLight ? 'Claro' : 'Oscuro'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenDropdown(null);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl text-rose-300 hover:text-white hover:bg-rose-950/70 flex items-center gap-2.5 font-semibold transition-colors cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-800/60 flex items-center justify-center shrink-0">
                        <LogOut className="w-3.5 h-3.5 text-rose-400" />
                      </span>
                      <span>{isGuestPreview ? 'Salir e Iniciar Sesión' : 'Cerrar Sesión'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile / Tablet Menu Drawer Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú de módulos'}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setOpenDropdown(null);
              }}
              className="lg:hidden flex items-center justify-center p-2 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700/70 text-slate-200 cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950/98 backdrop-blur-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
            {showFullDock ? (
              <>
                <button
                  type="button"
                  onClick={() => handleSelectTab('dashboard')}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white shadow-md shadow-blue-600/30'
                      : 'bg-slate-900/70 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                  <span>Inicio</span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {adminGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 space-y-1.5"
                    >
                      <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {group.label}
                      </p>
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const itemActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectTab(item.id)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              itemActive
                                ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white shadow-md shadow-blue-600/25'
                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {nonAdminItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white shadow-md shadow-blue-600/25'
                          : 'bg-slate-900/70 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.9} />
                      <span>{item.fullLabel || item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
