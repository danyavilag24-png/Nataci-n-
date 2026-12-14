import React, { useState, useEffect, useRef } from 'react';
import { CompetitionConfig, UserAccount } from '../types/swimControl';
import { BrandLogo } from './BrandLogo';
import { HeroShowcaseImage } from './HeroShowcaseImage';
import { BlobButton } from './AnimatedButtons';
import {
  compressImageFileToDataUrl,
  sanitizeBrandName,
  sanitizeLogoUrl,
  validatePasswordStrength,
} from '../utils/security';
import { 
  Settings, 
  Image as ImageIcon, 
  Key, 
  Calendar, 
  Sparkles, 
  Save, 
  CheckCircle2, 
  Lock,
  Database,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Upload,
  Type,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';

interface ConfigViewProps {
  config: CompetitionConfig;
  onUpdateConfig: (newConfig: CompetitionConfig) => void;
  users: UserAccount[];
  currentUser?: UserAccount;
  canManageOtherPasswords?: boolean;
  onUpdateUserPassword: (
    username: string,
    newPass: string,
    currentAdminPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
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
  currentUser,
  canManageOtherPasswords = false,
  onUpdateUserPassword,
  canEdit,
  specialStyles,
  onAddSpecialStyle,
  onClearSwimmers,
  onLoadDemoSwimmers,
}) => {
  const ownUsername = currentUser?.username || users[0]?.username || 'admin';
  const [brandName, setBrandName] = useState(config.brandName || 'SWIMCONTROL');
  const [name, setName] = useState(config.name);
  const [day1Date, setDay1Date] = useState(config.day1Date);
  const [day2Date, setDay2Date] = useState(config.day2Date);
  const [day1Name, setDay1Name] = useState(config.day1Name);
  const [day2Name, setDay2Name] = useState(config.day2Name);
  const [poolName, setPoolName] = useState(config.poolName);
  const [useSpecial, setUseSpecial] = useState(config.useSpecialGitInterleaved);
  const [logoMain, setLogoMain] = useState(config.logoMain);
  const [logoLogin, setLogoLogin] = useState(config.logoLogin);
  const [heroImageUrl, setHeroImageUrl] = useState(config.heroImageUrl || '');

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [brandSavedSuccess, setBrandSavedSuccess] = useState(false);
  const [heroSavedSuccess, setHeroSavedSuccess] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [heroError, setHeroError] = useState('');
  const [confirmClearDb, setConfirmClearDb] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const heroFileInputRef = useRef<HTMLInputElement>(null);

  // Password change state (restricted to own account unless Super Usuario)
  const [selectedUser, setSelectedUser] = useState(
    canManageOtherPasswords ? users[0]?.username || ownUsername : ownUsername
  );
  const [currentAdminPassword, setCurrentAdminPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passError, setPassError] = useState('');
  const [passChangedSuccess, setPassChangedSuccess] = useState(false);

  // Add Special Style state
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleDesc, setNewStyleDesc] = useState('');
  const [styleAddedSuccess, setStyleAddedSuccess] = useState(false);

  useEffect(() => {
    if (!canManageOtherPasswords) {
      setSelectedUser(ownUsername);
    }
  }, [canManageOtherPasswords, ownUsername]);

  useEffect(() => {
    setBrandName(config.brandName || 'SWIMCONTROL');
    setLogoMain(config.logoMain);
    setLogoLogin(config.logoLogin);
    setHeroImageUrl(config.heroImageUrl || '');
  }, [config.brandName, config.logoMain, config.logoLogin, config.heroImageUrl]);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedBrand = sanitizeBrandName(brandName);
    const safeLogo = sanitizeLogoUrl(logoMain) || '/logo-swimcontrol.svg';
    setBrandName(cleanedBrand);
    setLogoMain(safeLogo);
    setLogoLogin(safeLogo);
    setLogoError('');
    onUpdateConfig({
      ...config,
      brandName: cleanedBrand,
      name: name.trim() || config.name,
      day1Date,
      day2Date,
      day1Name,
      day2Name,
      poolName,
      useSpecialGitInterleaved: useSpecial,
      logoMain: safeLogo,
      logoLogin: safeLogo,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSaveBrandAndLogo = (e: React.FormEvent) => {
    e.preventDefault();
    setLogoError('');
    const cleanedBrand = sanitizeBrandName(brandName);
    const safeLogo = sanitizeLogoUrl(logoMain);
    if (!safeLogo) {
      setLogoError('La URL del logotipo no es válida o no es segura. Usa https://, una ruta local (/...) o sube una imagen PNG/JPG/WEBP.');
      return;
    }
    setBrandName(cleanedBrand);
    setLogoMain(safeLogo);
    setLogoLogin(safeLogo);
    onUpdateConfig({
      ...config,
      brandName: cleanedBrand,
      logoMain: safeLogo,
      logoLogin: safeLogo,
    });
    setBrandSavedSuccess(true);
    setTimeout(() => setBrandSavedSuccess(false), 3000);
  };

  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoError('');
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file, 256);
      const cleanedBrand = sanitizeBrandName(brandName);
      setLogoMain(compressedDataUrl);
      setLogoLogin(compressedDataUrl);
      onUpdateConfig({
        ...config,
        brandName: cleanedBrand,
        logoMain: compressedDataUrl,
        logoLogin: compressedDataUrl,
      });
      setBrandSavedSuccess(true);
      setTimeout(() => setBrandSavedSuccess(false), 3000);
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'No se pudo procesar la imagen.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRestoreDefaultLogo = () => {
    const defaultLogo = '/logo-swimcontrol.svg';
    const cleanedBrand = sanitizeBrandName(brandName);
    setLogoError('');
    setLogoMain(defaultLogo);
    setLogoLogin(defaultLogo);
    onUpdateConfig({
      ...config,
      brandName: cleanedBrand,
      logoMain: defaultLogo,
      logoLogin: defaultLogo,
    });
    setBrandSavedSuccess(true);
    setTimeout(() => setBrandSavedSuccess(false), 3000);
  };

  const handleSaveHeroImage = (e: React.FormEvent) => {
    e.preventDefault();
    setHeroError('');
    const trimmed = heroImageUrl.trim();
    if (!trimmed) {
      onUpdateConfig({ ...config, heroImageUrl: '' });
      setHeroSavedSuccess(true);
      setTimeout(() => setHeroSavedSuccess(false), 3000);
      return;
    }
    const safeUrl = sanitizeLogoUrl(trimmed);
    if (!safeUrl) {
      setHeroError('La URL de la imagen no es válida o segura. Usa https:// o sube una imagen PNG/JPG/WEBP.');
      return;
    }
    setHeroImageUrl(safeUrl);
    onUpdateConfig({ ...config, heroImageUrl: safeUrl });
    setHeroSavedSuccess(true);
    setTimeout(() => setHeroSavedSuccess(false), 3000);
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHeroError('');
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file, 1280, {
        maxBytes: 4 * 1024 * 1024,
        mimeType: 'image/jpeg',
        quality: 0.86,
      });
      setHeroImageUrl(compressedDataUrl);
      onUpdateConfig({ ...config, heroImageUrl: compressedDataUrl });
      setHeroSavedSuccess(true);
      setTimeout(() => setHeroSavedSuccess(false), 3000);
    } catch (err) {
      setHeroError(err instanceof Error ? err.message : 'No se pudo procesar la imagen de portada.');
    } finally {
      if (heroFileInputRef.current) {
        heroFileInputRef.current.value = '';
      }
    }
  };

  const handleRestoreDefaultHero = () => {
    setHeroError('');
    setHeroImageUrl('');
    onUpdateConfig({ ...config, heroImageUrl: '' });
    setHeroSavedSuccess(true);
    setTimeout(() => setHeroSavedSuccess(false), 3000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    const targetUsername = canManageOtherPasswords ? selectedUser : ownUsername;
    if (!canManageOtherPasswords && targetUsername !== ownUsername) {
      setPassError('Solo el Super Usuario puede cambiar la contraseña de las demás cuentas.');
      return;
    }
    if (!currentAdminPassword) {
      setPassError(
        canManageOtherPasswords
          ? 'Ingresa tu contraseña actual de Super Usuario para autorizar el cambio.'
          : 'Ingresa tu contraseña actual de Administrador para autorizar el cambio.'
      );
      return;
    }
    const check = validatePasswordStrength(newPassword);
    if (!check.valid) {
      setPassError(check.reason || 'Contraseña demasiado débil.');
      return;
    }
    const result = await onUpdateUserPassword(
      targetUsername,
      newPassword.trim(),
      currentAdminPassword
    );
    if (!result.ok) {
      setPassError(result.error || 'No se pudo actualizar la contraseña.');
      return;
    }
    setPassChangedSuccess(true);
    setCurrentAdminPassword('');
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
            Configuración del Sistema y Competencia ({canManageOtherPasswords ? 'Super Usuario' : 'Administrador'})
          </h2>
          <p className="text-xs text-slate-400">
            {canManageOtherPasswords
              ? 'Administración total de jornadas de 2 días, logotipos, contraseñas de todas las cuentas y estilos especiales.'
              : 'Administración de jornadas de 2 días, logotipos y estilos especiales. El cambio de contraseñas de otras cuentas es exclusivo del Super Usuario.'}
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
              <BlobButton
                type="submit"
                variant="cyan"
                className="w-full py-2.5 rounded-full font-bold shadow-lg shadow-cyan-600/30"
              >
                <Save className="w-4 h-4" /> Guardar Configuración de Competencia
              </BlobButton>
            )}

            {savedSuccess && (
              <p className="text-emerald-400 text-xs font-bold text-center">
                ✓ Configuración guardada exitosamente
              </p>
            )}
          </form>
        </div>

        {/* Logos & Password Management */}
        <div className="space-y-6">
          {/* Brand Name & Logo Management */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-cyan-400" />
              Nombre de Marca y Logotipo
            </h3>

            <form onSubmit={handleSaveBrandAndLogo} className="space-y-4 text-xs sm:text-sm">
              {/* Live Header Preview */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandLogo
                    logoUrl={logoMain}
                    alt="Vista previa logotipo"
                    sizeClass="w-9 h-9"
                    iconClass="w-5 h-5"
                  />
                  <span className="font-extrabold text-base tracking-tight text-white truncate">
                    {brandName.trim() || 'SWIMCONTROL'}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">Vista previa</span>
              </div>

              {/* Brand Name Input */}
              <div>
                <label
                  htmlFor="config-brand-name"
                  className="block text-slate-300 font-semibold mb-1 flex items-center gap-1.5"
                >
                  <Type className="w-3.5 h-3.5 text-cyan-400" />
                  Nombre junto al Logo (Barra Superior, Inicio y Pie)
                </label>
                <input
                  id="config-brand-name"
                  type="text"
                  required
                  maxLength={48}
                  disabled={!canEdit}
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ej. SWIMCONTROL o Club Acuático"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Upload or URL for Logo */}
              <div className="space-y-2.5">
                <label htmlFor="config-logo-url" className="block text-slate-300 font-semibold">
                  Imagen del Logotipo (PNG, JPG, WEBP o URL HTTPS)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {canEdit && (
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-300 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir Imagen</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleLogoFileUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={handleRestoreDefaultLogo}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 cursor-pointer transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Restaurar Logo</span>
                    </button>
                  )}
                </div>

                <input
                  id="config-logo-url"
                  type="text"
                  disabled={!canEdit}
                  value={logoMain}
                  onChange={(e) => {
                    setLogoError('');
                    setLogoMain(e.target.value);
                    setLogoLogin(e.target.value);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                  placeholder="https://... o /logo-swimcontrol.svg"
                />
                {logoError && (
                  <p className="text-rose-400 text-xs font-medium flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{logoError}</span>
                  </p>
                )}
              </div>

              {canEdit && (
                <BlobButton
                  type="submit"
                  variant="cyan"
                  className="w-full py-2.5 rounded-full font-bold text-xs sm:text-sm"
                >
                  <Save className="w-4 h-4" /> Guardar Nombre y Logotipo
                </BlobButton>
              )}

              {brandSavedSuccess && (
                <p className="text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Nombre y logotipo actualizados en toda la página
                </p>
              )}
            </form>
          </div>

          {/* Home Hero Image Management (Admin customizable) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-sky-400" />
              Imagen Principal de Inicio (Portada)
            </h3>

            <form onSubmit={handleSaveHeroImage} className="space-y-4 text-xs sm:text-sm">
              <div className="max-w-sm mx-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-2">
                <HeroShowcaseImage
                  imageUrl={heroImageUrl}
                  alt="Vista previa de imagen de inicio"
                />
              </div>

              <div className="space-y-2.5">
                <label htmlFor="config-hero-url" className="block text-slate-300 font-semibold">
                  Cambiar Imagen de Portada (PNG, JPG, WEBP o URL HTTPS)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {canEdit && (
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-sky-300 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir Foto</span>
                      <input
                        ref={heroFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleHeroFileUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={handleRestoreDefaultHero}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 cursor-pointer transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Restaurar Imagen</span>
                    </button>
                  )}
                </div>

                <input
                  id="config-hero-url"
                  type="text"
                  disabled={!canEdit}
                  value={heroImageUrl}
                  onChange={(e) => {
                    setHeroError('');
                    setHeroImageUrl(e.target.value);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:border-sky-500"
                  placeholder="https://... (dejar vacío para imagen oficial)"
                />
                {heroError && (
                  <p className="text-rose-400 text-xs font-medium flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{heroError}</span>
                  </p>
                )}
              </div>

              {canEdit && (
                <BlobButton
                  type="submit"
                  variant="primary"
                  className="w-full py-2.5 rounded-full font-bold text-xs sm:text-sm"
                >
                  <Save className="w-4 h-4" /> Guardar Imagen de Inicio
                </BlobButton>
              )}

              {heroSavedSuccess && (
                <p className="text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Imagen de portada actualizada en la pantalla de inicio
                </p>
              )}
            </form>
          </div>

          {/* User Password Management */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-amber-400" />
              Protocolo de Seguridad y Contraseñas (PBKDF2)
            </h3>

            <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-800/60 text-[11px] text-emerald-200 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {canManageOtherPasswords
                  ? 'Acceso Super Usuario · Gestión completa de contraseñas'
                  : 'Protección reforzada activa'}
              </p>
              <p className="text-emerald-300/80">
                Cifrado PBKDF2-SHA256 (150k), bloqueo progresivo por intentos fallidos y cierre automático por 15 min de inactividad.
              </p>
            </div>

            {!canManageOtherPasswords && (
              <div
                role="note"
                data-testid="admin-password-restriction-notice"
                className="p-3.5 rounded-xl bg-amber-950/45 border border-amber-700/70 text-xs text-amber-200 space-y-1"
              >
                <p className="font-bold flex items-center gap-1.5 text-amber-300">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  Permiso restringido para cuenta Administrador
                </p>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  No puedes cambiar la contraseña de las demás cuentas del sistema. Solo el <strong>Super Usuario</strong> tiene autorización para gestionar otras cuentas. Aquí únicamente puedes actualizar tu propia contraseña.
                </p>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3 text-xs sm:text-sm">
              {canManageOtherPasswords ? (
                <div>
                  <label htmlFor="config-password-user-select" className="block text-slate-300 font-semibold mb-1">
                    Seleccionar Cuenta del Sistema
                  </label>
                  <select
                    id="config-password-user-select"
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    {users.map((u) => (
                      <option key={u.username} value={u.username}>
                        {u.name} (@{u.username})
                        {u.role === 'superadmin'
                          ? ' · Super Usuario'
                          : u.role === 'admin'
                          ? ' · Administrador'
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Cuenta Autorizada</label>
                  <div className="w-full bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 flex items-center justify-between gap-2">
                    <span className="font-semibold truncate">
                      {currentUser?.name || 'Administrador'} (@{ownUsername})
                    </span>
                    <span className="text-[10px] font-mono text-amber-300 shrink-0">
                      Solo tu cuenta
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  {canManageOtherPasswords
                    ? 'Tu Contraseña Actual de Super Usuario'
                    : 'Tu Contraseña Actual de Administrador'}
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentAdminPassword}
                  onChange={(e) => {
                    setPassError('');
                    setCurrentAdminPassword(e.target.value);
                  }}
                  placeholder="Confirma tu contraseña actual"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Nueva Contraseña (10+ caracteres, mayúscula, minúscula, número y símbolo)
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setPassError('');
                      setNewPassword(e.target.value);
                    }}
                    placeholder="Ej. Alberca#2026!"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-3 pr-10 py-2 text-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Ocultar nueva contraseña' : 'Mostrar nueva contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passError && (
                  <p className="text-rose-400 text-xs font-medium mt-1.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{passError}</span>
                  </p>
                )}
              </div>

              {canEdit && (
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 font-bold text-xs text-white transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />{' '}
                  {canManageOtherPasswords
                    ? 'Actualizar Contraseña Segura'
                    : 'Actualizar Mi Contraseña'}
                </button>
              )}

              {passChangedSuccess && (
                <p className="text-emerald-400 text-xs font-bold text-center">
                  ✓ Contraseña cifrada y actualizada correctamente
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
            ✓ Nuevo estilo especial guardado exitosamente
          </p>
        )}
      </div>

      {/* Competitor Reset and Cleared State Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-400" />
              Mantenimiento de Registros y Tiempos
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Administración de participantes y tiempos de competencia. Permite reiniciar los registros manteniendo los incisos oficiales (Dorso, Pecho, Crol, Mariposa y Especiales).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && onClearSwimmers && (
              confirmClearDb ? (
                <div className="flex items-center gap-2 bg-rose-950/70 border border-rose-700/80 rounded-xl px-3 py-1.5">
                  <span className="text-xs text-rose-200 font-semibold">¿Confirmar vaciado?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearSwimmers();
                      setConfirmClearDb(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
                  >
                    Sí, vaciar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearDb(false)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearDb(true)}
                  className="px-4 py-2 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Vaciar Competidores y Tiempos
                </button>
              )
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
