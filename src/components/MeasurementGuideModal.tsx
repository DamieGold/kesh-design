import React, { useEffect } from 'react';
import { Ruler, X } from 'lucide-react';
import { MEASUREMENT_GUIDE_FIELDS } from '../data/keshData';

interface MeasurementGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const MeasurementGuideModal: React.FC<MeasurementGuideModalProps> = ({
  open,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="measurement-guide-title"
      onClick={onClose}
    >
      <div
        className="bg-white max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#111111]/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#111111]/10 px-6 sm:px-8 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Ruler className="w-5 h-5 text-[#C8A44D]" />
            <div>
              <h2
                id="measurement-guide-title"
                className="font-display text-xl sm:text-2xl text-[#111111]"
              >
                Kesh Design Measurement Guide (CM)
              </h2>
              <p className="text-xs text-[#111111]/60">
                Use a soft tailoring tape · Keep posture natural · Record all values in centimeters
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close measurement guide"
            className="w-10 h-10 inline-flex items-center justify-center text-[#111111] hover:text-[#C8A44D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Illustrated Architectural Dress Form Diagram */}
          <div className="lg:col-span-5 bg-[#FAF7F2] border border-[#111111]/8 p-6 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 260 440"
              className="w-full max-w-[230px] h-auto"
              aria-label="Tailoring body measurement reference diagram"
            >
              {/* Minimalist feminine couture silhouette */}
              <circle cx="130" cy="40" r="20" fill="none" stroke="#111111" strokeWidth="1.5" />
              <path
                d="M120 60 L120 74 Q100 80 76 92 L58 205 M140 60 L140 74 Q160 80 184 92 L202 205"
                fill="none"
                stroke="#111111"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M84 92 L95 148 Q101 178 96 196 Q78 230 82 268 L96 410 L118 410 L128 282 L132 282 L142 410 L164 410 L178 268 Q182 230 164 196 Q159 178 165 148 L176 92"
                fill="#FFFFFF"
                stroke="#111111"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Gold measurement guides */}
              {/* Shoulder */}
              <line x1="76" y1="90" x2="184" y2="90" stroke="#C8A44D" strokeWidth="1.6" strokeDasharray="4 3" />
              <text x="190" y="94" fontSize="9" fill="#111111" fontFamily="Montserrat, sans-serif">
                Shoulder
              </text>

              {/* Bust */}
              <line x1="88" y1="136" x2="172" y2="136" stroke="#C8A44D" strokeWidth="2" />
              <text x="178" y="139" fontSize="9" fill="#111111" fontFamily="Montserrat, sans-serif">
                Bust
              </text>

              {/* Under Bust */}
              <line x1="93" y1="154" x2="167" y2="154" stroke="#C8A44D" strokeWidth="1.4" strokeDasharray="3 2" />
              <text x="174" y="157" fontSize="8.5" fill="#111111" fontFamily="Montserrat, sans-serif">
                Under Bust
              </text>

              {/* Waist */}
              <line x1="96" y1="190" x2="164" y2="190" stroke="#C8A44D" strokeWidth="2" />
              <text x="172" y="193" fontSize="9" fill="#111111" fontFamily="Montserrat, sans-serif">
                Waist
              </text>

              {/* Hips */}
              <line x1="82" y1="242" x2="178" y2="242" stroke="#C8A44D" strokeWidth="2" />
              <text x="184" y="245" fontSize="9" fill="#111111" fontFamily="Montserrat, sans-serif">
                Hips
              </text>

              {/* Thigh */}
              <line x1="86" y1="286" x2="128" y2="286" stroke="#C8A44D" strokeWidth="1.4" strokeDasharray="3 2" />
              <text x="20" y="289" fontSize="8.5" fill="#111111" fontFamily="Montserrat, sans-serif">
                Thigh
              </text>

              {/* Vertical shoulder to floor line */}
              <line x1="130" y1="78" x2="130" y2="412" stroke="#C8A44D" strokeWidth="1.2" strokeDasharray="3 3" />
              <text x="135" y="346" fontSize="8.5" fill="#111111" fontFamily="Montserrat, sans-serif">
                Knee / Floor
              </text>

              {/* Sleeve indicator */}
              <line x1="68" y1="98" x2="50" y2="205" stroke="#C8A44D" strokeWidth="1.5" strokeDasharray="4 2" />
              <text x="8" y="162" fontSize="8.5" fill="#111111" fontFamily="Montserrat, sans-serif">
                Sleeve
              </text>
            </svg>

            <div className="mt-5 text-center space-y-1.5">
              <p className="font-editorial italic text-base text-[#111111]">
                Need live help taking your measurements?
              </p>
              <p className="text-xs text-[#111111]/65 leading-relaxed">
                Simply check “I Need Measurement Assistance” on the Order page and our tailor will
                guide you on WhatsApp video or in-studio.
              </p>
            </div>
          </div>

          {/* Complete 16-Point Reference List */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-button text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A44D]">
              All 16 Centimeter Measurements Explained
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {MEASUREMENT_GUIDE_FIELDS.map((item, idx) => (
                <div
                  key={item.key}
                  className="p-3.5 border border-[#111111]/10 bg-white space-y-1"
                >
                  <p className="text-xs font-semibold text-[#111111] flex items-center justify-between">
                    <span>
                      {String(idx + 1).padStart(2, '0')}. {item.label}
                    </span>
                    <span className="text-[11px] font-normal text-[#C8A44D] tabular-nums">
                      CM
                    </span>
                  </p>
                  <p className="text-xs text-[#111111]/65 leading-relaxed">{item.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#111111]/10 px-6 sm:px-8 py-4 bg-[#FAF7F2] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
          >
            Return To Measurement Form
          </button>
        </div>
      </div>
    </div>
  );
};
