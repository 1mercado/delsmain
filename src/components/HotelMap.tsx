import React, {useEffect, useRef, useState} from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {ExternalLink, MapPin, Phone} from 'lucide-react';

const HOTEL_ADDRESS =
  "Del's Hotel, National Highway, Barangay Karaos, San Francisco, Agusan del Sur, Philippines";
const HOTEL_PHONES = ['0948 867 3546', '0998 989 7155'];
// Initial viewport center for San Francisco, Agusan del Sur, Philippines
const FALLBACK_LOCATION = {lat: 8.5048, lng: 125.9756};

function HotelMarkerWithLookup() {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [position, setPosition] = useState(FALLBACK_LOCATION);
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!placesLib || fetchedRef.current) return;
    fetchedRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        const {places} = await placesLib.Place.searchByText({
          textQuery: HOTEL_ADDRESS,
          fields: ['location', 'displayName'],
          maxResultCount: 1,
        });
        const match = places?.[0];
        if (!cancelled && match?.location) {
          const nextPos = {
            lat: match.location.lat(),
            lng: match.location.lng(),
          };
          setPosition(nextPos);
          map?.panTo(nextPos);
          map?.setZoom(16);
        }
      } catch (err) {
        const msg = String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        // Gracefully keep San Francisco, Agusan del Sur fallback position
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    HOTEL_ADDRESS
  )}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title="Del's Hotel — Grill & Restaurant"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#d8a23b"
          borderColor="#7c5412"
          glyphColor="#1d1a1c"
          scale={1.25}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 font-urbanist text-[#1d1a1c]">
            <div className="flex items-center gap-2">
              <img
                src="/assets/aistudio/dels-logo-gold_70a255c6.png"
                alt="Del's Hotel logo"
                className="h-8 w-auto object-contain"
              />
              <div>
                <p className="text-[13.5px] font-semibold leading-tight">
                  Del&apos;s Hotel
                </p>
                <p className="text-[11px] text-[#5c5156]">Grill &amp; Restaurant</p>
              </div>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[#5c5156]">
              National Highway, Barangay Karaos, San Francisco, Agusan del Sur,
              Philippines
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-[#1d1a1c] tabular-nums">
              <Phone size={11} className="shrink-0 text-[#b87b16]" />
              <span>{HOTEL_PHONES.join(' · ')}</span>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#b87b16] hover:underline"
            >
              <span>Get Directions</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function HotelMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="flex h-[440px] w-full flex-col items-center justify-center rounded-[18px] border border-[#1d1a1c]/10 bg-[#fbe7da] px-6 text-center">
        <MapPin size={28} strokeWidth={1.6} className="text-[#b87b16]" />
        <h3 className="font-gilda mt-3 text-[22px] text-[#1d1a1c]">
          Del&apos;s Hotel — Grill &amp; Restaurant
        </h3>
        <p className="mt-1.5 max-w-sm text-[13.5px] text-[#5c5156]">
          {HOTEL_ADDRESS}
        </p>
        <p className="mt-1 text-[13px] font-medium text-[#1d1a1c] tabular-nums">
          {HOTEL_PHONES.join(' · ')}
        </p>
      </div>
    );
  }

  return (
    <div className="h-[440px] w-full overflow-hidden rounded-[18px] shadow-[0_18px_50px_rgba(110,60,50,0.14)]">
      <APIProvider
        apiKey={apiKey}
        libraries={['marker', 'places']}
        language="en"
        region="PH"
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={FALLBACK_LOCATION}
          defaultZoom={15}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{width: '100%', height: '100%'}}
        >
          <HotelMarkerWithLookup />
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
