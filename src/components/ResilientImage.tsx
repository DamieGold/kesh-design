import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  getCachedMediaUrl,
  isFirestoreMediaRef,
  resolveMediaUrl,
} from '../services/mediaUpload';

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
  wrapperClassName = '',
  eager = false,
  fallbackTitle,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => {
    if (!src) return '';
    if (!isFirestoreMediaRef(src)) return src;
    return getCachedMediaUrl(src) ?? '';
  });
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(eager);

  useEffect(() => {
    let active = true;
    setHasError(false);

    if (!src) {
      setResolvedSrc('');
      return;
    }

    if (!isFirestoreMediaRef(src)) {
      setResolvedSrc(src);
      return;
    }

    const cached = getCachedMediaUrl(src);
    if (cached) {
      setResolvedSrc(cached);
      return;
    }

    resolveMediaUrl(src).then((url) => {
      if (!active) return;
      if (url) {
        setResolvedSrc(url);
      } else {
        setHasError(true);
      }
    });

    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    if (eager) {
      setLoaded(true);
      return;
    }
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [resolvedSrc, eager]);

  if (hasError || !src) {
    return (
      <div
        className={`relative overflow-hidden ${wrapperClassName} flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF7F2] via-[#F3ECE0] to-[#EAE0CE] border border-[#111111]/8`}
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
    <div className={`relative overflow-hidden bg-[#FAF7F2] ${wrapperClassName}`}>
      {resolvedSrc && (
        <img
          ref={imgRef}
          src={resolvedSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setHasError(true)}
          className={`${className} ${
            eager
              ? 'opacity-100'
              : `transition-opacity duration-300 ease-out ${
                  loaded ? 'opacity-100' : 'opacity-0'
                }`
          }`}
        />
      )}
    </div>
  );
};
