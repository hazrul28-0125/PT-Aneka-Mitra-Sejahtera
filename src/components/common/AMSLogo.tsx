import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

interface AMSLogoProps {
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'custom';
  height?: number;
  maxWidth?: number;
  showText?: boolean;
  className?: string;
}

export const AMSLogo: React.FC<AMSLogoProps> = ({
  src,
  size = 'md',
  height,
  maxWidth,
  showText = true,
  className = '',
}) => {
  const { companySettings } = useApp();
  const [imgError, setImgError] = useState(false);

  const logoSrc = src || companySettings.logoUrl || '';

  useEffect(() => {
    setImgError(false);
  }, [logoSrc]);

  const sizeConfig = {
    sm: { icon: 16, container: 32, text: 'text-xs', sub: 'text-[9px]' },
    md: { icon: 20, container: 40, text: 'text-sm', sub: 'text-[10px]' },
    lg: { icon: 28, container: 52, text: 'text-base', sub: 'text-xs' },
    xl: { icon: 36, container: 64, text: 'text-lg', sub: 'text-sm' },
    custom: { icon: 24, container: height || 48, text: 'text-sm', sub: 'text-[10px]' },
  };
  const cfg = sizeConfig[size] || sizeConfig.md;

  const initials =
    (companySettings.namaPerusahaan || 'AMS')
      .split(' ')
      .filter((w) => w.length > 2)
      .map((w) => w[0])
      .join('')
      .substring(0, 3)
      .toUpperCase() || 'AMS';

  const hasLogo = Boolean(logoSrc && logoSrc.trim().length > 0 && !imgError);

  if (size === 'custom' && hasLogo) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <img
          src={logoSrc}
          alt={companySettings.namaPerusahaan || 'Logo Perusahaan'}
          onError={() => setImgError(true)}
          style={{
            height: height ? `${height}px` : '48px',
            maxWidth: maxWidth ? `${maxWidth}px` : '220px',
          }}
          className="object-contain shrink-0"
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        style={{ width: cfg.container, height: cfg.container }}
        className={`rounded-xl flex items-center justify-center font-black shrink-0 overflow-hidden ${
          hasLogo
            ? 'bg-white border border-slate-200/80 shadow-xs p-0.5'
            : 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md'
        }`}
      >
        {hasLogo ? (
          <img
            src={logoSrc}
            alt={companySettings.namaPerusahaan || 'Logo Perusahaan'}
            onError={() => setImgError(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <span className="tracking-tight" style={{ fontSize: cfg.icon * 0.55 }}>
            {initials}
          </span>
        )}
      </div>
      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span className={`font-extrabold text-slate-800 truncate ${cfg.text}`}>
            {companySettings.namaPerusahaan}
          </span>
          <span className={`text-blue-600 font-semibold truncate ${cfg.sub}`}>
            Sistem Rantai Distribusi
          </span>
        </div>
      )}
    </div>
  );
};
