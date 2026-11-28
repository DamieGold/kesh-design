import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  wrapperClassName = 'relative overflow-hidden bg-[#FAF7F2]',
  eager = false,
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`${wrapperClassName} flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF7F2] via-[#F3ECE0] to-[#EAE0CE] border border-[#111111]/8`}
        role="img"
        aria-label={alt}
      >
        <div className="w-10 h-10 rounded-full border border-[#C8A44D]/50 flex items-center justify-center mb-3 text-[#C8A44D]">
          <Sparkles className="w-4 h-4" />
        </div>
        <p className="font-display text-sm text-[#111111] tracking-wide">
          {fallbackTitle || 'Kesh Design'}
        </p>
        <p className="text-xs text-[#111111]/55 mt-1">Ibadan Atelier Archive</p>
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#FAF7F2] animate-pulse"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
