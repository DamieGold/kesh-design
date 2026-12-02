import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, RotateCcw, Upload } from 'lucide-react';
import { uploadOwnerPhoto } from '../../services/mediaUpload';
import { ResilientImage } from '../ResilientImage';

interface PhotoUploadFieldProps {
  label: string;
  helperText?: string;
  value: string;
  defaultFallback?: string;
  folder: 'hero' | 'services' | 'fabrics' | 'gallery' | 'brand';
  onChange: (nextUrl: string) => void;
  aspectClass?: string;
}

export const PhotoUploadField: React.FC<PhotoUploadFieldProps> = ({
  label,
  helperText,
  value,
  defaultFallback,
  folder,
  onChange,
  aspectClass = 'aspect-[4/3]',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const uploaded = await uploadOwnerPhoto(file, folder);
      onChange(uploaded.imageUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not upload this photo. Please try a JPG, PNG, or WEBP file.'
      );
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-button font-semibold uppercase tracking-[0.06em] text-[#111111]/80">
          {label}
        </label>
        {defaultFallback && value !== defaultFallback && (
          <button
            type="button"
            onClick={() => onChange(defaultFallback)}
            className="inline-flex items-center gap-1 text-[11px] font-button text-[#111111]/60 hover:text-[#111111] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Default</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        {/* Live Preview Frame */}
        <div
          className={`sm:col-span-4 ${aspectClass} max-h-48 border border-[#111111]/12 bg-[#FAF7F2] overflow-hidden`}
        >
          {value ? (
            <ResilientImage
              src={value}
              alt={label}
              eager
              wrapperClassName="w-full h-full"
              className="w-full h-full object-cover object-top"
              fallbackTitle="Photo Preview"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#111111]/40 p-4 text-center">
              <ImagePlus className="w-6 h-6 mb-1.5" />
              <span className="text-xs">No photo selected</span>
            </div>
          )}
        </div>

        {/* Direct Phone / Computer Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`sm:col-span-8 border border-dashed p-5 flex flex-col items-center justify-center text-center transition-colors ${
            dragging
              ? 'border-[#C8A44D] bg-[#FAF7F2]'
              : 'border-[#111111]/20 bg-[#FAF7F2]/50 hover:border-[#C8A44D]'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleFiles(e.target.files)}
            className="hidden"
          />

          {uploading ? (
            <div className="space-y-2 py-2">
              <Loader2 className="w-6 h-6 text-[#C8A44D] animate-spin mx-auto" />
              <p className="text-xs font-medium text-[#111111]">
                Optimizing & uploading photo...
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <Upload className="w-5 h-5 text-[#C8A44D] mx-auto" />
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-medium text-[#111111]">
                  Upload photo directly from phone or computer
                </p>
                <p className="text-xs text-[#111111]/55">
                  {helperText || 'JPG, PNG, or WEBP — automatically optimized for fast loading.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Choose Photo</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
