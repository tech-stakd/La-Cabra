import { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { isCafeOpenNow } from '../utils/inquiryLogic';
import { MagneticButton } from './MagneticButton';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

function LaCabraMapCanvas() {
  const status = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full bg-[#EDE8DE] flex flex-col items-center justify-center p-8 text-center">
        <MapPin className="w-7 h-7 text-[#8D5B34] mb-3" aria-hidden="true" />
        <p className="font-display text-2xl text-[#1A1816]">152 2nd Avenue, New York</p>
        <p className="mt-2 text-sm text-[#5E584F] max-w-sm">
          Interactive map tiles are currently unavailable. Open Google Maps directly for turn-by-turn directions.
        </p>
        <a
          href={CAFE_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 px-5 py-2.5 bg-[#1A1816] text-[#F6F3EC] text-xs font-medium tracking-[0.1em] uppercase"
        >
          Open in Google Maps
        </a>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={CAFE_INFO.coordinates}
      defaultZoom={16}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    >
      <AdvancedMarker
        ref={markerRef}
        position={CAFE_INFO.coordinates}
        onClick={() => setInfoOpen(true)}
        title="La Cabra — East Village (152 2nd Ave)"
      >
        <Pin
          background="#1A1816"
          borderColor="#8D5B34"
          glyphColor="#F6F3EC"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#1A1816]">
            <p className="font-semibold text-sm">La Cabra — East Village</p>
            <p className="text-xs text-[#5E584F] mt-0.5">
              {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}
            </p>
            <a
              href={CAFE_INFO.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-xs font-medium text-[#8D5B34] underline"
            >
              Get Directions
            </a>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function LocationSection() {
  const [copied, setCopied] = useState(false);
  const liveHours = isCafeOpenNow();

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `${CAFE_INFO.addressLine1}, ${CAFE_INFO.addressLine2}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      id="visit"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#F6F3EC] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Address, Hours, Seating Policy & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
                06 · Visit East Village
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
                152 Second Avenue
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#5E584F] leading-relaxed">
                {CAFE_INFO.neighborhood}. Located a block east of Astor Place and minutes from St. Mark’s Place.
              </p>

              <div className="mt-8 pt-6 border-t border-[#1A1816]/12 space-y-6">
                <div>
                  <p className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">
                    Address
                  </p>
                  <p className="mt-1.5 text-base font-medium text-[#1A1816]">
                    {CAFE_INFO.addressLine1}, {CAFE_INFO.addressLine2}
                  </p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-[#5E584F]">
                    <span className="font-mono tabular-nums">{CAFE_INFO.plusCode}</span>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center gap-1 text-[#8D5B34] hover:text-[#1A1816] font-medium cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">
                      Opening Hours
                    </p>
                    <span className="text-xs font-medium text-[#8D5B34]">
                      {liveHours.label}
                    </span>
                  </div>
                  <dl className="mt-2.5 space-y-2 text-sm tabular-nums">
                    {CAFE_INFO.hours.map((row) => (
                      <div key={row.days} className="flex items-center justify-between gap-4">
                        <dt className="text-[#5E584F]">{row.days}</dt>
                        <dd className="font-mono text-[#1A1816] font-medium">{row.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <p className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">
                    Seating &amp; Bakery Policy
                  </p>
                  <p className="mt-1.5 text-sm text-[#5E584F] leading-relaxed">
                    {CAFE_INFO.seatingPolicy}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1A1816]/12 flex flex-wrap items-center gap-4">
              <MagneticButton
                href={CAFE_INFO.directionsUrl}
                external
                className="px-6 py-3.5 bg-[#1A1816] text-[#F6F3EC] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#8D5B34] transition-colors gap-2"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Get Directions</span>
              </MagneticButton>

              <a
                href={CAFE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link text-xs font-medium tracking-[0.1em] uppercase text-[#1A1816] py-2"
              >
                <span>View on Google Maps ({CAFE_INFO.rating.score} ★)</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Google Map (explicit height per CF2) */}
          <div className="lg:col-span-7 h-[400px] md:h-[500px] border border-[#1A1816]/12 bg-[#EDE8DE] overflow-hidden">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en" region="US">
                <LaCabraMapCanvas />
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <MapPin className="w-7 h-7 text-[#8D5B34] mb-3" aria-hidden="true" />
                <p className="font-display text-2xl text-[#1A1816]">
                  152 2nd Avenue, New York, NY 10003
                </p>
                <p className="mt-2 text-sm text-[#5E584F] max-w-sm">
                  Google Maps API key is not configured in this environment. Use the direct link below to view our East Village pin.
                </p>
                <a
                  href={CAFE_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 px-5 py-2.5 bg-[#1A1816] text-[#F6F3EC] text-xs font-medium tracking-[0.1em] uppercase"
                >
                  Open Google Maps
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
