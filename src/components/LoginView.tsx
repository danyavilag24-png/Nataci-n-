import React, { useState } from 'react';
import { UserAccount } from '../types/swimControl';
import { 
  Waves, 
  Lock, 
  User, 
  KeyRound, 
  ShieldAlert, 
  ArrowRight, 
  Timer, 
  Mic, 
  ClipboardCheck, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

interface LoginViewProps {
  users: UserAccount[];
  onLoginSuccess: (user: UserAccount) => void;
  competitionName: string;
  logoUrl?: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  users,
  onLoginSuccess,
  competitionName,
  logoUrl,
}) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Natacion2026!');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase()
    );

    if (!found) {
      setErrorMessage(`El usuario "${username}" no está registrado en el sistema.`);
      return;
    }

    if (found.password !== password) {
      setErrorMessage('Contraseña incorrecta. (Contraseña inicial: Natacion2026!)');
      return;
    }

    onLoginSuccess(found);
  };

  // Quick switch chips for testing each specific role
  const handleQuickSelect = (u: UserAccount) => {
    setUsername(u.username);
    setPassword(u.password);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 via-cyan-500 to-sky-400 items-center justify-center shadow-xl shadow-cyan-500/25 ring-4 ring-cyan-500/20 mb-2 overflow-hidden relative">
            <Waves className="w-9 h-9 text-white absolute inset-0 m-auto" />
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo Oficial" 
                className="w-full h-full object-contain p-1 relative z-10" 
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
          </div>
          <div className="flex items-center justify-center gap-2">
            <h1 className="text-3xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-white">
              SWIMCONTROL
            </h1>
            <span className="px-2 py-0.5 text-xs font-bold rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
              6 CARRILES
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            {competitionName}
          </p>
          <p className="text-[11px] text-cyan-400 font-mono">
            Sistema Oficial de Gestión de Competencias de Natación
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              Inicio de Sesión Único
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ingresa con tu cuenta oficial para acceder a tu panel de rol asignado.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Usuario</span>
                <span className="text-[10px] text-slate-400">admin, oficina, microfono, crono1..6</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="ej. admin o crono1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Contraseña</span>
                <span className="text-[10px] font-mono text-cyan-400">Inicial: Natacion2026!</span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black text-sm tracking-wide shadow-lg shadow-cyan-600/30 transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <span>Acceder al Sistema</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Role Quick Selector chips */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Probar Cuentas Rápidas por Rol:
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickSelect(users.find((u) => u.role === 'admin') || users[0])}
                className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/80 text-amber-300 font-bold text-left transition cursor-pointer truncate"
                title="Administrador (Acceso total)"
              >
                👑 Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect(users.find((u) => u.role === 'oficina') || users[1])}
                className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 text-emerald-300 font-bold text-left transition cursor-pointer truncate"
                title="Oficina Mayor (Asistencia y Series)"
              >
                📋 Oficina
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect(users.find((u) => u.role === 'recepcion') || users[2])}
                className="p-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/80 text-cyan-300 font-bold text-left transition cursor-pointer truncate"
                title="Recepción y Acreditaciones (Check-in y Taquilla)"
              >
                🎟️ Recepción
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect(users.find((u) => u.role === 'mantenimiento') || users[3])}
                className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-800/80 text-blue-300 font-bold text-left transition cursor-pointer truncate"
                title="Mantenimiento Técnico (Fosa, Bombas y Caldera)"
              >
                🔧 Mantenimiento
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect(users.find((u) => u.role === 'microfono') || users[4])}
                className="p-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800/80 text-purple-300 font-bold text-left transition cursor-pointer truncate sm:col-span-2"
                title="Micrófono (Lectura y Voceo)"
              >
                🎤 Micrófono Oficial
              </button>
            </div>

            {/* 6 Chronos buttons */}
            <div className="pt-1">
              <span className="text-[10px] text-slate-400 block mb-1">Cronometristas de Carril:</span>
              <div className="grid grid-cols-6 gap-1">
                {[1, 2, 3, 4, 5, 6].map((l) => {
                  const cronoUser = users.find((u) => u.username === `crono${l}`);
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => cronoUser && handleQuickSelect(cronoUser)}
                      className="py-1 px-1 rounded-lg bg-slate-800 hover:bg-cyan-900/60 border border-slate-700 text-cyan-300 font-mono font-bold text-[10px] text-center transition cursor-pointer"
                      title={`Cronometrista Carril ${l}`}
                    >
                      C{l}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-slate-400 space-y-1">
          <p>Base de datos: <strong className="text-slate-200">swimcontrol</strong> • PDO & MySQL</p>
          <p className="text-[11px] text-slate-400">
            Contraseña inicial de todos los usuarios: <span className="font-mono text-cyan-400">Natacion2026!</span>
          </p>
        </div>
      </div>
    </div>
  );
};
