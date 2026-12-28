import { useState } from 'react';
import { SPATIAL_HOTSPOTS, type SpatialHotspot } from '../data/cafeData';
import { InteriorSpatialScene } from '../three/InteriorSpatialScene';

export function InteriorSection() {
  const [activeHotspot, setActiveHotspot] = useState<SpatialHotspot>(SPATIAL_HOTSPOTS[0]);

  return (
    <section
      id="space"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#EDE8DE] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-10">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
              05 · Spatial Interior Study
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
              Inside the Second Avenue Bar
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-sm sm:text-base text-[#5E584F] leading-relaxed">
              An interactive 3D material study inspired by our compact East Village café—honoring bespoke K.H. Würtz glazed tiles, brushed stainless steel espresso craft, and oak Hans Wegner seating. Select a station or click any 3D marker to glide the camera.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8" data-cursor="Explore">
            <InteriorSpatialScene
              activeHotspot={activeHotspot}
              onSelectHotspot={setActiveHotspot}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between bg-[#FAF8F4] border border-[#1A1816]/10 p-6 md:p-8">
            <div>
              <p className="text-xs tracking-[0.16em] uppercase text-[#5E584F]">
                Select Station
              </p>

              <div className="mt-4 flex flex-col divide-y divide-[#1A1816]/10 border-t border-b border-[#1A1816]/10">
                {SPATIAL_HOTSPOTS.map((hs, index) => {
                  const selected = hs.id === activeHotspot.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => setActiveHotspot(hs)}
                      className={`py-3.5 px-2 text-left transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                        selected
                          ? 'text-[#1A1816] font-semibold'
                          : 'text-[#5E584F] hover:text-[#1A1816]'
                      }`}
                    >
                      <span className="text-sm">
                        <span className="font-mono text-xs text-[#8D5B34] mr-2.5 tabular-nums">
                          0{index + 1}
                        </span>
                        {hs.label}
                      </span>
                      {selected && (
                        <span className="text-[11px] uppercase tracking-wider text-[#8D5B34]">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1A1816]/10">
              <p className="text-xs uppercase tracking-[0.14em] text-[#8D5B34]">
                {activeHotspot.material}
              </p>
              <h3 className="font-display text-2xl font-medium text-[#1A1816] mt-1.5">
                {activeHotspot.label}
              </h3>
              <p className="mt-2.5 text-sm text-[#5E584F] leading-relaxed">
                {activeHotspot.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
