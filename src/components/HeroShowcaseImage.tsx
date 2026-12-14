import React, { useState, useEffect } from 'react';
import { Waves } from 'lucide-react';
import { sanitizeLogoUrl } from '../utils/security';
import defaultHeroPoolImg from '../assets/images/hero_pool_swimmer_1796669503043.jpg';

interface HeroShowcaseImageProps {
  imageUrl?: string;
  alt?: string;
  className?: string;
}

export const HeroShowcaseImage: React.FC<HeroShowcaseImageProps> = ({
  imageUrl,
  alt = 'Competencia de natación en alberca oficial',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sanitizedCustom = imageUrl ? sanitizeLogoUrl(imageUrl) : null;
  const effectiveSrc = sanitizedCustom || defaultHeroPoolImg;

  useEffect(() => {
    setImgFailed(false);
  }, [effectiveSrc]);

  if (imgFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full aspect-[16/9] rounded-xl bg-gradient-to-br from-slate-900 via-blue-950 to-sky-950 border border-slate-800 flex flex-col items-center justify-center gap-2 text-sky-300/80 ${className}`}
      >
        <Waves className="w-10 h-10 text-sky-400" strokeWidth={1.6} />
        <span className="text-xs font-medium tracking-wide text-slate-300">
          Alberca Oficial · 6 Carriles
        </span>
      </div>
    );
  }

  return (
    <div className={`relative w-full aspect-[16/9] overflow-hidden rounded-xl bg-slate-950 ${className}`}>
      <img
        src={effectiveSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
      />
    </div>
  );
};
