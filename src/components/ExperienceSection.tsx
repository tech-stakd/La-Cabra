import { CAFE_IMAGES } from '../data/cafeData';

const PILLARS = [
  {
    index: '01',
    title: 'K.H. Würtz Stoneware',
    subtitle: 'Hand-glazed in Horsens, Denmark',
    description:
      'Every cup and ceramic counter tile is crafted in collaboration with the Würtz family—matte ash glazes designed to warm your palms and frame the clarity of light-roasted coffee.',
    image: CAFE_IMAGES.pourOver,
    alt: 'Pour-over coffee flowing into handmade speckled K.H. Wurtz stoneware cup',
  },
  {
    index: '02',
    title: 'Signature Cardamom & Grain',
    subtitle: 'Naturally leavened daily',
    description:
      'Our East Village bakery team mills regional stone-ground flours and laminates cultured butter into hand-knotted cardamom buns, flaky croissants, and blistered sourdough loaves.',
    image: CAFE_IMAGES.cardamomBun,
    alt: 'Freshly baked knotted cardamom buns with pearl sugar on stoneware plate',
  },
  {
    index: '03',
    title: 'Scandinavian Light Roast',
    subtitle: 'Transparent single-origin sourcing',
    description:
      'Roasted gently to let terroir lead—highlighting bright florals, stone fruit, and clean sweetness across daily filter brews, precision espresso, and retail coffee boxes.',
    image: CAFE_IMAGES.roasteryBoxes,
    alt: 'Minimalist coffee roastery boxes and whole beans on raw limestone',
  },
];

export function ExperienceSection() {
  return (
    <section
      id="craft"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#EDE8DE] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="max-w-2xl reveal-block">
          <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
            03 · Signature Experience
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
            Raw Materials, Unhurried Form
          </h2>
        </div>

        <div className="mt-14 divide-y divide-[#1A1816]/12 border-t border-b border-[#1A1816]/12">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className="py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center reveal-block"
            >
              <div className="lg:col-span-2 text-xs font-mono tabular-nums text-[#8D5B34]">
                {pillar.index} / CRAFT
              </div>

              <div className="lg:col-span-5">
                <p className="text-xs tracking-[0.12em] uppercase text-[#5E584F]">
                  {pillar.subtitle}
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-normal mt-1.5 text-[#1A1816]">
                  {pillar.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base text-[#5E584F] leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#DFD8CA]">
                  <img
                    src={pillar.image}
                    alt={pillar.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
