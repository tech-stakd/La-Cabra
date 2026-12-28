import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/cafeData';
import { TiltCard } from './TiltCard';

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((idx) => (idx === null ? null : (idx + 1) % GALLERY_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex]);

  const activeItem: GalleryItem | null =
    activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section
      id="gallery"
      className="py-20 md:py-32 px-5 md:px-10 bg-[#F6F3EC] text-[#1A1816] border-b border-[#1A1816]/10"
    >
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#1A1816]/12">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#8D5B34] mb-3">
              04 · Visual Journal
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-normal leading-[1.06]">
              Atmosphere &amp; Texture
            </h2>
          </div>
          <p className="text-sm text-[#5E584F] max-w-md">
            Morning sunlight across Second Avenue, hand-glazed ceramic surfaces, and pastries cooling on unbleached linen. Click any photograph to inspect full frame.
          </p>
        </div>

        {/* Asymmetric Editorial Gallery Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6">
          {GALLERY_ITEMS.map((item, idx) => {
            const colSpan =
              idx === 0 || idx === 3 || idx === 5 ? 'md:col-span-7' : 'md:col-span-5';
            const heightClass = idx === 0 || idx === 3 ? 'h-[320px] md:h-[400px]' : 'h-[320px] md:h-[400px]';

            return (
              <div key={item.id} className={colSpan}>
                <TiltCard intensity={4} className="h-full">
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    data-cursor="Inspect"
                    className="group relative w-full text-left block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8D5B34] cursor-pointer"
                    aria-label={`Open gallery image: ${item.title}`}
                  >
                    <div className={`w-full ${heightClass} overflow-hidden bg-[#EDE8DE] relative`}>
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1816]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-5">
                        <span className="text-xs tracking-[0.14em] uppercase text-[#F6F3EC]">
                          {item.category}
                        </span>
                        <span className="w-9 h-9 bg-[#F6F3EC] text-[#1A1816] flex items-center justify-center">
                          <Expand className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-2xl font-normal text-[#1A1816]">
                        {item.title}
                      </h3>
                      <span className="text-xs text-[#5E584F] shrink-0">{item.category}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#5E584F] line-clamp-2">{item.caption}</p>
                  </button>
                </TiltCard>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#191714]/94 text-[#F6F3EC] flex flex-col justify-between p-5 md:p-10"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs tracking-[0.14em] uppercase text-[#C7BEB0] tabular-nums">
              {activeIndex + 1} / {GALLERY_ITEMS.length} · {activeItem.category}
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="p-2.5 min-w-[44px] min-h-[44px] border border-[#F6F3EC]/25 hover:bg-[#F6F3EC] hover:text-[#1A1816] transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="my-auto max-w-5xl mx-auto w-full flex items-center gap-4 md:gap-8">
            <button
              type="button"
              onClick={() =>
                setActiveIndex(
                  (activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                )
              }
              className="p-3 min-w-[44px] min-h-[44px] border border-[#F6F3EC]/25 hover:bg-[#F6F3EC] hover:text-[#1A1816] transition-colors shrink-0 cursor-pointer"
              aria-label="Previous gallery image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <figure className="flex-1 text-center">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                className="max-h-[68vh] w-auto mx-auto object-contain"
                referrerPolicy="no-referrer"
              />
              <figcaption className="mt-4">
                <p className="font-display text-2xl text-[#F6F3EC]">{activeItem.title}</p>
                <p className="mt-1 text-sm text-[#C7BEB0] max-w-xl mx-auto">
                  {activeItem.caption}
                </p>
              </figcaption>
            </figure>

            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length)}
              className="p-3 min-w-[44px] min-h-[44px] border border-[#F6F3EC]/25 hover:bg-[#F6F3EC] hover:text-[#1A1816] transition-colors shrink-0 cursor-pointer"
              aria-label="Next gallery image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center text-xs text-[#C7BEB0]">
            Use arrow keys to navigate · Press Esc to close
          </div>
        </div>
      )}
    </section>
  );
}
