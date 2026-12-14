import React, { useState, useRef } from 'react';
import { BrandLogo } from './BrandLogo';
import { HeroShowcaseImage } from './HeroShowcaseImage';
import { BlobButton } from './AnimatedButtons';
import { ThemeMode } from '../utils/theme';
import {
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Sun,
  Moon,
} from 'lucide-react';

interface LoginViewProps {
  onAuthenticate: (
    username: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onEnterPreview: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  brandName?: string;
  competitionName: string;
  logoUrl?: string;
  heroImageUrl?: string;
  day1Name?: string;
  day2Name?: string;
  sessionExpiredNotice?: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onAuthenticate,
  onEnterPreview,
  theme,
  onToggleTheme,
  brandName = 'SWIMCONTROL',
  logoUrl,
  heroImageUrl,
  sessionExpiredNotice = '',
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const usernameInputRef = useRef<HTMLInputElement>(null);

  const isLight = theme === 'light';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const result = await onAuthenticate(username, password);
      if (!result.ok) {
        setErrorMessage(result.error || 'No se pudo iniciar sesión.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isLight ? 'bg-[#f8fafc] text-[#0f172a]' : 'bg-[#030816] text-slate-100'
      }`}
    >
      {/* ================================================================= */}
      {/* NAV SUPERIOR LIMPIA: Marca — Tema — Acceso rápido a Vista Previa  */}
      {/* ================================================================= */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors ${
          isLight
            ? 'bg-[#ffffff]/90 border-[#e2e8f0]'
            : 'bg-[#030816]/88 border-slate-800/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Marca */}
          <a
            href="#inicio"
            className={`flex items-center gap-2.5 text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 ${
              isLight ? 'text-[#0f172a]' : 'text-white'
            }`}
          >
            <BrandLogo logoUrl={logoUrl} alt={`Logo ${brandName}`} sizeClass="w-8 h-8" iconClass="w-5 h-5" />
            <span>{brandName}</span>
          </a>

          {/* Controles derechos: Modo Claro / Oscuro + Vista Previa */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              aria-pressed={isLight}
              title={isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isLight
                  ? 'bg-[#f1f5f9] hover:bg-[#e2e8f0] border-[#cbd5e1] text-[#1e293b]'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-200'
              }`}
            >
              {isLight ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden sm:inline">Oscuro</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onEnterPreview}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isLight
                  ? 'bg-[#ffffff] hover:bg-[#f0f9ff] border-[#7dd3fc] text-[#0369a1] shadow-xs'
                  : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-sky-300 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Vista Previa</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* CONTENIDO PRINCIPAL: HERO SPLIT LIMPIO                            */}
      {/* ================================================================= */}
      <main className="flex-1 flex items-center relative overflow-hidden">
        {/* Fondo sutil técnico con cuadrícula tenue y halo azul tras la tarjeta de acceso */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            isLight
              ? 'bg-[radial-gradient(ellipse_at_78%_48%,rgba(14,165,233,0.14),transparent_55%),radial-gradient(ellipse_at_22%_35%,rgba(37,99,235,0.08),transparent_52%)]'
              : 'bg-[radial-gradient(ellipse_at_78%_48%,rgba(14,165,233,0.16),transparent_55%),radial-gradient(ellipse_at_22%_35%,rgba(37,99,235,0.10),transparent_52%)]'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)] ${
            isLight
              ? 'opacity-[0.30] [background-image:linear-gradient(to_right,rgba(14,165,233,0.28)_1px,transparent_1px),linear-gradient(to_bottom,rgba(14,165,233,0.28)_1px,transparent_1px)]'
              : 'opacity-[0.14] [background-image:linear-gradient(to_right,rgba(56,189,248,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.35)_1px,transparent_1px)]'
          }`}
        />

        <section
          id="inicio"
          aria-labelledby="titulo-inicio"
          className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Columna Izquierda: Propuesta + Imagen Centrada Estética + Botón Vista Previa */}
            <div className="lg:col-span-7 flex flex-col items-center text-center space-y-6">
              <div className="space-y-4 max-w-2xl">
                <h1
                  id="titulo-inicio"
                  className={`text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] [text-wrap:balance] ${
                    isLight ? 'text-[#0f172a]' : 'text-white'
                  }`}
                >
                  Control integral para competencias de natación
                </h1>
                <p
                  className={`text-base sm:text-lg leading-relaxed max-w-xl mx-auto ${
                    isLight ? 'text-[#475569]' : 'text-slate-400'
                  }`}
                >
                  La plataforma oficial para gestionar jornadas, series y tiempos en tiempo real.
                </p>
              </div>

              {/* Imagen principal centrada y estética (editable por el administrador) */}
              <div className="w-full max-w-[460px] mx-auto pt-1">
                <div
                  className={`rounded-2xl border p-2.5 shadow-2xl ring-1 ${
                    isLight
                      ? 'border-[#e2e8f0] bg-[#ffffff] shadow-sky-900/10 ring-black/5'
                      : 'border-slate-800/90 bg-slate-900/55 shadow-blue-950/60 ring-white/5'
                  }`}
                >
                  <HeroShowcaseImage
                    imageUrl={heroImageUrl}
                    alt={`Alberca oficial - ${brandName}`}
                  />
                </div>
              </div>

              {/* Acción de Vista Previa sin datos reales */}
              <div className="flex flex-col items-center gap-2 pt-1">
                <BlobButton
                  type="button"
                  variant="primary"
                  onClick={onEnterPreview}
                  className="px-7 py-3 rounded-full font-semibold text-sm shadow-lg shadow-sky-500/25 whitespace-nowrap"
                >
                  <span>Vista Previa</span>
                  <ArrowRight className="w-4 h-4" />
                </BlobButton>
                <span className={`text-xs ${isLight ? 'text-[#64748b]' : 'text-slate-500'}`}>
                  Explora la aplicación en modo prueba sin mostrar datos reales
                </span>
              </div>
            </div>

            {/* Columna Derecha: Tarjeta de Inicio de Sesión */}
            <div id="acceso" className="lg:col-span-5 flex justify-center lg:justify-end">
              <div
                className={`w-full max-w-[430px] rounded-3xl border p-7 sm:p-8 space-y-6 backdrop-blur-xl transition-colors ${
                  isLight
                    ? 'bg-[#ffffff]/95 border-[#bae6fd] shadow-[0_20px_60px_-15px_rgba(14,165,233,0.18)]'
                    : 'bg-[#050d21]/95 border-sky-500/35 shadow-[0_0_60px_-15px_rgba(14,165,233,0.35)]'
                }`}
              >
                <div className="space-y-1.5 text-center">
                  <h2
                    className={`text-2xl font-bold tracking-tight ${
                      isLight ? 'text-[#0f172a]' : 'text-white'
                    }`}
                  >
                    Iniciar Sesión
                  </h2>
                  <p className={`text-sm ${isLight ? 'text-[#64748b]' : 'text-slate-400'}`}>
                    Accede a tu cuenta de {brandName}
                  </p>
                </div>

                {sessionExpiredNotice && (
                  <div
                    role="status"
                    className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      isLight
                        ? 'bg-[#fffbeb] border-[#fcd34d] text-[#92400e]'
                        : 'bg-amber-950/70 border-amber-700/70 text-amber-200'
                    }`}
                  >
                    <ShieldAlert className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#d97706]' : 'text-amber-400'}`} />
                    <span>{sessionExpiredNotice}</span>
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                      isLight
                        ? 'bg-[#fff1f2] border-[#fda4af] text-[#9f1239]'
                        : 'bg-rose-950/80 border-rose-800 text-rose-200'
                    }`}
                  >
                    <ShieldAlert className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#e11d48]' : 'text-rose-400'}`} />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className={`block text-xs font-semibold mb-1.5 ${
                        isLight ? 'text-[#334155]' : 'text-slate-300'
                      }`}
                    >
                      Usuario
                    </label>
                    <input
                      ref={usernameInputRef}
                      id="login-username"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors ${
                        isLight
                          ? 'bg-[#f8fafc] border-[#cbd5e1] text-[#0f172a] placeholder:text-[#94a3b8]'
                          : 'bg-slate-900/80 border-slate-700/80 text-white placeholder:text-slate-500'
                      }`}
                      placeholder="Ingresa tu usuario"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className={`block text-xs font-semibold mb-1.5 ${
                        isLight ? 'text-[#334155]' : 'text-slate-300'
                      }`}
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={`w-full pl-4 pr-11 py-3 border rounded-xl text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors ${
                          isLight
                            ? 'bg-[#f8fafc] border-[#cbd5e1] text-[#0f172a] placeholder:text-[#94a3b8]'
                            : 'bg-slate-900/80 border-slate-700/80 text-white placeholder:text-slate-500'
                        }`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        className={`absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer ${
                          isLight
                            ? 'text-[#64748b] hover:text-[#0f172a]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <BlobButton
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-full font-bold text-sm shadow-lg shadow-sky-500/30 mt-2"
                  >
                    <span>{isSubmitting ? 'Verificando acceso...' : 'Iniciar Sesión'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </BlobButton>
                </form>

                <div
                  className={`pt-4 border-t flex items-center justify-center gap-2 text-xs ${
                    isLight
                      ? 'border-[#e2e8f0] text-[#64748b]'
                      : 'border-slate-800/80 text-slate-400'
                  }`}
                >
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${isLight ? 'text-[#059669]' : 'text-emerald-400'}`} />
                  <span>Acceso cifrado por rol · Cierre automático por inactividad</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Pie discreto */}
      <footer
        aria-label="Pie de página"
        className={`border-t py-4 px-4 sm:px-6 lg:px-8 transition-colors ${
          isLight
            ? 'border-[#e2e8f0] bg-[#ffffff]'
            : 'border-slate-800/60 bg-[#030816]'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto flex items-center justify-center text-center text-xs ${
            isLight ? 'text-[#64748b]' : 'text-slate-500'
          }`}
        >
          <p>
            © 2026 <strong className={isLight ? 'text-[#0f172a]' : 'text-slate-300'}>{brandName}</strong> · Control de Competencias de Natación
          </p>
        </div>
      </footer>
    </div>
  );
};
