import React, { useState, useRef } from 'react';
import { 
  Image as ImageIcon, 
  Upload, 
  X, 
  Check, 
  RotateCcw, 
  Sparkles, 
  Waves, 
  Eye, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface LogoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLogo: string;
  onSaveLogo: (logoDataUrl: string) => void;
  competitionName: string;
}

export const LogoModal: React.FC<LogoModalProps> = ({
  isOpen,
  onClose,
  currentLogo,
  onSaveLogo,
  competitionName,
}) => {
  const [logoPreview, setLogoPreview] = useState<string>(currentLogo);
  const [urlInput, setUrlInput] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Preset Aquatic Competition Logos
  const PRESET_LOGOS = [
    {
      id: 'waves-cyan',
      name: 'Olas Neón (Oficial SwimControl)',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230284c7"/><stop offset="50%" stop-color="%2306b6d4"/><stop offset="100%" stop-color="%2338bdf8"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(%23g)"/><path d="M20 40 Q35 25, 50 40 T80 40 M20 55 Q35 40, 50 55 T80 55 M20 70 Q35 55, 50 70 T80 70" fill="none" stroke="white" stroke-width="7" stroke-linecap="round"/></svg>',
    },
    {
      id: 'gold-champion',
      name: 'Corona Dorada de Campeones',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e3a8a"/><stop offset="100%" stop-color="%230f172a"/></linearGradient><linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23fbbf24"/><stop offset="100%" stop-color="%23f59e0b"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(%23g2)" stroke="%233b82f6" stroke-width="3"/><path d="M22 65 L22 40 L36 52 L50 28 L64 52 L78 40 L78 65 Z" fill="url(%23gold)"/><circle cx="50" cy="24" r="5" fill="%23fef08a"/><circle cx="22" cy="36" r="4" fill="%23fef08a"/><circle cx="78" cy="36" r="4" fill="%23fef08a"/><path d="M20 72 Q35 66, 50 72 T80 72" fill="none" stroke="%2338bdf8" stroke-width="5" stroke-linecap="round"/></svg>',
    },
    {
      id: 'delfin-olimpico',
      name: 'Delfín Acuático de Velocidad',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230369a1"/><stop offset="100%" stop-color="%230891b2"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(%23g3)"/><path d="M78 35 C70 20, 48 22, 35 32 C26 40, 22 55, 25 65 C30 55, 42 48, 55 46 C68 44, 76 38, 78 35 Z" fill="white"/><circle cx="68" cy="29" r="3" fill="%230284c7"/><path d="M20 75 Q35 62, 50 75 T80 75" fill="none" stroke="%2367e8f9" stroke-width="6" stroke-linecap="round"/></svg>',
    },
    {
      id: 'fosa-6-carriles',
      name: 'Fosa 6 Carriles Esmeralda',
      dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23064e3b"/><stop offset="100%" stop-color="%23047857"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(%23g4)" stroke="%2310b981" stroke-width="2"/><line x1="25" y1="20" x2="25" y2="80" stroke="%23a7f3d0" stroke-width="3" stroke-dasharray="4,4"/><line x1="38" y1="20" x2="38" y2="80" stroke="%23a7f3d0" stroke-width="3" stroke-dasharray="4,4"/><line x1="50" y1="20" x2="50" y2="80" stroke="%2334d399" stroke-width="4"/><line x1="62" y1="20" x2="62" y2="80" stroke="%23a7f3d0" stroke-width="3" stroke-dasharray="4,4"/><line x1="75" y1="20" x2="75" y2="80" stroke="%23a7f3d0" stroke-width="3" stroke-dasharray="4,4"/><circle cx="50" cy="50" r="14" fill="%23f59e0b"/><text x="50" y="55" font-family="sans-serif" font-weight="900" font-size="14" fill="%231e293b" text-anchor="middle">6C</text></svg>',
    },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (PNG, JPG, SVG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setLogoPreview(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLogoPreview(urlInput.trim());
    setUrlInput('');
  };

  const handleApplyLogo = () => {
    onSaveLogo(logoPreview);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  const handleResetDefault = () => {
    const defaultLogo = PRESET_LOGOS[0].dataUrl;
    setLogoPreview(defaultLogo);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative text-slate-100 space-y-5">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              Gestor y Personalización de Logotipo
            </h3>
            <p className="text-xs text-slate-400">
              Sube la imagen de tu empresa, alberca o club deportivo para la barra principal y el login.
            </p>
          </div>
        </div>

        {/* Live Previews Container */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            Vista Previa en Vivo
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Header Preview */}
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
              <p className="text-[10px] text-slate-400 mb-2">En Barra Superior (Navbar):</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shadow">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Waves className="w-6 h-6 text-cyan-400" />
                  )}
                </div>
                <div>
                  <p className="font-black text-sm text-white tracking-wide">SWIMCONTROL</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{competitionName}</p>
                </div>
              </div>
            </div>

            {/* Login Preview */}
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
              <p className="text-[10px] text-slate-400 mb-2">En Pantalla de Inicio (Login):</p>
              <div className="w-14 h-14 mx-auto rounded-2xl overflow-hidden bg-slate-800 border-2 border-cyan-500/30 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <Waves className="w-8 h-8 text-cyan-400" />
                )}
              </div>
              <p className="text-[10px] font-mono text-cyan-400 mt-1">Logo Oficial</p>
            </div>
          </div>
        </div>

        {/* Upload Options */}
        <div className="space-y-4">
          {/* File Upload Zone */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              1. Subir imagen desde tu computadora (PNG, JPG, SVG o WebP):
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-cyan-500/40 hover:border-cyan-400 bg-slate-950/60 hover:bg-slate-950 rounded-2xl p-4 text-center cursor-pointer transition space-y-1.5"
            >
              <Upload className="w-6 h-6 text-cyan-400 mx-auto" />
              <p className="text-xs font-bold text-slate-200">
                Haz clic aquí para seleccionar tu logotipo
              </p>
              <p className="text-[10px] text-slate-400">
                Soporta archivos transparentes PNG, vectores SVG e imágenes fotográficas
              </p>
            </div>
          </div>

          {/* Preset Logos */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
              <span>2. O elige un logotipo acuático predefinido:</span>
              <button
                type="button"
                onClick={handleResetDefault}
                className="text-[10px] text-slate-400 hover:text-cyan-400 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Restablecer
              </button>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRESET_LOGOS.map((p) => {
                const isSelected = logoPreview === p.dataUrl;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setLogoPreview(p.dataUrl)}
                    className={`p-2 rounded-xl border text-left transition flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-950/80 border-cyan-500 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <img src={p.dataUrl} alt={p.name} className="w-10 h-10 rounded-lg object-contain shadow" />
                    <span className="text-[9px] font-semibold text-slate-300 text-center leading-tight line-clamp-1">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* URL Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              3. O ingresa el enlace URL de la imagen:
            </label>
            <form onSubmit={handleUrlSubmit} className="flex gap-2">
              <input
                type="url"
                placeholder="https://ejemplo.com/mi-logo.png"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold transition cursor-pointer"
              >
                Cargar
              </button>
            </form>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleApplyLogo}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-black shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition cursor-pointer"
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>¡Logotipo Guardado!</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Guardar y Aplicar Logo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
