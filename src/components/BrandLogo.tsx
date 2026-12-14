import React, { useState, useEffect } from 'react';
import { Waves } from 'lucide-react';
import { sanitizeLogoUrl } from '../utils/security';

interface BrandLogoProps {
  logoUrl?: string | null;
  alt?: string;
  sizeClass?: string;
  iconClass?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  alt = 'Logo Oficial',
  sizeClass = 'w-9 h-9',
  iconClass = 'w-5 h-5',
}) => {
  const safeSrc = sanitizeLogoUrl(logoUrl);
  const [hasError, setHasError] = useState(false);

  // Reset image error whenever the logo source changes so newly uploaded or restored logos render immediately
  useEffect(() => {
    setHasError(false);
  }, [safeSrc]);

  return (
    <span
      className={`${sizeClass} rounded-lg bg-cyan-600 flex items-center justify-center overflow-hidden shrink-0 relative ring-1 ring-white/15`}
    >
      <Waves className={`${iconClass} text-white`} />
      {safeSrc && !hasError && (
        <img
          key={safeSrc}
          src={safeSrc}
          alt={alt}
          onError={() => setHasError(true)}
          className="w-full h-full object-contain p-0.5 absolute inset-0 bg-cyan-600"
        />
      )}
    </span>
  );
};
