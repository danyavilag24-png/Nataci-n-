import React, { useState } from 'react';
import { CompetitionConfig, UserAccount } from '../types/swimControl';
import { 
  Settings, 
  Image as ImageIcon, 
  Key, 
  Calendar, 
  Sparkles, 
  Save, 
  CheckCircle2, 
  Plus, 
  Lock,
  Waves,
  Database,
  Trash2,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';

interface ConfigViewProps {
  config: CompetitionConfig;
  onUpdateConfig: (newConfig: CompetitionConfig) => void;
  users: UserAccount[];
  onUpdateUserPassword: (username: string, newPass: string) => void;
  canEdit: boolean;
  specialStyles: Array<{ id: string; name: string; isSpecial: boolean; description: string }>;
  onAddSpecialStyle: (name: string, description: string) => void;
  onClearSwimmers?: () => void;
  onLoadDemoSwimmers?: () => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  config,
  onUpdateConfig,
  users,
  onUpdateUserPassword,
  canEdit,
  specialStyles,
  onAddSpecialStyle,
  onClearSwimmers,
  onLoadDemoSwimmers,
}) => {
  const [name, setName] = useState(config.name);
  const [day1Date, setDay1Date] = useState(config.day1Date);
  const [day2Date, setDay2Date] = useState(config.day2Date);
  const [day1Name, setDay1Name] = useState(config.day1Name);
  const [day2Name, setDay2Name] = useState(config.day2Name);
  const [poolName, setPoolName] = useState(config.poolName);
  const [useSpecial, setUseSpecial] = useState(config.useSpecialGitInterleaved);
  const [logoMain, setLogoMain] = useState(config.logoMain);
  const [logoLogin, setLogoLogin] = useState(config.logoLogin);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Password change state
  const [selectedUser, setSelectedUser] = useState(users[0]?.username || 'admin');
  const [newPassword, setNewPassword] = useState('');
  const [passChangedSuccess, setPassChangedSuccess] = useState(false);

  // Add Special Style state
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleDesc, setNewStyleDesc] = useState('');
  const [styleAddedSuccess, setStyleAddedSuccess] = useState(false);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      ...config,
      name,
      day1Date,
      day2Date,
      day1Name,
      day2Name,
      poolName,
      useSpecialGitInterleaved: useSpecial,
      logoMain,
      logoLogin,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) return;
    onUpdateUserPassword(selectedUser, newPassword.trim());
    setPassChangedSuccess(true);
    setNewPassword('');
    setTimeout(() => setPassChangedSuccess(false), 3000);
  };

  const handleCreateSpecialStyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStyleName.trim()) return;
    onAddSpecialStyle(newStyleName.trim(), newStyleDesc.trim());
    setNewStyleName('');
    setNewStyleDesc('');
    setStyleAddedSuccess(true);
    setTimeout(() => setStyleAddedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-cyan-400" />
            Configuración del Sistema y Competencia (Administrador)
          </h2>
          <p className="text-xs text-slate-400">
            Administración de jornadas de 2 días, logotipos, contraseñas de usuarios y estilos especiales.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Meet & Dates Settings */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" />
            Fechas y Datos de la Competencia (2 Días)
          </h3>

          <form onSubmit={handleSaveConfig} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nombre Oficial de la Competencia</label>
              <input
                type="text"
                required
                disabled={!canEdit}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Sede / Nombre de la Alberca</label>
              <input
                type="text"
                required
                disabled={!canEdit}
                value={poolName}
                onChange={(e) => setPoolName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Fecha Día 1</label>
                <input
                  type="date"
                  required
                  disabled={!canEdit}
                  value={day1Date}
                  onChange={(e) => setDay1Date(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Fecha Día 2</label>
                <input
                  type="date"
                  required
                  disabled={!canEdit}
                  value={day2Date}
                  onChange={(e) => setDay2Date(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre Jornada Día 1</label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={day1Name}
                  onChange={(e) => setDay1Name(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nombre Jornada Día 2</label>
                <input
                  type="text"
                  required
                  disabled={!canEdit}
                  value={day2Name}
                  onChange={(e) => setDay2Name(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            {/* Special GIT Interleaved Switch */}
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={useSpecial}
                  onChange={(e) => setUseSpecial(e.target.checked)}
                  className="w-4 h-4 text-cyan-500 rounded"
                />
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Usar GIT especial (Secuencia Intercalada)
                </span>
              </label>
              <p className="text-[11px] text-slate-400 pl-6">
                Regla obligatoria: GIT especial → Crol → GIT especial → Dorso. Los eventos especiales no se acumulan en un solo bloque.
              </p>
            </div>

            {canEdit && (
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Guardar Configuración de Competencia
              </button>
            )}

            {savedSuccess && (
              <p className="text-emerald-400 text-xs font-bold text-center">
                ✓ Configuración guardada exitosamente en MySQL
              </p>
            )}
          </form>
        </div>

        {/* Logos & Password Management */}
        <div className="space-y-6">
          {/* Logo Management */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-cyan-400" />
              Gestión de Logotipos Oficiales
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2 text-center">
                <span className="text-xs font-bold text-slate-300 block">Logo Inicio de Sesión</span>
                <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-tr from-blue-700 to-cyan-500 flex items-center justify-center text-white shadow overflow-hidden">
                  {logoLogin && (logoLogin.startsWith('data:') || logoLogin.startsWith('http')) ? (
                    <img src={logoLogin} alt="Logo Login" className="w-full h-full object-contain p-1" />
                  ) : (
                    <Waves className="w-8 h-8" />
                  )}
                </div>
                <input
                  type="text"
                  value={logoLogin}
                  onChange={(e) => setLogoLogin(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-300 font-mono truncate"
                  placeholder="URL o Data URL logo login"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2 text-center">
                <span className="text-xs font-bold text-slate-300 block">Logo Página Principal</span>
                <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-tr from-blue-700 to-cyan-500 flex items-center justify-center text-white shadow overflow-hidden">
                  {logoMain && (logoMain.startsWith('data:') || logoMain.startsWith('http')) ? (
                    <img src={logoMain} alt="Logo Principal" className="w-full h-full object-contain p-1" />
                  ) : (
                    <Waves className="w-8 h-8" />
                  )}
                </div>
                <input
                  type="text"
                  value={logoMain}
                  onChange={(e) => setLogoMain(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-300 font-mono truncate"
                  placeholder="URL o Data URL logo principal"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Se sincroniza con el botón <strong>"Agregar Logo"</strong> de la barra superior y se almacena en la tabla <code className="text-cyan-400">configuracion</code> de MySQL.
            </p>
          </div>

          {/* User Password Management */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-amber-400" />
              Administración de Contraseñas (password_hash)
            </h3>

            <form onSubmit={handleChangePassword} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Seleccionar Usuario</label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  {users.map((u) => (
                    <option key={u.username} value={u.username}>
                      {u.name} (@{u.username})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nueva Contraseña</label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Ingresa la nueva contraseña"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>

              {canEdit && (
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-xs text-white transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" /> Actualizar Contraseña en MySQL
                </button>
              )}

              {passChangedSuccess && (
                <p className="text-emerald-400 text-xs font-bold text-center">
                  ✓ Contraseña actualizada correctamente
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Special Styles Creator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Catálogo de Estilos Especiales Día 1
            </h3>
            <p className="text-xs text-slate-400">
              Estilos lúdicos y de destreza que se intercalan durante la primera jornada de competencia.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {specialStyles.map((st) => (
            <div key={st.id} className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-1">
              <span className="font-bold text-sm text-amber-300 block">{st.name}</span>
              <p className="text-xs text-slate-300">{st.description}</p>
              <span className="text-[10px] text-cyan-400 font-mono block pt-1">Identificador: {st.id}</span>
            </div>
          ))}
        </div>

        {canEdit && (
          <form onSubmit={handleCreateSpecialStyle} className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-3">
            <input
              type="text"
              required
              value={newStyleName}
              onChange={(e) => setNewStyleName(e.target.value)}
              placeholder="Nombre del nuevo estilo (ej. Relevo Australiano)"
              className="w-full sm:flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={newStyleDesc}
              onChange={(e) => setNewStyleDesc(e.target.value)}
              placeholder="Descripción de la prueba"
              className="w-full sm:flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-xs text-white shrink-0 cursor-pointer"
            >
              Crear Estilo Especial
            </button>
          </form>
        )}

        {styleAddedSuccess && (
          <p className="text-emerald-400 text-xs font-bold">
            ✓ Nuevo estilo especial guardado en MySQL
          </p>
        )}
      </div>

      {/* Database Maintenance and Cleared State Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              Mantenimiento de Base de Datos y Tiempos
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Administración de participantes y tiempos de competencia. Permite reiniciar la base de datos manteniendo los incisos oficiales (Dorso, Pecho, Crol, Mariposa y Especiales).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && onClearSwimmers && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('¿Confirmas que deseas limpiar todos los competidores y sus tiempos? Los estilos e incisos (Dorso, Pecho, etc.) y la configuración permanecerán intactos.')) {
                    onClearSwimmers();
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Vaciar Competidores y Tiempos
              </button>
            )}

            {canEdit && onLoadDemoSwimmers && (
              <button
                type="button"
                onClick={onLoadDemoSwimmers}
                className="px-4 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Cargar Competidores Demo (76)
              </button>
            )}
          </div>
        </div>

        {/* Incisos Preserved Status Grid */}
        <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/60 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Incisos y Estilos Preservados en el Sistema:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="font-bold text-cyan-300 block">50m Crol Libre</span>
              <span className="text-[10px] text-slate-400">Inciso Velocidad • Día 1</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="font-bold text-cyan-300 block">50m Dorso</span>
              <span className="text-[10px] text-slate-400">Inciso Técnico • Día 1</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="font-bold text-indigo-300 block">50m Pecho</span>
              <span className="text-[10px] text-slate-400">Inciso Oficial • Día 2</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="font-bold text-indigo-300 block">50m Mariposa</span>
              <span className="text-[10px] text-slate-400">Inciso Oficial • Día 2</span>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/60">
              <span className="font-bold text-amber-300 block">KIT Perrito</span>
              <span className="text-[10px] text-slate-400">Especial Intercalado • Día 1</span>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/60">
              <span className="font-bold text-amber-300 block">KIT Patada Crol Tabla</span>
              <span className="text-[10px] text-slate-400">Especial Intercalado • Día 1</span>
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/60">
              <span className="font-bold text-amber-300 block">Nado Subacuático</span>
              <span className="text-[10px] text-slate-400">Especial Destreza • Día 1</span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <span className="font-bold text-emerald-300 block">6 Carriles Oficiales</span>
              <span className="text-[10px] text-slate-400">Siembra 3-4-2-5-1-6</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
