import React, { useState } from 'react';
import { UserAccount, UserRole } from '../types/swimControl';
import { 
  Waves, 
  Users, 
  Layers, 
  ClipboardCheck, 
  Timer, 
  Trophy, 
  Mic, 
  FileText, 
  CheckCircle2, 
  Package, 
  Database, 
  Settings, 
  LogOut,
  Shield,
  Ticket,
  Wrench,
  ChevronDown,
  Image as ImageIcon,
  Eye,
  History
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserAccount;
  isActualAdmin?: boolean;
  isPreviewMode?: boolean;
  previewUser?: UserAccount | null;
  onSelectPreviewUser?: (user: UserAccount | null) => void;
  onExitPreview?: () => void;
  allUsers?: UserAccount[];
  onLogout: () => void;
  competitionName: string;
  logoUrl?: string;
  onOpenLogoModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  isActualAdmin = false,
  isPreviewMode = false,
  previewUser = null,
  onSelectPreviewUser,
  onExitPreview,
  allUsers,
  onLogout,
  competitionName,
  logoUrl,
  onOpenLogoModal,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const isAdmin = currentUser.role === 'admin' && !isPreviewMode;
  const role = currentUser.role;

  const getAllowedTabs = () => {
    if (role === 'admin') {
      return [
        { id: 'dashboard', label: 'Tablero', icon: Waves },
        { id: 'participantes', label: 'Participantes', icon: Users },
        { id: 'recepcion', label: 'Recepción y Kits', icon: Ticket },
        { id: 'series', label: 'Series y GITs', icon: Layers },
        { id: 'asistencia', label: 'Asistencia', icon: ClipboardCheck },
        { id: 'cronos', label: 'Cronos (1-6)', icon: Timer },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
        { id: 'microfono', label: 'Micrófono', icon: Mic },
        { id: 'reportes', label: 'Programas / PDF', icon: FileText },
        { id: 'historial', label: 'Historial', icon: History },
        { id: 'chequeo', label: 'Chequeo Alberca', icon: CheckCircle2 },
        { id: 'mantenimiento', label: 'Mantenimiento', icon: Wrench },
        { id: 'inventario', label: 'Inventario', icon: Package },
        { id: 'sql', label: 'Exportar SQL/PHP', icon: Database },
        { id: 'config', label: 'Configuración', icon: Settings },
      ];
    }

    if (role === 'oficina') {
      return [
        { id: 'asistencia', label: 'Pase de Asistencia', icon: ClipboardCheck },
        { id: 'recepcion', label: 'Modificar Kits y Recepción', icon: Ticket },
        { id: 'series', label: 'Series y Mover GITs', icon: Layers },
        { id: 'participantes', label: 'Inscripción y Participantes', icon: Users },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
        { id: 'reportes', label: 'Programas / PDF', icon: FileText },
        { id: 'historial', label: 'Historial y Chequeos', icon: History },
      ];
    }

    if (role === 'recepcion') {
      return [
        { id: 'recepcion', label: 'Recepción y Acreditaciones', icon: Ticket },
        { id: 'participantes', label: 'Consultar Participantes', icon: Users },
        { id: 'series', label: 'Consultar Series', icon: Layers },
        { id: 'resultados', label: 'Resultados', icon: Trophy },
      ];
    }

    if (role === 'mantenimiento') {
      return [
        { id: 'mantenimiento', label: 'Mantenimiento de Fosa', icon: Wrench },
        { id: 'chequeo', label: 'Chequeo Técnico Alberca', icon: CheckCircle2 },
        { id: 'inventario', label: 'Inventario de Equipo', icon: Package },
      ];
    }

    if (role === 'microfono') {
      return [
        { id: 'microfono', label: 'Cabina de Locución', icon: Mic },
        { id: 'series', label: 'Consultar Series y GITs', icon: Layers },
        { id: 'resultados', label: 'Consultar Resultados', icon: Trophy },
      ];
    }

    // Cronometristas crono1..crono6
    return [
      { id: 'cronos', label: `Cronómetro Carril ${currentUser.lane}`, icon: Timer },
      { id: 'resultados', label: 'Resultados Oficiales', icon: Trophy },
    ];
  };

  const navItems = getAllowedTabs();

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Meet Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-cyan-500 to-sky-400 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-400/40 overflow-hidden shrink-0 relative">
              <Waves className="w-6 h-6 text-white absolute inset-0 m-auto" />
              {logoUrl && (
                <img 
                  src={logoUrl} 
                  alt="Logo Oficial" 
                  className="w-full h-full object-contain relative z-10"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-white">
                  SWIMCONTROL
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80">
                  6 CARRILES
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-xs sm:max-w-md">
                {competitionName}
              </p>
            </div>
          </div>

          {/* Right Header Controls: Logo button (Admin only), User Profile / Switcher (Admin only dropdown), Logout */}
          <div className="flex items-center gap-2.5">
            {/* Logo Manager Button - ONLY ADMINISTRATOR CAN CHANGE LOGO */}
            {isActualAdmin && onOpenLogoModal && (
              <button
                onClick={onOpenLogoModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition cursor-pointer"
                title="Agregar o cambiar el logotipo oficial de la competencia (Exclusivo Administrador)"
              >
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Agregar Logo</span>
              </button>
            )}

            {/* User Profile Badge: ONLY ADMINISTRATOR CAN SEE ALL AND SWITCH PREVIEWS */}
            {isActualAdmin && allUsers && onSelectPreviewUser ? (
              isPreviewMode && previewUser ? (
                /* Administrator in Preview Mode */
                <div className="flex items-center gap-2">
                  <button
                    onClick={onExitPreview}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer shadow-md shadow-amber-500/20 active:scale-95"
                    title="Salir del modo de vista previa y volver al panel de Administrador"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Volver a Admin</span>
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900/80 border border-amber-600/70 text-xs transition cursor-pointer shadow"
                      title="Cambiar vista previa a otro rol"
                    >
                      <Eye className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      <div className="text-left hidden sm:block">
                        <p className="font-bold text-xs text-amber-200 leading-tight">Vista: {previewUser.name}</p>
                        <p className="text-[10px] text-amber-400 uppercase font-mono">
                          Supervisando {previewUser.role} {previewUser.lane ? `(C${previewUser.lane})` : ''}
                        </p>
                      </div>
                      <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
                    </button>

                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 p-2 text-xs divide-y divide-slate-800">
                        <div className="px-3 py-2 flex items-center justify-between">
                          <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
                            Vistas Previas Disponibles
                          </span>
                          <span className="text-[9px] font-mono text-amber-400">SUPERVISIÓN</span>
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => {
                              onExitPreview?.();
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl transition flex items-center justify-between cursor-pointer bg-amber-950/40 hover:bg-amber-900/60 border border-amber-700 text-amber-200"
                          >
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4 text-amber-400" />
                              <div>
                                <p className="font-bold text-xs text-white">👑 Salir de Vista Previa</p>
                                <p className="text-[10px] text-amber-300">Regresar a mi panel de Administrador</p>
                              </div>
                            </div>
                          </button>
                        </div>
                        <div className="py-1 max-h-72 overflow-y-auto space-y-1">
                          <p className="px-2 pt-1 text-[10px] uppercase font-bold text-slate-400">
                            Cambiar a otra vista previa:
                          </p>
                          {allUsers.filter((u) => u.role !== 'admin').map((u) => (
                            <button
                              key={u.username}
                              onClick={() => {
                                onSelectPreviewUser(u);
                                setShowUserMenu(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center justify-between cursor-pointer ${
                                previewUser.username === u.username
                                  ? 'bg-amber-950/60 border border-amber-600 text-amber-200'
                                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${
                                  u.role === 'oficina' ? 'bg-emerald-400' :
                                  u.role === 'recepcion' ? 'bg-cyan-400' :
                                  u.role === 'mantenimiento' ? 'bg-blue-400' :
                                  u.role === 'microfono' ? 'bg-purple-400' : 'bg-sky-400'
                                }`} />
                                <div>
                                  <p className="font-bold text-xs">{u.name}</p>
                                  <p className="text-[10px] text-slate-400 font-mono">@{u.username}</p>
                                </div>
                              </div>
                              {u.lane && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900 text-cyan-200">
                                  Carril {u.lane}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Administrator in Normal Mode */
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-750 border border-slate-700 text-sm transition cursor-pointer"
                    title="Previsualizar pantallas de otros roles sin perder tu sesión de Administrador"
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="text-left hidden sm:block">
                      <p className="font-semibold text-xs leading-none text-slate-200">{currentUser.name}</p>
                      <p className="text-[10px] text-cyan-400 uppercase font-mono mt-0.5">
                        Rol: admin (Administrador)
                      </p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 p-2 text-xs divide-y divide-slate-800">
                      <div className="px-3 py-2 flex items-center justify-between">
                        <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
                          VISTA PREVIA DE OTROS ROLES
                        </span>
                        <span className="text-[9px] font-mono text-cyan-400">ADMINISTRADOR</span>
                      </div>
                      <div className="p-2 bg-slate-800/40 rounded-xl my-1">
                        <p className="text-[11px] text-slate-300 font-medium">
                          👁️ Selecciona un rol para ver su pantalla sin perder tu sesión de Administrador.
                        </p>
                      </div>
                      <div className="py-1 max-h-80 overflow-y-auto space-y-1">
                        {allUsers.filter((u) => u.role !== 'admin').map((u) => (
                          <button
                            key={u.username}
                            onClick={() => {
                              onSelectPreviewUser(u);
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl transition flex items-center justify-between cursor-pointer hover:bg-slate-800 text-slate-300 hover:text-white"
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${
                                u.role === 'oficina' ? 'bg-emerald-400' :
                                u.role === 'recepcion' ? 'bg-cyan-400' :
                                u.role === 'mantenimiento' ? 'bg-blue-400' :
                                u.role === 'microfono' ? 'bg-purple-400' : 'bg-sky-400'
                              }`} />
                              <div>
                                <p className="font-bold text-xs">{u.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono">@{u.username} • {u.role}</p>
                              </div>
                            </div>
                            {u.lane && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900 text-cyan-200">
                                Carril {u.lane}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            ) : (
              /* Non-Admin User: Fixed badge, NO dropdown, NO other users visible */
              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700/80 text-sm">
                <div className={`w-2.5 h-2.5 rounded-full ${
                  currentUser.role === 'admin' ? 'bg-amber-400' :
                  currentUser.role === 'oficina' ? 'bg-emerald-400' :
                  currentUser.role === 'recepcion' ? 'bg-cyan-400' :
                  currentUser.role === 'mantenimiento' ? 'bg-blue-400' :
                  currentUser.role === 'microfono' ? 'bg-purple-400' : 'bg-sky-400'
                }`} />
                <div className="text-left hidden sm:block">
                  <p className="font-semibold text-xs leading-none text-slate-200">{currentUser.name}</p>
                  <p className="text-[10px] text-cyan-400 uppercase font-mono mt-0.5">
                    Rol: {currentUser.role} {currentUser.lane ? `(Carril ${currentUser.lane})` : ''}
                  </p>
                </div>
              </div>
            )}

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 hover:text-white border border-rose-800/80 text-xs font-bold transition cursor-pointer"
              title="Cerrar Sesión del Sistema"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <nav className="bg-slate-950/70 border-t border-slate-800/80 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto px-4 flex space-x-1 sm:space-x-2 py-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-cyan-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
