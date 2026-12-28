import { CAFE_IMAGES, CAFE_INFO } from '../data/cafeData';

export function StorySection() {
  return (
    <section
      id="story"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#F6F3EC] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Editorial Kicker & Lead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 reveal-block">
            <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-4">
              01 · Aarhus to Second Avenue
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.06] text-[#1A1816]">
              A Prelude in East Village
            </h2>
            <p className="mt-6 text-base text-[#5E584F] leading-relaxed">
              Founded in 2012 in the Latin Quarter of Aarhus, Denmark, La Cabra began as a quiet neighborhood coffee bar dedicated to transparency, brightness, and unhurried craft.
            </p>
            <p className="mt-4 text-base text-[#5E584F] leading-relaxed">
              Opened at 152 2nd Avenue as our first New York home, the East Village café brings our Scandinavian roastery and bakery philosophy together—pairing K.H. Würtz glazed stoneware tiles and Hans Wegner oak chairs with Manhattan’s daily morning rhythm.
            </p>

            {/* Clean unboxed editorial details */}
            <dl className="mt-10 pt-6 border-t border-[#1A1816]/12 grid grid-cols-2 gap-6">
              <div>
                <dt className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">Origins</dt>
                <dd className="mt-1.5 text-sm font-medium text-[#1A1816]">
                  {CAFE_INFO.founded}
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.14em] uppercase text-[#5E584F]">Craft Partners</dt>
                <dd className="mt-1.5 text-sm font-medium text-[#1A1816]">
                  K.H. Würtz &amp; Hans Wegner
                </dd>
              </div>
            </dl>
          </div>

          {/* Asymmetric Dual-Image Parallax Editorial Composition */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch">
            <div className="sm:col-span-7 overflow-hidden bg-[#EDE8DE] relative group">
              <div className="parallax-media h-[360px] sm:h-[460px] w-full overflow-hidden">
                <img
                  src={CAFE_IMAGES.interiorBar}
                  alt="La Cabra East Village sunlit interior with glazed grey ceramic counter and oak Wishbone chairs"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="mt-3 text-xs text-[#5E584F]">
                Custom K.H. Würtz ceramic bar &amp; Hans Wegner seating · 152 2nd Avenue
              </p>
            </div>

            <div className="sm:col-span-5 flex flex-col justify-between gap-6">
              <div className="overflow-hidden bg-[#EDE8DE] group">
                <div className="parallax-media h-[240px] sm:h-[300px] w-full overflow-hidden">
                  <img
                    src={CAFE_IMAGES.sourdoughCroissants}
                    alt="Naturally leavened country sourdough and flaky hand-laminated croissants on linen"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="mt-3 text-xs text-[#5E584F]">
                  Slow-fermented sourdough &amp; three-day laminated pastry
                </p>
              </div>

              <blockquote className="pt-5 border-t border-[#1A1816]/12 text-sm text-[#1A1816] leading-relaxed font-display italic text-lg">
                “Excellent quality coffee should be accompanied and elevated by the finest bread and pastries.”
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
