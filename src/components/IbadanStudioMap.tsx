import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { BRAND_INFO } from '../data/keshData';

const StudioMarker: React.FC = () => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={BRAND_INFO.coordinates}
        title="Kesh Design Atelier — Ibadan, Oyo State, Nigeria"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#111111"
          borderColor="#C8A44D"
          glyphColor="#C8A44D"
          scale={1.25}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#111111] space-y-1.5 font-sans">
            <p className="font-display text-base font-semibold text-[#111111]">
              Kesh Design Atelier
            </p>
            <p className="text-xs text-[#111111]/75">{BRAND_INFO.location}</p>
            <p className="text-xs text-[#111111]/75 tabular-nums">
              Mon–Fri: 8:00 AM – 5:00 PM · Sat: 9:00 AM – 4:00 PM
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${BRAND_INFO.coordinates.lat},${BRAND_INFO.coordinates.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7E38] hover:text-[#111111] pt-1"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const IbadanStudioMap: React.FC = () => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="w-full h-[420px] bg-[#FAF7F2] border border-[#111111]/12 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-12 h-12 rounded-full border border-[#C8A44D]/60 flex items-center justify-center mb-4 text-[#C8A44D]">
          <MapPin className="w-5 h-5" />
        </div>
        <h3 className="font-display text-2xl text-[#111111]">
          Kesh Design Atelier — Ibadan
        </h3>
        <p className="text-sm text-[#111111]/70 mt-2 max-w-md leading-relaxed">
          Located in {BRAND_INFO.location}. Reach us on WhatsApp or phone for private fitting
          directions and in-studio pickup coordination.
        </p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=Ibadan,+Oyo+State,+Nigeria"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold tracking-[0.08em] uppercase transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Get Directions To Ibadan</span>
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-[420px] border border-[#111111]/12 overflow-hidden relative bg-[#FAF7F2]">
      <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="NG">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={BRAND_INFO.coordinates}
          defaultZoom={12}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <StudioMarker />
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
