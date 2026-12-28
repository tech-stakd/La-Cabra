import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Box } from 'lucide-react';
import {
  MENU_ITEMS,
  type ArtifactId,
  type MenuCategory,
  type MenuItem,
} from '../data/cafeData';
import { filterMenuItems } from '../utils/inquiryLogic';
import { ProductViewer3D } from '../three/ProductViewer3D';
import { TiltCard } from './TiltCard';

const CATEGORY_TABS: Array<{ id: MenuCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Offerings' },
  { id: 'bakery', label: 'Bakery & Pastry' },
  { id: 'coffee', label: 'Coffee & Tea Bar' },
  { id: 'roastery', label: 'Roastery Boxes' },
];

export function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory | 'all'>('all');
  const [activeArtifact, setActiveArtifact] = useState<ArtifactId>('cardamom-bun');
  const [selectedItemId, setSelectedItemId] = useState<string>('cardamom-bun');
  const viewerRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(
    () => filterMenuItems(MENU_ITEMS, activeCategory),
    [activeCategory]
  );

  const handleInspectItem = (item: MenuItem) => {
    setSelectedItemId(item.id);
    setActiveArtifact(item.artifactId);
    viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      id="menu"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#F6F3EC] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Header & Interactive Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#1A1816]/12">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
              02 · Counter &amp; Roastery Menu
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
              Daily Bake &amp; Light Roast
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5E584F] max-w-xl">
              Counter pastries and seasonal coffees rotate daily. Select any offering below to inspect its craft vessel or pastry silhouette in 360° 3D.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 bg-[#EDE8DE] p-1.5 shrink-0"
            role="tablist"
            aria-label="Menu categories"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1A1816] text-[#F6F3EC]'
                      : 'text-[#5E584F] hover:text-[#1A1816]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive 360° 3D Showcase */}
        <div ref={viewerRef} className="mt-10" data-cursor="360°">
          <ProductViewer3D
            activeArtifact={activeArtifact}
            onSelectArtifact={setActiveArtifact}
          />
        </div>

        {/* Menu Grid with 3D Tilt Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <TiltCard key={item.id} intensity={5} className="h-full">
                <article
                  className={`h-full flex flex-col bg-[#FAF8F4] border transition-colors ${
                    isSelected ? 'border-[#8D5B34]' : 'border-[#1A1816]/10 hover:border-[#1A1816]/25'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDE8DE] relative">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5E584F]">
                        <span>{item.subtitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-mono text-[#1A1816] font-medium">
                          {item.priceLabel}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl font-medium text-[#1A1816] mt-2">
                        {item.name}
                      </h3>

                      <p className="mt-2.5 text-sm text-[#5E584F] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#1A1816]/10 flex items-center justify-between gap-3">
                      <span className="text-xs text-[#5E584F]">{item.availabilityNote}</span>

                      <button
                        type="button"
                        onClick={() => handleInspectItem(item)}
                        aria-pressed={isSelected}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8D5B34] hover:text-[#1A1816] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        <Box className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isSelected ? 'Viewing in 3D' : 'View in 3D'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
