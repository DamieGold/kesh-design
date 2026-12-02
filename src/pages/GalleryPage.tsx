import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { GALLERY_CATEGORIES } from '../data/keshData';
import { resolveMediaUrl } from '../services/mediaUpload';
import type { GalleryCategory, PortfolioItem, StyleCategoryOption } from '../types';

function mapGalleryCategoryToStyleOption(
  cat: Exclude<GalleryCategory, 'All'>
): StyleCategoryOption {
  switch (cat) {
    case 'Corporate Wear':
      return 'Corporate Wear';
    case 'Ankara':
      return 'Ankara Style';
    case 'Lace':
      return 'Lace Style';
    case 'Native Wear':
      return 'Native Wear';
    case 'Bridal Wear':
      return 'Bridal Wear';
    case 'Occasion Dresses':
      return 'Reception Dress';
    case 'Ready-to-Wear':
      return 'Casual Chic';
    default:
      return 'Custom Design';
  }
}

export const GalleryPage: React.FC = () => {
  const {
    allPortfolioItems,
    savedIds,
    toggleSavedLook,
    isLookSaved,
    startOrderWithPrefill,
    navigate,
    activeGalleryCategory,
    setActiveGalleryCategory,
  } = useStore();

  const selectedCategory = activeGalleryCategory;
  const setSelectedCategory = setActiveGalleryCategory;
  const [viewMode, setViewMode] = useState<'all' | 'saved'>('all');
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const touchStartX = useRef<number | null>(null);

  const filteredItems = useMemo(() => {
    let items = allPortfolioItems;
    if (viewMode === 'saved') {
      items = items.filter((item) => savedIds.includes(item.id));
    }
    if (selectedCategory !== 'All') {
      items = items.filter((item) => item.category === selectedCategory);
    }
    return items;
  }, [allPortfolioItems, savedIds, selectedCategory, viewMode]);

  const activeLightboxIndex = useMemo(() => {
    if (!lightboxItemId) return -1;
    return filteredItems.findIndex((item) => item.id === lightboxItemId);
  }, [filteredItems, lightboxItemId]);

  const activeLightboxItem: PortfolioItem | null =
    activeLightboxIndex >= 0 ? filteredItems[activeLightboxIndex] : null;
  const [resolvedLightboxSrc, setResolvedLightboxSrc] = useState<string>('');

  useEffect(() => {
    let active = true;
    const raw = activeLightboxItem?.imageUrl ?? '';
    if (!raw) {
      setResolvedLightboxSrc('');
      return;
    }
    if (!raw.startsWith('firestore-media://')) {
      setResolvedLightboxSrc(raw);
      return;
    }
    resolveMediaUrl(raw)
      .then((url) => {
        if (active) setResolvedLightboxSrc(url);
      })
      .catch(() => {
        if (active) setResolvedLightboxSrc('');
      });
    return () => {
      active = false;
    };
  }, [activeLightboxItem?.imageUrl]);

  const relatedItems = useMemo(() => {
    if (!activeLightboxItem) return [];
    const sameCategory = allPortfolioItems.filter(
      (item) =>
        item.id !== activeLightboxItem.id && item.category === activeLightboxItem.category
    );
    const others = allPortfolioItems.filter(
      (item) =>
        item.id !== activeLightboxItem.id && item.category !== activeLightboxItem.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [activeLightboxItem, allPortfolioItems]);

  const goPrev = useCallback(() => {
    if (filteredItems.length === 0 || activeLightboxIndex < 0) return;
    const prevIdx = (activeLightboxIndex - 1 + filteredItems.length) % filteredItems.length;
    setLightboxItemId(filteredItems[prevIdx].id);
    setZoomLevel(1);
  }, [activeLightboxIndex, filteredItems]);

  const goNext = useCallback(() => {
    if (filteredItems.length === 0 || activeLightboxIndex < 0) return;
    const nextIdx = (activeLightboxIndex + 1) % filteredItems.length;
    setLightboxItemId(filteredItems[nextIdx].id);
    setZoomLevel(1);
  }, [activeLightboxIndex, filteredItems]);

  useEffect(() => {
    if (!activeLightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItemId(null);
        setZoomLevel(1);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLightboxItem, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  const handleOrderLook = (item: PortfolioItem) => {
    setLightboxItemId(null);
    startOrderWithPrefill({
      galleryItemId: item.id,
      styleCategory: mapGalleryCategoryToStyleOption(item.category),
      serviceType:
        item.category === 'Bridal Wear'
          ? 'Bridal Wear'
          : item.category === 'Corporate Wear'
            ? 'Corporate Wear'
            : item.category === 'Fabric Collections'
              ? 'Fabric Purchase'
              : item.category === 'Ankara' || item.category === 'Native Wear'
                ? 'Traditional Wear'
                : 'Custom Dress',
      styleNotes: `Inspired by Gallery Look: ${item.title}`,
    });
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* Masthead + Style Inspiration Center Intro */}
      <section className="bg-[#FAF7F2] border-b border-[#111111]/8 py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="font-button text-xs font-medium tracking-[0.16em] uppercase text-[#C8A44D]">
                Style Inspiration Center · Portfolio
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#111111] leading-tight">
                Fashion Inspiration & Lookbook Gallery
              </h1>
              <p className="text-[15px] text-[#111111]/75 leading-relaxed">
                Browse our portfolio and discover ideas for your next outfit. Explore
                styles, save inspirations to your personal board, select designs for your
                order, or upload your own references.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'saved' ? 'all' : 'saved')}
                className={`inline-flex items-center gap-2 px-5 py-3 font-button text-xs font-semibold tracking-[0.06em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'saved'
                    ? 'bg-[#C8A44D] text-[#111111] border-[#C8A44D]'
                    : 'bg-white text-[#111111] border-[#111111]/20 hover:border-[#C8A44D]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved Board ({savedIds.length})</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('order')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Your Reference</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Pinterest-Style Masonry Grid */}
      <section className="bg-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#111111]/8 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {GALLERY_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 font-button text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#111111]/75 border-[#111111]/12 hover:border-[#C8A44D] hover:text-[#111111]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#111111]/60 font-button tabular-nums">
              Showing {filteredItems.length} design{filteredItems.length === 1 ? '' : 's'}
            </p>
          </div>

          {/* Empty State (e.g., Saved Board empty) */}
          {filteredItems.length === 0 ? (
            <div className="py-20 text-center bg-[#FAF7F2] border border-[#111111]/8 px-6 space-y-4">
              <h2 className="font-display text-2xl text-[#111111]">
                {viewMode === 'saved'
                  ? 'Your Style Inspiration Board is Empty'
                  : 'No Designs Found in This Category'}
              </h2>
              <p className="text-sm text-[#111111]/70 max-w-md mx-auto">
                {viewMode === 'saved'
                  ? 'Tap the bookmark icon on any look in our gallery to save styles for your bespoke consultation.'
                  : 'Switch categories to explore additional bespoke looks from the Kesh Design collection.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setViewMode('all');
                  setSelectedCategory('All');
                }}
                className="px-6 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                Browse All Styles
              </button>
            </div>
          ) : (
            /* Pinterest-Style Masonry Columns */
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
              {filteredItems.map((item) => {
                const saved = isLookSaved(item.id);
                const aspectClass =
                  item.aspect === 'tall'
                    ? 'aspect-[3/4]'
                    : item.aspect === 'landscape'
                      ? 'aspect-[4/3]'
                      : 'aspect-[4/5]';

                return (
                  <article
                    key={item.id}
                    className="break-inside-avoid bg-white border border-[#111111]/10 group overflow-hidden"
                  >
                    <div className="relative overflow-hidden">
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxItemId(item.id);
                          setZoomLevel(1);
                        }}
                        className={`block w-full ${aspectClass} overflow-hidden bg-[#FAF7F2] cursor-pointer text-left`}
                        aria-label={`Open ${item.title} in fullscreen lightbox`}
                      >
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.title}
                          wrapperClassName="w-full h-full"
                          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          fallbackTitle={item.title}
                        />
                      </button>

                      {/* Save Inspiration Button */}
                      <button
                        type="button"
                        onClick={() => toggleSavedLook(item.id, item.title)}
                        aria-label={saved ? 'Remove from saved inspiration' : 'Save to inspiration board'}
                        className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center transition-colors cursor-pointer border ${
                          saved
                            ? 'bg-[#C8A44D] text-[#111111] border-[#C8A44D]'
                            : 'bg-white/92 text-[#111111] border-[#111111]/12 hover:bg-[#111111] hover:text-white'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${saved ? 'fill-[#111111]' : ''}`} />
                      </button>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-button tracking-[0.08em] uppercase text-[#111111]/55">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.source === 'drive' ? 'Studio Drive Archive' : item.subCategory}
                        </span>
                      </div>

                      <h2 className="font-display text-xl text-[#111111] leading-snug">
                        {item.title}
                      </h2>

                      <p className="text-xs sm:text-[13px] text-[#111111]/70 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="pt-3 border-t border-[#111111]/8 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setLightboxItemId(item.id);
                            setZoomLevel(1);
                          }}
                          className="font-button text-[11px] font-semibold tracking-[0.08em] uppercase text-[#111111]/75 hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          Inspect Zoom
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOrderLook(item)}
                          className="inline-flex items-center gap-1 font-button text-[11px] font-semibold tracking-[0.08em] uppercase text-[#C8A44D] hover:text-[#111111] transition-colors cursor-pointer"
                        >
                          <span>Order This Style</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Lightbox Modal with Zoom, Mobile Swipe & Related Designs */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/92 backdrop-blur-sm flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Inspecting ${activeLightboxItem.title}`}
        >
          {/* Top Controls */}
          <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-white/10 text-white shrink-0">
            <div className="flex items-center gap-3 text-xs font-button tracking-[0.08em] uppercase text-white/75">
              <span>{activeLightboxItem.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {activeLightboxIndex + 1} / {filteredItems.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                disabled={zoomLevel <= 1}
                aria-label="Zoom out"
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-[#C8A44D] hover:text-[#C8A44D] disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-button tabular-nums min-w-[42px] text-center text-white/80">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(2.5, Number((z + 0.5).toFixed(2))))}
                disabled={zoomLevel >= 2.5}
                aria-label="Zoom in"
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-[#C8A44D] hover:text-[#C8A44D] disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxItemId(null);
                  setZoomLevel(1);
                }}
                aria-label="Close lightbox"
                className="ml-2 w-10 h-10 inline-flex items-center justify-center bg-white/10 hover:bg-[#C8A44D] text-white hover:text-[#111111] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Lightbox Content */}
          <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
            {/* Image Stage with Swipe & Arrows */}
            <div
              className="lg:col-span-8 relative flex items-center justify-center p-4 sm:p-8 min-h-[380px] overflow-hidden select-none"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous design"
                className="absolute left-3 sm:left-6 z-10 w-11 h-11 bg-[#111111]/70 hover:bg-[#C8A44D] text-white hover:text-[#111111] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="max-h-[70vh] max-w-full overflow-auto flex items-center justify-center">
                <img
                  src={resolvedLightboxSrc || activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
                  className="max-h-[68vh] w-auto object-contain transition-transform duration-200 cursor-zoom-in"
                  onClick={() => setZoomLevel((z) => (z >= 2 ? 1 : z + 0.5))}
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next design"
                className="absolute right-3 sm:right-6 z-10 w-11 h-11 bg-[#111111]/70 hover:bg-[#C8A44D] text-white hover:text-[#111111] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Detail & Related Designs Panel */}
            <div className="lg:col-span-4 bg-white text-[#111111] p-6 sm:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-white/10">
              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
                    {activeLightboxItem.category}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#111111]">
                    {activeLightboxItem.title}
                  </h2>
                </div>

                <p className="text-sm text-[#111111]/75 leading-relaxed">
                  {activeLightboxItem.description}
                </p>

                <div className="space-y-2 pt-3 border-t border-[#111111]/10 text-xs text-[#111111]/70">
                  <p>
                    <strong className="text-[#111111]">Textile:</strong>{' '}
                    {activeLightboxItem.fabricUsed}
                  </p>
                  <p>
                    <strong className="text-[#111111]">Atelier Craft:</strong>{' '}
                    {activeLightboxItem.craftsmanshipNote}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleOrderLook(activeLightboxItem)}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
                  >
                    <span>Order This Style</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleSavedLook(activeLightboxItem.id, activeLightboxItem.title)
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isLookSaved(activeLightboxItem.id)
                          ? 'fill-[#C8A44D] text-[#C8A44D]'
                          : ''
                      }`}
                    />
                    <span>
                      {isLookSaved(activeLightboxItem.id)
                        ? 'Saved in Inspiration Board'
                        : 'Save to Inspiration Board'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Related Designs */}
              {relatedItems.length > 0 && (
                <div className="pt-5 border-t border-[#111111]/10 space-y-3">
                  <p className="font-button text-[11px] font-semibold tracking-[0.12em] uppercase text-[#111111]/60">
                    Related Designs
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {relatedItems.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory('All');
                          setViewMode('all');
                          setLightboxItemId(rel.id);
                          setZoomLevel(1);
                        }}
                        className="aspect-square border border-[#111111]/12 overflow-hidden bg-[#FAF7F2] cursor-pointer hover:border-[#C8A44D] transition-colors"
                        title={rel.title}
                      >
                        <ResilientImage
                          src={rel.imageUrl}
                          alt={rel.title}
                          wrapperClassName="w-full h-full"
                          className="w-full h-full object-cover object-top"
                          fallbackTitle={rel.title}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
