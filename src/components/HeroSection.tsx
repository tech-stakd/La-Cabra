import { useState } from 'react';
import { ArrowDown, Compass, MapPin } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { HeroScene } from '../three/HeroScene';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  scrollProgressRef: React.MutableRefObject<number>;
  gyroTiltRef: React.MutableRefObject<{ x: number; y: number }>;
  onEnableGyro: () => Promise<boolean>;
}

export function HeroSection({
  scrollProgressRef,
  gyroTiltRef,
  onEnableGyro,
}: HeroSectionProps) {
  const [gyroActive, setGyroActive] = useState(false);

  const handleGyroClick = async () => {
    const ok = await onEnableGyro();
    if (ok) setGyroActive(true);
  };

  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full bg-[#191714] text-[#F6F3EC] overflow-hidden flex flex-col justify-end"
    >
      {/* Interactive 3D WebGL Canvas */}
      <div className="absolute inset-0 z-0" data-cursor="Orbit">
        <HeroScene scrollProgressRef={scrollProgressRef} gyroTiltRef={gyroTiltRef} />
      </div>

      {/* Measured contrast scrim for crisp WCAG AA readability without dimming the 3D craft showcase */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-[#191714]/92 via-[#191714]/38 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[62%] md:h-44 z-10 pointer-events-none bg-gradient-to-t from-[#191714] via-[#191714]/92 md:via-[#191714]/65 to-transparent"
      />

      {/* Semantic Editorial Foreground */}
      <div className="relative z-20 max-w-[1320px] w-full mx-auto px-5 md:px-10 pt-20 md:pt-28 pb-7 md:pb-16 flex flex-col justify-between min-h-[100svh]">
        <div className="mt-auto md:my-auto pb-4 md:pb-0 max-w-xl">
          <p className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#D8CEC0] mb-2.5 md:mb-4">
            152 2nd Avenue · East Village · New York
          </p>

          <h1 className="font-display text-[2.45rem] sm:text-6xl lg:text-7xl font-normal leading-[1.02] tracking-[-0.01em] text-[#F6F3EC]">
            Danish Craft,
            <br />
            Second Avenue Light
          </h1>

          <p className="mt-4 md:mt-6 text-sm sm:text-lg text-[#DFD8CA] leading-relaxed max-w-md">
            Our first New York home brings Scandinavian light-roast coffee and naturally leavened baking together in East Village.
          </p>

          <div className="mt-5 md:mt-8 flex flex-wrap items-center gap-3.5 md:gap-4">
            <MagneticButton
              href="#menu"
              className="px-7 py-3.5 bg-[#F6F3EC] text-[#1A1816] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#DFD8CA] transition-colors"
            >
              Explore Menu
            </MagneticButton>

            <MagneticButton
              href="#story"
              className="px-6 py-3.5 border border-[#F6F3EC]/40 text-[#F6F3EC] text-xs font-medium tracking-[0.12em] uppercase hover:bg-[#F6F3EC]/10 transition-colors"
            >
              Discover the Cafe
            </MagneticButton>

            <a
              href="#visit"
              className="editorial-link text-xs font-medium tracking-[0.12em] uppercase text-[#D8CEC0] hover:text-[#F6F3EC] py-2 px-1"
            >
              <MapPin className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              <span>Visit Us</span>
            </a>
          </div>
        </div>

        {/* Bottom quiet metadata strip (zero pill boxes) */}
        <div className="pt-6 border-t border-[#F6F3EC]/15 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C7BEB0]">
          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span>Mon–Fri 7:00 AM – 6:00 PM</span>
            <span aria-hidden="true">·</span>
            <span>Sat–Sun 8:00 AM – 6:00 PM</span>
            <span aria-hidden="true">·</span>
            <span>{CAFE_INFO.rating.score} ★ on Google Maps</span>
          </div>

          <div className="flex items-center gap-5">
            {typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && (
              <button
                type="button"
                onClick={handleGyroClick}
                className="inline-flex items-center gap-1.5 text-xs text-[#D8CEC0] hover:text-[#F6F3EC] cursor-pointer"
                aria-label="Enable motion tilt controls"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{gyroActive ? 'Tilt Active' : 'Enable Tilt'}</span>
              </button>
            )}

            <a
              href="#story"
              className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#F6F3EC] hover:text-[#D8CEC0]"
            >
              <span>Scroll</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
